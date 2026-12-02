/* OUR.ai Research Tools prototype. Renders docs/data/catalog.json, which
   scripts/build_site.py builds from tool cards and listing records. */
(function () {
  "use strict";

  const REPO = "open-user-research/tool-repository";
  let DATA = null;
  const state = { q: "", open: false, folds: {}, sel: { activity: new Set(), method: new Set(), format: new Set(), data: new Set(), role: new Set(), works: new Set(), review: new Set() } };
  // "Made in OUR.ai" mark: a circle of contributors around a shared center
  const MADE_ICON = '<svg class="made-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><circle cx="8" cy="8" r="2.4"/><circle cx="8.00" cy="2.80" r="1.55"/><circle cx="12.50" cy="5.40" r="1.55"/><circle cx="12.50" cy="10.60" r="1.55"/><circle cx="8.00" cy="13.20" r="1.55"/><circle cx="3.50" cy="10.60" r="1.55"/><circle cx="3.50" cy="5.40" r="1.55"/></svg>';

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const blob = (path) => `https://github.com/${REPO}/blob/${encodeURIComponent(DATA.branch || "main").replace(/%2F/g, "/")}/${path}`;
  const tree = (path) => `https://github.com/${REPO}/tree/${encodeURIComponent(DATA.branch || "main").replace(/%2F/g, "/")}/${path}`;
  const fmtDate = (d) => { if (!d) return "Not stated"; const t = new Date(d + "T12:00:00Z"); return isNaN(t) ? d : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };

  /* ---------- shared bits ---------- */
  function badges(t) {
    const b = [];
    b.push(t.tier === "Scored" ? `<span class="pill scored">Scored</span>` : `<span class="pill screened">Screened</span>`);
    b.push(t.made_in_ourai ? `<span class="pill made">${MADE_ICON}Made in OUR.ai</span>` : `<span class="pill ext">From outside OUR.ai</span>`);
    return b.join("");
  }
  const liveDims = () => DATA.dimensions.filter((d) => d.live);
  const futureDims = () => DATA.dimensions.filter((d) => !d.live);

  /* ---------- home ---------- */
  // Facets come from each listing's "facets" block; the vocabulary lives in pipeline.json.
  const FACETS = ["works", "review", "activity", "format", "method", "role"];
  const OPEN_BY_DEFAULT = ["works", "review", "activity", "format", "method"];
  function vals(t, key) {
    const f = t.facets || {};
    if (key === "works") return t.works_with || [];
    if (key === "review") return [t.tier].concat(t.made_in_ourai ? ["Made in OUR.ai"] : []);
    const v = f[key];
    return Array.isArray(v) ? v : v ? [v] : [];
  }
  function passes(t, skip) {
    for (const k of FACETS) {
      if (k === skip) continue;
      const sel = state.sel[k];
      if (sel.size && !vals(t, k).some((v) => sel.has(v))) return false;
    }
    if (state.q) {
      const hay = [t.title, t.summary, t.fields["Research task"], t.kind, t.group, ...Object.values(t.facets || {}).flat()].join(" ").toLowerCase();
      if (!state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }
  const countFor = (key, v) => DATA.tools.filter((t) => passes(t, key) && vals(t, key).includes(v)).length;
  const activeCount = () => FACETS.reduce((n, k) => n + state.sel[k].size, 0);
  const comingFor = (a) => DATA.coming.filter((c) => c.activity === a);

  function cardHTML(t) {
    const f = t.facets || {};
    const meta = [(f.activity || []).join(", "), f.format].filter(Boolean).join(" · ");
    return `<a class="tcard" href="#/tool/${esc(t.slug)}">
      <div class="row">${badges(t)}</div>
      <h3>${esc(t.title)}</h3>
      <p class="sum">${esc(t.summary)}</p>
      ${meta ? `<p class="tmeta">${esc(meta)}</p>` : ""}
    </a>`;
  }
  function emptyHTML() {
    const acts = [...state.sel.activity];
    if (acts.length === 1 && activeCount() === 1 && !state.q) {
      const soon = comingFor(acts[0]);
      if (soon.length) return `<div class="empty"><strong>Nothing listed for ${esc(acts[0])} yet.</strong> Coming from the working groups: ${soon.map((c) => `${esc(c.name)} (${esc(c.group)})`).join("; ")}.</div>`;
      return `<div class="empty"><strong>No working group is building tools for ${esc(acts[0])} yet.</strong> If you use one, <a href="#/submit">share it</a>.</div>`;
    }
    return `<div class="empty">No tools match. <button class="linkbtn" data-clear>Clear filters</button>, or <a href="#/submit">share one you use</a>.</div>`;
  }
  function renderRail() {
    const ac = activeCount();
    $("#rail-body").innerHTML = FACETS.map((k) => {
      const fc = DATA.facets[k];
      const open = state.folds[k] ?? OPEN_BY_DEFAULT.includes(k);
      const n = state.sel[k].size;
      return `<details class="fsec" data-fold="${k}"${open ? " open" : ""}>
        <summary>${esc(fc.label)}${n ? ` <span class="n on">${n}</span>` : ""}</summary>
        <div class="opts">${fc.values.map((v) => {
          const on = state.sel[k].has(v), c = countFor(k, v);
          const soon = k === "activity" && !c && comingFor(v).length;
          const dis = !c && !on && k !== "activity";
          return `<label class="opt${c || on ? "" : " zero"}"><input type="checkbox" data-k="${k}" data-v="${esc(v)}"${on ? " checked" : ""}${dis ? " disabled" : ""}><span class="lab">${esc(v)}${soon ? ` <em>coming</em>` : ""}</span><span class="n">${c}</span></label>`;
        }).join("")}</div>
      </details>`;
    }).join("");
    $("#rail-clear").hidden = !ac;
    $("#mfilters").innerHTML = `Filters${ac ? ` <span class="n on">${ac}</span>` : ""}`;
  }
  function renderActive() {
    const chips = [];
    FACETS.forEach((k) => state.sel[k].forEach((v) => chips.push(`<button class="achip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(v)}">${esc(v)} <span aria-hidden="true">×</span></button>`)));
    $("#active").innerHTML = chips.length ? chips.join("") + `<button class="linkbtn" data-clear>Clear all</button>` : "";
  }
  // Group results by high-level stage. A tool sits under the stage of its first research activity.
  const stageOf = (t) => { const a = vals(t, "activity")[0]; return (DATA.stages.find((g) => g.activities.includes(a)) || DATA.stages[DATA.stages.length - 1]).name; };
  function groupedHTML(list) {
    const filtered = activeCount() > 0 || !!state.q;
    return DATA.stages.map((g) => {
      const tools = list.filter((t) => stageOf(t) === g.name);
      if (!tools.length && filtered) return "";
      const soon = DATA.coming.filter((c) => g.activities.includes(c.activity));
      const body = tools.length
        ? `<div class="grid">${tools.map(cardHTML).join("")}</div>`
        : `<p class="stage-empty">${soon.length ? `Nothing listed yet. Coming: ${soon.map((c) => `${esc(c.name)} (${esc(c.group)})`).join("; ")}.` : `No working group is building tools for this stage yet. <a href="#/submit">Share one you use.</a>`}</p>`;
      return `<section class="stage"><div class="stage-head"><h3>${esc(g.name)} <span class="n">${tools.length}</span></h3><p>${esc(g.blurb)}</p></div>${body}</section>`;
    }).join("");
  }
  function renderGrid() {
    const list = DATA.tools.filter((t) => passes(t));
    $("#grid").innerHTML = list.length ? groupedHTML(list) : emptyHTML();
    $("#count").textContent = `${list.length} of ${DATA.tools.length} tools`;
    $("#rail-done").textContent = `Show ${list.length} tool${list.length === 1 ? "" : "s"}`;
    renderRail(); renderActive();
  }
  function toggle(k, v) { const s = state.sel[k]; s.has(v) ? s.delete(v) : s.add(v); renderGrid(); }
  function setSheet(open) { state.open = open; document.body.classList.toggle("sheet-open", open); $("#mfilters").setAttribute("aria-expanded", String(open)); }
  function home() {
    const m = $("#main");
    m.innerHTML = `
    <section class="hero"><div class="wrap">
      <h1>AI tools for user research, checked by researchers.</h1>
      <p class="lead">Skills and prompts you can add to the AI assistant you already use. Each one tells you where your data goes and how it scored when researchers tested it.</p>
      <form class="search" role="search" onsubmit="return false">
        <label class="sr" for="q">Search tools</label>
        <input id="q" type="search" placeholder="What are you working on? Try “survey” or “coding”" value="${esc(state.q)}" autocomplete="off">
        <button class="btn primary" type="submit">Search</button>
      </form>
    </div></section>

    <section class="block"><div class="wrap lib">
      <aside class="rail" id="rail" aria-label="Filters">
        <div class="rail-head"><h2>Filters</h2><button class="linkbtn" id="rail-clear" data-clear hidden>Clear all</button><button class="rail-x" id="rail-x" aria-label="Close filters">×</button></div>
        <div id="rail-body"></div>
        <p class="fnote">Authors pick these from fixed lists on the tool card, so filters stay consistent as the library grows.</p>
        <div class="rail-foot"><button class="btn primary" id="rail-done">Show tools</button></div>
      </aside>
      <div class="results">
        <div class="res-head"><div><h2>Tools</h2><p id="count"></p></div><button class="btn ghost small" id="mfilters" aria-expanded="false" aria-controls="rail">Filters</button></div>
        <div class="active" id="active"></div>
        <div id="grid"></div>
      </div>
    </div></section>

    <section class="block soft"><div class="wrap">
      <div class="sec-head"><h2>Coming soon from the working groups</h2><a class="btn ghost small" href="#/how-it-works">How tools get listed</a></div>
      <div class="coming">${DATA.coming.slice(0, 4).map((c) => `<div class="ccard"><span class="pill wg">${esc(c.group)}</span><h4>${esc(c.name)}</h4><p>${esc(c.what)}</p></div>`).join("")}</div>
    </div></section>`;

    setSheet(false);
    renderGrid();
    const q = $("#q");
    q.addEventListener("input", () => { state.q = q.value.trim(); renderGrid(); });
    m.addEventListener("change", (e) => { const i = e.target; if (i.dataset && i.dataset.k) toggle(i.dataset.k, i.dataset.v); });
    m.addEventListener("toggle", (e) => { const d = e.target; if (d.dataset && d.dataset.fold) state.folds[d.dataset.fold] = d.open; }, true);
    m.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("achip")) toggle(b.dataset.k, b.dataset.v);
      else if (b.hasAttribute("data-clear")) { FACETS.forEach((k) => state.sel[k].clear()); renderGrid(); }
      else if (b.id === "mfilters") setSheet(true);
      else if (b.id === "rail-x" || b.id === "rail-done") setSheet(false);
    });
  }

  function tiersHTML() {
    return `<div class="tiers">
      <div class="tier"><h3><span class="pill screened">Screened</span></h3><p>An OUR.ai steward checked every file for hidden instructions, code that sends data out, secrets, company IP and real participant data. <strong>Screened for safety, not tested.</strong> It doesn't check whether the output is right, or what your AI provider does with your data.</p></div>
      <div class="tier"><h3><span class="pill scored">Scored</span></h3><p>A reviewer also tested it on OUR.ai's open gold-standard data and applied the standards groups' checklists. Each standard gets its own row, with no overall pass mark.</p></div>
      <div class="tier"><h3><span class="pill made">${MADE_ICON}Made in OUR.ai</span></h3><p>Built inside a working group. Tools from outside OUR.ai are listed on the same terms.</p></div>
    </div>`;
  }

  /* ---------- getting and trying a tool ---------- */
  // The standalone artifact copy cannot serve zips, so it sets __DL_BASE__ to the files on GitHub.
  const DL_BASE = window.__DL_BASE__ || "";
  const FEEDBACK_URL = "https://www.figma.com/board/ce0clEH6WEVK2HqXfbvodm";
  function getButton(t, isPrompt) {
    const g = t.get || {};
    if (g.kind === "download") return `<a class="btn primary" id="dl" href="${esc(DL_BASE + g.file)}" ${DL_BASE ? 'target="_blank" rel="noopener"' : "download"}>Download skill (.zip)</a><p class="fine">Version ${esc((t.pinned && t.pinned.version) || "")}. <a href="${esc(g.source)}" target="_blank" rel="noopener">View the files on GitHub</a></p>`;
    if (g.kind === "external") return `<a class="btn primary" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || "Get it")} ↗</a><p class="fine">Hosted by its author. Follow the setup steps in their README.</p>`;
    if (g.kind === "unavailable") return `<button class="btn primary" disabled>Not available yet</button><p class="fine">${esc(g.why)}</p>`;
    return `<button class="btn primary" id="get">${isPrompt ? "Copy the prompts" : "Download skill"}</button>`;
  }
  function tryHTML(t) {
    if (!t.try) return "";
    return `<div class="panel tryit">
      <h2>Try it in 10 minutes</h2>
      <ol class="trysteps">
        <li><strong>Download the skill</strong> with the button above.</li>
        <li><strong>Add it to your AI assistant.</strong> <button class="linkbtn" onclick="document.getElementById('howto').click()">Step-by-step for Claude, ChatGPT, Gemini and Copilot</button></li>
        <li><strong>Start a new chat and paste this:</strong>
          <div class="trybox"><p id="try-prompt">${esc(t.try.prompt)}</p><button class="btn ghost small" id="copy-try">Copy</button></div>
          <p class="fine">${esc(t.try.note || "")}</p></li>
        <li><strong>Compare what you get with this:</strong><ul>${t.try.look_for.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>
        ${t.try.check ? `<li><strong>Before you rely on it, check this yourself:</strong><ul>${t.try.check.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${t.try.escalate ? `<p class="escalate"><strong>Get a researcher involved when</strong> ${esc(t.try.escalate)}</p>` : ""}</li>` : ""}
        <li><strong>Tell us how it went</strong> on the <a href="${FEEDBACK_URL}" target="_blank" rel="noopener">feedback board</a>: which assistant you used, what surprised you, and what it got wrong.</li>
      </ol>
    </div>`;
  }

  /* ---------- tool page ---------- */
  function tool(slug) {
    const t = DATA.tools.find((x) => x.slug === slug);
    if (!t) { $("#main").innerHTML = `<div class="wrap"><div class="empty" style="margin:60px 0">That tool isn't listed. <a href="#/">Back to all tools</a></div></div>`; return; }
    const f = t.fields, s = t.sections;
    const isPrompt = /prompt/i.test(t.kind);

    const rows = liveDims().map((d) => {
      const r = t.scores && t.scores[d.key];
      return `<tr><td class="dim"><b>${esc(d.label)}</b><span class="anno" title="Prototype note, not part of the design">${esc(d.group)}</span></td><td>${r ? `<span class="res ${esc(r.level)}">${esc(r.result)}</span><div class="note">${esc(r.note)}</div>` : `<span class="res none">Not tested yet</span>`}</td></tr>`;
    }).join("") + futureDims().map((d) => `<tr class="na"><td class="dim"><b>${esc(d.label)}</b><span class="anno" title="Prototype note, not part of the design">${esc(d.group)}</span></td><td><span class="res none">Not assessed yet</span><div class="note">No published standard to check against yet.</div></td></tr>`).join("");

    const detail = (name, title) => s[name] ? `<h3>${esc(title)}</h3>${s[name]}` : "";

    $("#main").innerHTML = `<div class="wrap">
      <div class="crumb"><a href="#/">← All tools</a></div>
      <div class="thead">
        <div>
          <div class="row" style="display:flex;flex-wrap:wrap;gap:6px">${badges(t)}</div>
          <h1>${esc(t.title)}</h1>
          <p class="sum">${esc(t.summary)}</p>
        </div>
        <aside class="actions" aria-label="Get this tool">
          ${getButton(t, isPrompt)}
          <button class="btn ghost" id="howto">How to add it to your AI assistant</button>
          <button class="btn ghost" id="report">Report a problem</button>
          <p class="fine">Works with ${esc((t.works_with || []).join(", ").replace("Any assistant", "any AI assistant"))}.</p>
        </aside>
      </div>

      <div class="tsimple">
        ${tryHTML(t)}
        <div class="databox">
          <h2>How it handles your data</h2>
          <div class="flow three">
            <div><b>You share with your AI</b>${esc(f["Data it touches"] || "Not stated")}</div>
            <span class="arrow" aria-hidden="true">→</span>
            <div><b>What this ${isPrompt ? "prompt set" : "skill"} does</b>${isPrompt
              ? "Gives your AI assistant instructions. The prompts don't store or send anything themselves."
              : "Loads into your AI assistant as instructions and runs there. Screening checked it has no code that sends your data anywhere else."}</div>
            <span class="arrow" aria-hidden="true">→</span>
            <div><b>Where it's processed</b>By the AI assistant you run it in, under that account's terms.${f["Where data goes"] ? `<span class="anote">Author's note: ${esc(f["Where data goes"])}</span>` : ""}</div>
          </div>
          ${/participant/i.test(f["Data it touches"] || "") && !/no participant/i.test(f["Data it touches"] || "") ? `<p class="orgrule"><strong>Consent:</strong> check that your participants agreed to their data being processed by AI before you use this tool.</p>` : ""}
          <p class="orgrule"><strong>Your organization's rules come first.</strong> If you're not sure your assistant is approved for this kind of data, check before you use it.</p>
        </div>

        <div class="panel">
          <h2>Scorecard</h2>
          <p class="anno block">Prototype note: every status, score, date and reviewer on this page is made up to show the format. No tool has been reviewed yet.</p>
          ${t.tier === "Screened"
            ? `<div class="screened-note"><strong>Screened for safety, not tested.</strong> Nobody has checked its output yet, so check it carefully.</div>`
            : `<p class="scoremeta">Tested ${esc(fmtDate(t.scored.date))} on ${esc(t.scored.model)} by one reviewer, one run. Treat these as a first look, not proof. No overall pass mark; read the rows that matter to you.</p>`}
          <table class="score"><tbody>${rows}</tbody></table>
          <p class="checked"><strong>What screening checks:</strong> hidden instructions, code that sends your data out, secrets, company IP and real participant data in the files. <strong>It doesn't check</strong> whether the output is right, or what your AI provider does with your data.</p>
        </div>

        ${s["How to start"] ? `<div class="panel"><h2>How to use it</h2>${s["How to start"]}</div>` : ""}

        <details class="panel more">
          <summary><h2>Details</h2></summary>
          ${detail("Intended use", "Who it's for")}
          ${detail("Known failure modes", "What it gets wrong")}
          ${detail("Bias risks and checking the output", "Checking the output")}
          ${detail("Sensitive data guidance", "Before you use real data")}
          ${detail("Out of scope", "What it doesn't do")}
          <h3>About this tool</h3>
          <dl class="glance">
            <div><dt>Built by</dt><dd>${esc(f["Author(s)"] || "Not stated")}</dd></div>
            <div><dt>Type</dt><dd>${esc(f["Tool type"] || t.kind)}</dd></div>
            <div><dt>Version</dt><dd>${esc(t.pinned ? t.pinned.version : "Not stated")}</dd></div>
            <div><dt>Last checked</dt><dd>${esc(fmtDate(f["Last checked"]))}</dd></div>
            <div><dt>License</dt><dd>${esc(f["License"] || "Not stated")}</dd></div>
          </dl>
        </details>
      </div>
    </div>`;

    if ($("#get")) $("#get").addEventListener("click", () => getModal(t, isPrompt));
    if ($("#dl")) $("#dl").addEventListener("click", () => setTimeout(() => installModal(t, isPrompt), 300));
    const cp = $("#copy-try");
    if (cp) cp.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(t.try.prompt); cp.textContent = "Copied"; }
      catch (e) { const r = document.createRange(); r.selectNodeContents($("#try-prompt")); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); cp.textContent = "Selected: press Ctrl+C"; }
      setTimeout(() => { cp.textContent = "Copy"; }, 2500);
    });
    $("#howto").addEventListener("click", () => installModal(t, isPrompt));
    $("#report").addEventListener("click", () => reportModal(t));
  }
  /* ---------- modals ---------- */
  function openModal(html) {
    const m = $("#modal");
    $("#modal-box").innerHTML = `<button class="x" aria-label="Close">×</button>${html}`;
    m.classList.add("open");
    const close = () => { m.classList.remove("open"); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    $(".x", m).addEventListener("click", close);
    m.onclick = (e) => { if (e.target === m) close(); };
    $(".x", m).focus();
    return m;
  }
  function getModal(t, isPrompt) {
    const v = t.pinned ? t.pinned.version : "";
    openModal(`<h2 id="modal-title">${isPrompt ? "Copy the prompts" : "Download " + esc(t.slug) + ".zip"}</h2>
      <p>${isPrompt
        ? "On the live site this button copies the prompt pack to your clipboard, ready to paste into any AI assistant."
        : `On the live site this downloads a single-tool zip, built automatically from the pinned version (${esc(v)}). You can upload it straight to your AI assistant.`}</p>
      <div class="warnbox"><strong>Prototype:</strong> nothing is downloaded or copied here.${isPrompt ? " The prompts come from a draft playbook and aren't public yet." : ""}</div>
      <p><strong>Before you run it:</strong> ${esc(t.fields["Where data goes"] || "Check where data goes.")}</p>
      <button class="btn primary" id="go-install">Next: add it to your assistant</button>`);
    $("#go-install").addEventListener("click", () => installModal(t, isPrompt));
  }
  function installModal(t, isPrompt) {
    const steps = isPrompt ? {
      "Any assistant": ["Copy the first prompt.", "Open a new chat in the assistant your organization approves (Claude, ChatGPT, Gemini, Copilot).", "Paste the prompt, then add your own material where it says to.", "Run the next prompt only after you've checked the output of the last one."],
      "Save for reuse": ["Claude: create a Project and paste the prompts into its instructions.", "ChatGPT: create a Project or a custom GPT with the prompts as instructions.", "Gemini: create a Gem with the prompts as instructions.", "Copilot: save as an agent if your organization allows it."]
    } : {
      "Claude": ["Download the .zip.", "In Claude, open Settings, then Capabilities, and find Skills.", "Choose Upload skill and select the .zip.", "Start a new chat and describe your task. Claude uses the skill when it fits.", "On a Team or Enterprise plan, an admin may need to turn skills on first."],
      "ChatGPT": ["Skills availability depends on your plan and your admin's settings.", "If you see Skills in settings, upload the .zip there.", "If not, create a Project and paste the text of SKILL.md into its instructions. You lose the reference files, so results may be weaker."],
      "Gemini": ["Gemini doesn't load skill files directly.", "Create a Gem and paste the text of SKILL.md into its instructions.", "Attach the reference files to the Gem if your plan allows file knowledge."],
      "Copilot": ["Paste the text of SKILL.md at the start of a chat, or save it as an agent if your organization allows.", "Check that your organization permits the kind of data this tool uses."]
    };
    const names = Object.keys(steps);
    openModal(`<h2 id="modal-title">Add ${esc(t.title)} to your AI assistant</h2>
      <p style="color:var(--muted);font-size:.93rem">You don't need GitHub or any technical setup. Menus change often, so treat these steps as a guide.</p>
      <div class="tabs" role="tablist">${names.map((n, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(n)}</button>`).join("")}</div>
      <div id="tabbody"></div>
      <div class="warnbox"><strong>Using real participant data?</strong> ${esc(t.fields["Where data goes"] || "")} Check your organization's AI policy first.</div>`);
    const show = (i) => {
      document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.i == i)));
      $("#tabbody").innerHTML = `<ol>${steps[names[i]].map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    };
    document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => show(b.dataset.i)));
    show(0);
  }
  function reportModal(t) {
    openModal(`<h2 id="modal-title">Report a problem with ${esc(t.title)}</h2>
      <p style="color:var(--muted);font-size:.93rem">No GitHub account needed. Reports go to OUR.ai's stewards, who can pause the tool's listing while they look.</p>
      <form class="form" id="rf" style="grid-template-columns:1fr">
        <div><label for="r1">What happened?</label><textarea id="r1" required placeholder="For example: it invented a quote, or asked for data it shouldn't need"></textarea></div>
        <div><label for="r2">Which assistant and model?</label><input id="r2" placeholder="For example: ChatGPT, GPT-5"></div>
        <div><label for="r3">How serious is it?</label><select id="r3"><option>Wrong or misleading output</option><option>Safety or privacy concern</option><option>Doesn't install or run</option><option>Card is out of date</option></select></div>
        <button class="btn primary" type="submit">Send report</button>
      </form><div id="rdone"></div>`);
    $("#rf").addEventListener("submit", (e) => { e.preventDefault(); $("#rdone").innerHTML = `<div class="okbox"><strong>Prototype:</strong> nothing was sent. On the live site this opens an issue for OUR.ai's stewards on your behalf, and safety reports pause the listing until a steward reviews it.</div>`; });
  }

  /* ---------- how it works ---------- */
  function how() {
    const steps = [
      ["1", "Share", "An author shares a tool through the form on this site, or a pull request. It stays on the author's own GitHub.", ""],
      ["2", "Screen", "An OUR.ai steward checks every file for safety and lists the tool as Screened.", "people"],
      ["3", "Score", "A reviewer tests it on OUR.ai's open gold-standard data and fills in the scorecard form. The tool becomes Scored.", "people"],
      ["4", "Publish", "This site rebuilds itself from the repository. Nobody edits pages by hand.", "auto"]
    ];
    $("#main").innerHTML = `<section class="hero"><div class="wrap"><h1>How it works</h1><p class="lead">How a tool gets listed, what the labels mean, and how reviewers score it.</p></div></section>
    <section class="block"><div class="wrap">
      <div class="sec-head"><h2>From a tool to a listing</h2></div>
      <div class="pipeline four">${steps.map((s) => `<div class="step ${s[3]}"><span class="n">STEP ${s[0]}</span><h4>${esc(s[1])}</h4><p>${esc(s[2])}</p></div>`).join("")}</div>
    </div></section>
    <section class="block" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><h2>What the labels mean</h2></div>
      ${tiersHTML()}
    </div></section>
    <section class="block soft"><div class="wrap">
      <div class="sec-head"><div><h2>The scorecard</h2><p>Each standards group owns one row. A row is added to every tool when that group publishes its standard.</p></div></div>
      <div class="panel"><table class="score"><tbody>${DATA.dimensions.map((d) => `<tr class="${d.live ? "" : "future"}"><td class="dim"><b>${esc(d.label)}</b><span class="anno" title="Prototype note, not part of the design">${esc(d.group)}</span></td><td>${esc(d.what)}</td><td>${d.live ? `<span class="res good">In use</span>` : `<span class="res future">Coming</span>`}</td></tr>`).join("")}</tbody></table></div>
    </div></section>
    <section class="block"><div class="wrap two">
      <div class="panel"><h2>For reviewers</h2><p>Reviewers fill in a short scorecard form. Submitting it updates the tool's page once a steward approves.</p><a class="btn primary" href="#/review">Review a tool</a></div>
      <div class="panel"><h2>For tool builders</h2><p>Ten questions, no GitHub account needed. A steward turns your answers into a listing.</p><a class="btn primary" href="#/submit">Share a tool</a></div>
    </div></section>`;
  }
  /* ---------- submit ---------- */
  function submit() {
    $("#main").innerHTML = `<section class="hero"><div class="wrap"><h1>Share a tool</h1><p class="lead">Built a skill or prompt that helps your research? Ten questions and you're done. You don't need a GitHub account.</p></div></section>
    <section class="block"><div class="wrap"><div class="tbody" style="margin-top:0">
      <div class="panel"><h2>The short card</h2>
        <form class="form" id="sf">
          <div><label for="f1">Tool name</label><input id="f1" required></div>
          <div><label for="f4">Tool type</label><select id="f4"><option>Skill (SKILL.md)</option><option>Prompt or prompt pack</option><option>Agent or workflow</option><option>Script or notebook</option></select></div>
          <div class="full"><label for="f2">What does it do? <small>One or two sentences a researcher would understand.</small></label><textarea id="f2" required></textarea></div>
          <div><label for="f3">Research task</label><select id="f3"><option>Plan a study</option><option>Recruit participants</option><option>Collect data</option><option>Analyze qualitative data</option><option>Analyze survey data</option><option>Report findings</option></select></div>
          <div><label for="f5">Who built it?</label><input id="f5" placeholder="Name, or working group"></div>
          <div class="full"><label for="f6">Where is it? <small>A link to your GitHub, Google Drive or anywhere we can read it. We'll help move it to GitHub if needed.</small></label><input id="f6" type="url" placeholder="https://"></div>
          <div><label for="f7">What data does it touch?</label><select id="f7"><option>Researcher notes only</option><option>Participant data</option><option>Public data</option></select></div>
          <div><label for="f8">Where does that data go?</label><input id="f8" placeholder="For example: the AI provider running it, nothing else"></div>
          <div><label for="f9">License</label><select id="f9"><option>CC BY 4.0 (text)</option><option>MIT (code)</option><option>Not sure, help me choose</option></select></div>
          <div class="full check"><input id="f10" type="checkbox" required><label for="f10" style="font-weight:500">I have permission to share this. It contains no company IP and no real participant data.</label></div>
          <div class="full"><button class="btn primary" type="submit">Preview my card</button></div>
        </form>
        <div id="preview"></div>
      </div>
      <div>
        <div class="panel"><h2>What happens next</h2>
          <ol class="next-steps">
            <li><strong>A steward turns your answers into a tool card</strong> and opens the pull request on GitHub for you.</li>
            <li><strong>Automatic checks</strong> confirm the required fields are there and scan for secrets.</li>
            <li><strong>Safety screen.</strong> An OUR.ai steward reads every file. Usually within a week.</li>
            <li><strong>Listed as Screened.</strong> Researchers can find and download it.</li>
            <li><strong>Scoring, when you're ready.</strong> You add a few more fields, and a reviewer tests it on gold-standard data.</li>
          </ol>
        </div>
        <div class="panel"><h2>Comfortable with GitHub?</h2><p style="font-size:.93rem">Copy the <a href="${esc(blob("TOOL_CARD_TEMPLATE.md"))}" target="_blank" rel="noopener">tool card template</a> and open a pull request yourself. See <a href="${esc(blob("CONTRIBUTING.md"))}" target="_blank" rel="noopener">CONTRIBUTING.md</a>.</p></div>
      </div>
    </div></div></section>`;
    $("#sf").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (id) => $("#" + id).value.trim() || "[ ]";
      const md = `# ${v("f1")}\n\n${v("f2")}\n\n## At a glance\n\n| Req | Field | Answer |\n| --- | --- | --- |\n| ★ | **Research task** | ${v("f3")} |\n| ★ | **Tool type** | ${v("f4")} |\n| ★ | **Author(s)** | ${v("f5")} |\n|  | **Link** | ${v("f6")} |\n| ★ | **Data it touches** | ${v("f7")} |\n| ★ | **Where data goes** | ${v("f8")} |\n| ★ | **License** | ${v("f9")} |\n| ★ | **Permission to share** | Confirmed by author |`;
      $("#preview").innerHTML = `<h3 style="margin-top:22px">Your card, as it would land in the repository</h3><div class="file"><header><b>tools/${esc(v("f1").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))}.md</b><span style="font-size:12px;color:var(--muted)">draft</span></header><pre>${esc(md)}</pre></div><div class="okbox"><strong>Prototype:</strong> nothing was sent. On the live site this goes to a WG-19 steward, who opens the pull request for you.</div>`;
      $("#preview").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- review a tool (reviewer scorecard via GitHub issue form) ---------- */
  function review(slug) {
    const formUrl = `https://github.com/${REPO}/issues/new?template=scorecard-review.yml`;
    const t = DATA.tools.find((x) => x.slug === slug) || DATA.tools.find((x) => x.tier === "Screened") || DATA.tools[0];
    const live = DATA.dimensions.filter((d) => d.live);
    const order = ["wg19", "gold", "quality", "privacy"];
    const dims = order.map((k) => live.find((d) => d.key === k)).filter(Boolean);
    const levels = (k) => (k === "gold" ? ["Good", "Mixed", "Low", "No dataset yet"] : ["Good", "Mixed", "Low"]);
    const ph = { wg19: "5 of 5", gold: "0.68 agreement", quality: "3 of 4", privacy: "4 of 4" };
    const prior = (k, f) => (t.scores && t.scores[k] ? t.scores[k][f] : "");
    const lvlName = { good: "Good", mixed: "Mixed", low: "Low", na: "No dataset yet" };

    $("#main").innerHTML = `<section class="hero"><div class="wrap"><h1>Review a tool</h1><p class="lead">Reviewers record a scorecard in a web form on GitHub. No files, no git: submitting the form opens a pull request that updates the tool's listing record, and a steward merges it.</p></div></section>
    <section class="block"><div class="wrap"><div class="tbody" style="margin-top:0">
      <div>
        <div class="panel">
          <h2>Scorecard form <span class="example-tag">PREVIEW</span></h2>
          <p style="font-size:.93rem;color:var(--muted)">These are the same questions as the real GitHub form. Try it here to see what your answers turn into.</p>
          <form class="form" id="rvf">
            <div><label for="rv-tool">Tool</label><select id="rv-tool">${DATA.tools.map((x) => `<option value="${esc(x.slug)}"${x.slug === t.slug ? " selected" : ""}>${esc(x.title)}</option>`).join("")}</select></div>
            <div><label for="rv-ver">Version tested <small>Must match the pinned version</small></label><input id="rv-ver" value="${esc(t.pinned ? t.pinned.version : "")}"></div>
            <div class="full"><label for="rv-model">Model tested</label><input id="rv-model" placeholder="Claude Sonnet 4.5" value="${esc(t.scored ? t.scored.model : "")}"></div>
            ${dims.map((d) => `
              <fieldset class="full dimset"><legend><span class="pill wg">${esc(d.group)}</span> ${esc(d.label)}</legend>
                <p class="dimwhat">${esc(d.what)}</p>
                ${d.key === "gold" ? `<div class="full"><label for="rv-gold-ds">Gold-standard dataset used</label><input id="rv-gold-ds" placeholder="WG-20 dataset slice, or None for this task"></div>` : ""}
                <div class="dimrow">
                  <div><label for="rv-${d.key}-r">Result</label><input id="rv-${d.key}-r" placeholder="${esc(ph[d.key] || "")}" value="${esc(prior(d.key, "result"))}"></div>
                  <div><label for="rv-${d.key}-l">Level</label><select id="rv-${d.key}-l">${levels(d.key).map((l) => `<option${lvlName[prior(d.key, "level")] === l ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
                </div>
                <div><label for="rv-${d.key}-n">Note <small>One sentence a researcher would understand. Shown on the tool page.</small></label><textarea id="rv-${d.key}-n">${esc(prior(d.key, "note"))}</textarea></div>
              </fieldset>`).join("")}
            <div class="full"><label for="rv-cons">Standards groups consulted <small>If a flag tripped: who you asked and what they said</small></label><textarea id="rv-cons"></textarea></div>
            <div><label for="rv-dec">Decision</label><select id="rv-dec"><option>Publish scorecard</option><option>Changes requested</option><option>Decline</option></select></div>
            <div class="full check"><input id="rv-c1" type="checkbox" required><label for="rv-c1" style="font-weight:500">I ran the tool myself on the version and model above.</label></div>
            <div class="full check"><input id="rv-c2" type="checkbox"><label for="rv-c2" style="font-weight:500">For a tool from outside OUR.ai, the author has seen these scores.</label></div>
            <div class="full" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" type="submit">Preview what this creates</button><a class="btn ghost" href="${esc(formUrl)}" target="_blank" rel="noopener">Open the real form on GitHub ↗</a></div>
          </form>
          <div id="rvout"></div>
        </div>
      </div>
      <div>
        <div class="panel"><h2>How a review works</h2>
          <ol class="next-steps">
            <li><strong>Pick a Screened tool</strong> from the queue, and check its pinned version.</li>
            <li><strong>Run it</strong> on the gold-standard dataset for its task, and work through the checklists.</li>
            <li><strong>Consult if a flag trips.</strong> Ask the standards group in Circle or by email. No answer in ten working days means you decide and say so.</li>
            <li><strong>Fill in the form</strong> on GitHub. It's a web form; you need a free GitHub account and a place in the reviewer pool.</li>
            <li><strong>An automation opens a pull request</strong> that updates the listing record and rebuilds the site data. A steward checks and merges it, and the scorecard goes live.</li>
          </ol>
        </div>
        <div class="panel"><h2>Behind the form</h2>
          <ul style="font-size:.9rem">
            <li><a href="${esc(blob(".github/ISSUE_TEMPLATE/scorecard-review.yml"))}" target="_blank" rel="noopener">The form's questions</a></li>
            <li><a href="${esc(blob("scripts/scorecard_from_issue.py"))}" target="_blank" rel="noopener">The script that reads a submitted form</a></li>
            <li><a href="${esc(blob(".github/workflows/scorecard-from-issue.yml"))}" target="_blank" rel="noopener">The automation that opens the pull request</a></li>
          </ul>
          <p class="fine" style="font-size:12.5px;color:var(--muted);margin:0">The real form appears on GitHub once this prototype is merged into the main branch. Until then the button opens a blank issue.</p>
        </div>
      </div>
    </div></div></section>`;

    $("#rv-tool").addEventListener("change", (e) => { location.hash = "#/review/" + e.target.value; });
    $("#rvf").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (id) => ($("#" + id) ? $("#" + id).value.trim() : "");
      const tool = DATA.tools.find((x) => x.slug === val("rv-tool"));
      const pinned = tool.pinned ? tool.pinned.version : "";
      const errs = [];
      if (pinned && val("rv-ver") !== pinned) errs.push(`Version tested (${val("rv-ver") || "blank"}) doesn't match the pinned version (${pinned}).`);
      if (!val("rv-model")) errs.push("Model tested is required.");
      const scores = {};
      dims.forEach((d) => {
        const lvl = { "Good": "good", "Mixed": "mixed", "Low": "low", "No dataset yet": "na" }[val(`rv-${d.key}-l`)];
        let r = val(`rv-${d.key}-r`); if (lvl === "na" && !r) r = "No dataset yet";
        if (!r) errs.push(`${d.label}: result is required.`);
        let note = val(`rv-${d.key}-n`).replace(/\s+/g, " ");
        if (d.key === "gold" && val("rv-gold-ds") && lvl !== "na") note = (note + ` Dataset: ${val("rv-gold-ds")}.`).trim();
        scores[d.key] = { result: r, level: lvl, note };
      });
      if (errs.length) {
        $("#rvout").innerHTML = `<div class="warnbox" style="margin-top:18px"><strong>The automation would stop and comment on the issue:</strong><ul style="margin:.4em 0 0">${errs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
        return;
      }
      const dec = val("rv-dec");
      const before = { tier: tool.tier, scored: tool.scored, scores: tool.scores };
      const after = dec === "Publish scorecard"
        ? { tier: "Scored", scored: { by: "@your-github-name", date: new Date().toISOString().slice(0, 10), model: val("rv-model"), version: val("rv-ver"), issue: 12, ...(val("rv-cons") ? { consults: val("rv-cons").replace(/\s+/g, " ") } : {}) }, scores }
        : null;
      const fmt = (o) => JSON.stringify(o, null, 2);
      $("#rvout").innerHTML = `<h3 style="margin-top:22px">What happens when you submit</h3>
        <ol class="next-steps" style="margin-top:12px">
          <li>GitHub creates issue <strong>#12 "[Scorecard]: ${esc(tool.slug)}"</strong> with your answers.</li>
          ${after ? `<li>The automation updates <code>${esc(tool.listing_path)}</code> and opens pull request <strong>"Scorecard: ${esc(tool.slug)}"</strong>:</li>` : `<li>Your decision is "${esc(dec)}", so the listing record stays as it is and the issue becomes the record of the review.</li>`}
        </ol>
        ${after ? `<div class="two"><div class="file"><header><b>Before</b></header><pre>${esc(fmt(before))}</pre></div><div class="file"><header><b>After</b></header><pre>${esc(fmt(after))}</pre></div></div>
        <div class="okbox"><strong>Prototype:</strong> nothing was sent. Once a steward merges the pull request, the tool page shows this scorecard and the tool moves to Scored.</div>` : ""}`;
      $("#rvout").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- router ---------- */
  function route() {
    document.body.classList.remove("sheet-open");
    const h = location.hash || "#/";
    const parts = h.replace(/^#\/?/, "").split("/");
    const nav = { "": "home", tool: "home", "how-it-works": "how", "how-we-check": "how", "behind-the-scenes": "how", review: "how", submit: "submit" }[parts[0]] || "home";
    document.querySelectorAll("[data-nav]").forEach((a) => { if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("#navlinks").classList.remove("open");
    if (parts[0] === "tool") tool(parts[1]);
    else if (["how-it-works", "how-we-check", "behind-the-scenes"].includes(parts[0])) how();
    else if (parts[0] === "submit") submit();
    else if (parts[0] === "review") review(parts[1]);
    else home();
    const title = { home: "Tools", how: parts[0] === "review" ? "Review a tool" : "How it works", submit: "Share a tool" }[nav];
    const t = parts[0] === "tool" && DATA.tools.find((x) => x.slug === parts[1]);
    document.title = `${t ? t.title : title} · OUR.ai Research Tools`;
    window.scrollTo(0, 0);
  }

  $("#menu").addEventListener("click", () => { const o = $("#navlinks").classList.toggle("open"); $("#menu").setAttribute("aria-expanded", String(o)); });

  fetch("data/catalog.json").then((r) => r.json()).then((d) => { DATA = d; window.addEventListener("hashchange", route); route(); })
    .catch(() => { $("#main").innerHTML = `<div class="wrap"><div class="empty" style="margin:60px 0">Couldn't load the catalog.</div></div>`; });
})();
