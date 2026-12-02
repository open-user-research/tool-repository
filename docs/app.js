/* OUR.ai Research Tools prototype. Renders docs/data/catalog.json, which
   scripts/build_site.py builds from tool cards and listing records. */
(function () {
  "use strict";

  const REPO = "open-user-research/tool-repository";
  let DATA = null;
  const state = { q: "", stage: "All", tier: "All", made: false };

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const blob = (path) => `https://github.com/${REPO}/blob/${encodeURIComponent(DATA.branch || "main").replace(/%2F/g, "/")}/${path}`;
  const tree = (path) => `https://github.com/${REPO}/tree/${encodeURIComponent(DATA.branch || "main").replace(/%2F/g, "/")}/${path}`;
  const src = (label, path) => `<a class="src" href="${esc(blob(path))}" target="_blank" rel="noopener" title="Open ${esc(path)} on GitHub">${esc(label)}</a>`;
  const fmtDate = (d) => { if (!d) return "Not stated"; const t = new Date(d + "T12:00:00Z"); return isNaN(t) ? d : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };

  /* ---------- shared bits ---------- */
  function badges(t) {
    const b = [];
    b.push(t.tier === "Scored" ? `<span class="pill scored">Scored</span>` : `<span class="pill screened">Screened</span>`);
    if (t.made_in_ourai) b.push(`<span class="pill made">Made in OUR.ai${t.group ? " · " + esc(t.group) : ""}</span>`);
    else b.push(`<span class="pill ext">From outside the collaboratory</span>`);
    b.push(`<span class="pill out">${esc(t.kind)}</span>`);
    return b.join("");
  }
  function miniBars(t) {
    return `<span class="minibars" aria-hidden="true">${DATA.dimensions.map((d) => {
      if (!d.live) return `<i class="future"></i>`;
      const s = t.scores && t.scores[d.key];
      return `<i class="${s ? esc(s.level) : ""}"></i>`;
    }).join("")}</span>`;
  }
  function dataShort(t) {
    const v = (t.fields["Data it touches"] || "").toLowerCase();
    if (v.includes("participant")) return "Uses participant data";
    if (v.includes("researcher")) return "Researcher notes only";
    return t.fields["Data it touches"] || "Not stated";
  }

  /* ---------- home ---------- */
  function matches(t) {
    if (state.stage !== "All" && t.stage !== state.stage) return false;
    if (state.tier !== "All" && t.tier !== state.tier) return false;
    if (state.made && !t.made_in_ourai) return false;
    if (state.q) {
      const hay = [t.title, t.summary, t.fields["Research task"], t.kind, t.group, t.stage, (t.works_with || []).join(" ")].join(" ").toLowerCase();
      return state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
    }
    return true;
  }
  function cardHTML(t) {
    return `<a class="tcard" href="#/tool/${esc(t.slug)}">
      <span class="src">listing record + tool card</span>
      <div class="row">${badges(t)}</div>
      <h3>${esc(t.title)}</h3>
      <p class="sum">${esc(t.summary)}</p>
      <div class="meta">
        <span><b>${esc(t.stage)}</b> stage</span>
        <span>${esc(dataShort(t))}</span>
        <span>Works with <b>${esc((t.works_with || []).join(", "))}</b></span>
        ${t.tier === "Scored" ? `<span title="Scorecard: one bar per dimension">${miniBars(t)}</span>` : ""}
      </div>
    </a>`;
  }
  function renderGrid() {
    const list = DATA.tools.filter(matches);
    $("#grid").innerHTML = list.length ? list.map(cardHTML).join("") : `<div class="empty">No tools match. Try another word, or <a href="#/submit">share one you use</a>.</div>`;
    $("#count").textContent = `${list.length} of ${DATA.tools.length} tools`;
  }
  function chipGroup(name, opts, key) {
    return `<div class="grp" role="group" aria-label="${esc(name)}"><span class="lab">${esc(name)}</span>${opts.map((o) => `<button class="chipbtn" data-k="${key}" data-v="${esc(o)}" aria-pressed="${state[key] === o}">${esc(o)}</button>`).join("")}</div>`;
  }
  function home() {
    const stages = ["All", "Plan", "Collect", "Analyze", "Report"];
    const m = $("#main");
    m.innerHTML = `
    <section class="hero"><div class="wrap">
      <h1>AI tools for user research, checked by researchers.</h1>
      <p class="lead">Skills and prompts from the OUR.ai working groups and beyond. Every tool is screened for safety, tells you where your data goes, and shows how it scored when researchers tested it.</p>
      <form class="search" role="search" onsubmit="return false">
        <label class="sr" for="q">Search tools</label>
        <input id="q" type="search" placeholder="What are you working on? Try “survey”, “coding” or “interviews”" value="${esc(state.q)}" autocomplete="off">
        <button class="btn primary" type="submit">Search</button>
      </form>
      <div class="quick">Common needs:
        <button data-q="survey">Plan a survey</button>
        <button data-q="coding">Code interview data</button>
        <button data-q="claim">Write up findings</button>
      </div>
    </div></section>

    <section class="block"><div class="wrap">
      <div class="sec-head"><div><h2>Tools</h2><p>Scored tools were tested on shared gold-standard data and checked against the standards groups' checklists. Screened tools passed the safety screen but haven't been tested yet.</p></div></div>
      <div class="filters">
        ${chipGroup("Stage", stages, "stage")}
        ${chipGroup("Status", ["All", "Scored", "Screened"], "tier")}
        <div class="grp"><button class="chipbtn" data-k="made" aria-pressed="${state.made}">Made in OUR.ai only</button></div>
        <span class="count" id="count" aria-live="polite"></span>
      </div>
      <div class="grid" id="grid"></div>
    </div></section>

    <div class="banner"><h2>Coming from the working groups</h2><p>Tools in progress across OUR.ai. Each will be listed here once it passes the safety screen.</p></div>
    <section class="block"><div class="wrap">
      <div class="coming">${DATA.coming.map((c) => `<div class="ccard"><span class="pill wg">${esc(c.group)}</span><h4>${esc(c.name)}</h4><p>${esc(c.what)}</p><div class="stage">${esc(c.stage)}</div></div>`).join("")}</div>
      <div class="sec-head" style="margin-top:40px"><div><h2>Guides to read first</h2><p>Not tools, but the thinking behind them.</p></div></div>
      <div class="coming">${DATA.guides.map((g) => `<div class="ccard"><span class="pill wg">${esc(g.group)}</span><h4>${esc(g.name)}</h4><p>${esc(g.what)}</p><div class="stage">Draft</div></div>`).join("")}</div>
    </div></section>

    <section class="block" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><h2>What the labels mean</h2></div><a class="btn ghost small" href="#/how-we-check">How we check tools</a></div>
      ${tiersHTML()}
    </div></section>`;

    renderGrid();
    const q = $("#q");
    q.addEventListener("input", () => { state.q = q.value.trim(); renderGrid(); });
    m.querySelectorAll(".quick button").forEach((b) => b.addEventListener("click", () => { state.q = b.dataset.q; q.value = b.dataset.q; renderGrid(); $("#grid").scrollIntoView({ block: "start" }); }));
    m.querySelectorAll(".chipbtn").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (k === "made") state.made = !state.made; else state[k] = b.dataset.v;
      m.querySelectorAll(`.chipbtn[data-k="${k}"]`).forEach((x) => x.setAttribute("aria-pressed", k === "made" ? String(state.made) : String(x.dataset.v === state[k])));
      renderGrid();
    }));
  }

  function tiersHTML() {
    return `<div class="tiers">
      <div class="tier"><h3><span class="pill screened">Screened</span></h3><p>A WG-19 steward read every file and found no hidden instructions, no code that sends data out, no secrets, no company IP and no real participant data. The card says where data goes. <strong>Screened for safety, not tested.</strong></p></div>
      <div class="tier"><h3><span class="pill scored">Scored</span></h3><p>A reviewer ran the tool on WG-20's open gold-standard data and applied each standards group's checklist. Scores are shown dimension by dimension, with no overall pass mark, so you can judge what matters for your study.</p></div>
      <div class="tier"><h3><span class="pill made">Made in OUR.ai</span></h3><p>Built inside a working group. Tools from outside the collaboratory are listed on the same terms and go through the same screen and scoring.</p></div>
    </div>`;
  }

  /* ---------- tool page ---------- */
  function tool(slug) {
    const t = DATA.tools.find((x) => x.slug === slug);
    if (!t) { $("#main").innerHTML = `<div class="wrap"><div class="empty" style="margin:60px 0">That tool isn't listed. <a href="#/">Back to all tools</a></div></div>`; return; }
    const f = t.fields, s = t.sections, card = t.card, lst = t.listing_path;
    const isPrompt = /prompt/i.test(t.kind);
    const pinnedLink = t.pinned && t.pinned.repo ? `https://github.com/${t.pinned.repo}${t.pinned.path ? "/tree/main/" + t.pinned.path : ""}` : null;

    const scoreRows = DATA.dimensions.map((d) => {
      if (!d.live) return `<tr class="future"><td class="dim"><b>${esc(d.label)}</b><span>${esc(d.group)} · ${esc(d.what)}</span></td><td><span class="res future">Standard not published yet</span></td></tr>`;
      const r = t.scores && t.scores[d.key];
      if (!r) return `<tr><td class="dim"><b>${esc(d.label)}</b><span>${esc(d.group)} · ${esc(d.what)}</span></td><td><span class="res none">Not scored yet</span></td></tr>`;
      return `<tr><td class="dim"><b>${esc(d.label)}</b><span>${esc(d.group)} · ${esc(d.what)}</span></td><td><span class="res ${esc(r.level)}">${esc(r.result)}</span><div class="note">${esc(r.note)}</div></td></tr>`;
    }).join("");

    const sec = (name, title, label) => s[name] ? `<div class="panel">${src(label || "tool card · " + name, card)}<h2>${esc(title || name)}</h2>${s[name]}</div>` : "";

    $("#main").innerHTML = `<div class="wrap">
      <div class="crumb"><a href="#/">← All tools</a></div>
      <div class="thead">
        <div>
          <div class="row" style="display:flex;flex-wrap:wrap;gap:6px">${badges(t)}<span class="pill out">${esc(t.stage)} stage</span></div>
          <h1>${esc(t.title)}</h1>
          <p class="sum">${esc(t.summary)}</p>
          ${t.card_note ? `<p class="cardnote">${esc(t.card_note)}</p>` : ""}
        </div>
        <aside class="actions" aria-label="Get this tool">
          ${src("built from listing record · pinned", lst)}
          <button class="btn primary" id="get">${isPrompt ? "Copy the prompts" : "Download skill (.zip)"}</button>
          <p class="fine">${t.pinned ? `Pinned to ${esc(t.pinned.version)}.` : ""} Works with ${esc((t.works_with || []).join(", "))}.</p>
          <button class="btn ghost" id="howto">How to add it to your AI assistant</button>
          <button class="btn ghost" id="report">Report a problem</button>
          <a class="btn ghost small" href="#/review/${esc(t.slug)}">Review this tool (reviewers)</a>
          ${pinnedLink ? `<a class="btn ghost small" href="${esc(pinnedLink)}" target="_blank" rel="noopener">View the source on GitHub ↗</a>` : `<p class="fine">Source: ${esc(f["Link"] || "not public yet")}</p>`}
        </aside>
      </div>

      <div class="tbody">
        <div>
          <div class="databox">${src("tool card · Data it touches + Where data goes", card)}
            <h2>Where your data goes</h2>
            <div class="flow"><div><b>What you give it</b>${esc(f["Data it touches"] || "Not stated")}</div><span class="arrow" aria-hidden="true">→</span><div><b>Where it goes</b>${esc(f["Where data goes"] || "Not stated")}</div></div>
          </div>

          <div class="panel">${src(t.tier === "Scored" ? "listing record · scores" : "listing record · tier", lst)}
            <h2>Scorecard${t.tier === "Scored" ? `<span class="example-tag">EXAMPLE SCORES</span>` : ""}</h2>
            ${t.tier === "Screened" ? `<div class="screened-note"><strong>Screened for safety, not tested.</strong> This tool passed the safety screen on ${esc(fmtDate(t.screened && t.screened.date))}. It hasn't been run on gold-standard data or checked against the standards yet, so check its output carefully.</div>` : `<p style="font-size:.93rem;color:var(--muted)">Tested ${esc(fmtDate(t.scored.date))} on ${esc(t.scored.model)}. One row per standard. There's no overall pass mark; read the rows that matter for your study.</p>`}
            <table class="score"><tbody>${scoreRows}</tbody></table>
          </div>

          ${sec("Intended use", "Who it's for")}
          ${sec("How to start", "How to use it")}
          ${sec("Known failure modes", "What it gets wrong")}
          ${sec("Bias risks and checking the output", "Checking the output")}
          ${sec("Sensitive data guidance", "Before you use real data")}
          ${sec("Out of scope", "What it doesn't do")}
          ${sec("Sample input and output", "Examples")}
        </div>

        <div>
          <div class="panel">${src("tool card · At a glance", card)}
            <h2>At a glance</h2>
            <dl class="glance">
              <div><dt>Research task</dt><dd>${esc(f["Research task"] || "Not stated")}</dd></div>
              <div><dt>Type</dt><dd>${esc(f["Tool type"] || t.kind)}</dd></div>
              <div><dt>Model tested</dt><dd>${esc(f["Model tested"] || "Not stated")}</dd></div>
              <div><dt>Last checked</dt><dd>${esc(fmtDate(f["Last checked"]))}</dd></div>
              <div><dt>Evaluation</dt><dd>${esc(f["Evaluation"] || "Not stated")}</dd></div>
              <div><dt>License</dt><dd>${esc(f["License"] || "Not stated")}</dd></div>
            </dl>
          </div>
          <div class="panel">${src("tool card + listing record", lst)}
            <h2>Who's behind it</h2>
            <div class="who">
              <div><span>Built by</span><b>${esc(f["Author(s)"] || "Not stated")}</b></div>
              <div><span>Maintained by</span><b>${esc(f["Maintainer"] || "Not stated")}</b></div>
              <div><span>Screened by</span><b>${esc(t.screened ? t.screened.by + ", " + fmtDate(t.screened.date) : "Not yet")}</b></div>
              <div><span>Scored by</span><b>${esc(t.scored ? t.scored.by + ", " + fmtDate(t.scored.date) : "Not yet")}</b></div>
            </div>
          </div>
          <div class="panel"><h2>Files behind this page</h2>
            <p style="font-size:.92rem">This page is generated. Nobody edits it by hand.</p>
            <ul style="font-size:.9rem">
              <li><a href="${esc(blob(card))}" target="_blank" rel="noopener">Tool card</a>: written by the author</li>
              <li><a href="${esc(blob(lst))}" target="_blank" rel="noopener">Listing record</a>: written by WG-19 at screening and scoring</li>
              <li><a href="#/behind-the-scenes">How the site is built</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>`;

    $("#get").addEventListener("click", () => getModal(t, isPrompt));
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
      <p style="color:var(--muted);font-size:.93rem">No GitHub account needed. Reports go to WG-19, who can pause the tool's listing while they look.</p>
      <form class="form" id="rf" style="grid-template-columns:1fr">
        <div><label for="r1">What happened?</label><textarea id="r1" required placeholder="For example: it invented a quote, or asked for data it shouldn't need"></textarea></div>
        <div><label for="r2">Which assistant and model?</label><input id="r2" placeholder="For example: ChatGPT, GPT-5"></div>
        <div><label for="r3">How serious is it?</label><select id="r3"><option>Wrong or misleading output</option><option>Safety or privacy concern</option><option>Doesn't install or run</option><option>Card is out of date</option></select></div>
        <button class="btn primary" type="submit">Send report</button>
      </form><div id="rdone"></div>`);
    $("#rf").addEventListener("submit", (e) => { e.preventDefault(); $("#rdone").innerHTML = `<div class="okbox"><strong>Prototype:</strong> nothing was sent. On the live site this opens an issue for WG-19 on your behalf, and safety reports pause the listing until a steward reviews it.</div>`; });
  }

  /* ---------- how we check ---------- */
  function how() {
    $("#main").innerHTML = `<section class="hero"><div class="wrap"><h1>How we check tools</h1><p class="lead">Two labels, one scorecard, and no pass mark. Here's what each one means and who does the work.</p></div></section>
    <section class="block"><div class="wrap">${tiersHTML()}</div></section>
    <div class="banner"><h2>The scorecard</h2><p>Each standards group owns one row. A row appears on every tool once that group publishes its standard.</p></div>
    <section class="block"><div class="wrap"><div class="panel">
      <table class="score"><tbody>${DATA.dimensions.map((d) => `<tr class="${d.live ? "" : "future"}"><td class="dim"><b>${esc(d.label)}</b><span>${esc(d.group)}</span></td><td>${esc(d.what)}</td><td>${d.live ? `<span class="res good">In use</span>` : `<span class="res future">Standard not published yet</span>`}</td></tr>`).join("")}</tbody></table>
    </div>
    <div class="two" style="margin-top:24px">
      <div class="panel"><h2>Why no pass mark?</h2><p>A tool can be excellent at coding interviews and weak on privacy guidance. A single number hides that. We show each row so you can decide what matters for your study and your organization.</p></div>
      <div class="panel"><h2>What testing means</h2><p>A reviewer runs the tool on a slice of an open, gold-standard dataset chosen by WG-20 and compares the output with the human answers. Where no dataset exists for a task, such as survey planning, the row says so.</p></div>
      <div class="panel"><h2>Where tools live</h2><p>Every tool stays on its author's own GitHub. We list one pinned version and build the download from that copy, so later changes don't reach you until they've been screened again.</p></div>
      <div class="panel"><h2>Tools from outside</h2><p>Open-source tools from outside the collaboratory are listed on the same terms. Authors see their scores before they're published. If a license doesn't allow redistribution, we link to the tool instead of offering a download.</p></div>
    </div></div></section>`;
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
            <li><strong>Safety screen.</strong> A WG-19 steward reads every file. Usually within a week.</li>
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

  /* ---------- behind the scenes ---------- */
  function behind() {
    const t = DATA.tools.find((x) => x.slug === "survey-planning") || DATA.tools[0];
    const steps = [
      ["1", "Author publishes", "The tool lives on the author's own GitHub, with a tagged release.", "Author", ""],
      ["2", "Short card arrives", "Through the form on this site, or a pull request. A steward converts form answers into a card.", "Author or steward", ""],
      ["3", "Automatic checks", "The field check confirms required fields. Secret and code scanning run on every pull request.", "GitHub Actions", "auto"],
      ["4", "Safety screen", "A steward reads every file and writes the listing record: tier Screened, pinned version.", "WG-19 steward", "people"],
      ["5", "Scoring", "A reviewer runs the tool on WG-20 gold data and submits the scorecard form; an automation turns it into a pull request.", "WG-19 reviewer + groups", "people"],
      ["6", "Site rebuilds", "The build script reads every card and listing record, builds the zips and regenerates this site.", "GitHub Actions", "auto"]
    ];
    $("#main").innerHTML = `<section class="hero"><div class="wrap"><h1>Behind the scenes</h1><p class="lead">The site researchers see is generated from files in a GitHub repository. Researchers never need to touch GitHub; contributors and reviewers can, but don't have to.</p></div></section>
    <section class="block"><div class="wrap">
      <div class="sec-head"><div><h2>From a tool to a listing</h2><p>White steps are people outside WG-19, blue steps run automatically, purple steps are WG-19 and the standards groups.</p></div></div>
      <div class="pipeline">${steps.map((s) => `<div class="step ${s[4]}"><span class="n">STEP ${s[0]}</span><h4>${esc(s[1])}</h4><p>${esc(s[2])}</p><span class="who">${esc(s[3])}</span></div>`).join("")}</div>
      <p class="note" style="font-size:.9rem;color:var(--muted)">In this prototype, step 6 is run by hand with <code>python3 scripts/build_site.py</code>; in the live version a GitHub Action would run it on every merge.</p>
    </div></section>

    <div class="banner"><h2>Two files per tool</h2><p>The author owns the card. WG-19 owns the listing record. The site combines them.</p></div>
    <section class="block"><div class="wrap">
      <div class="files">
        <div class="file"><header><b>${esc(t.card)}</b><a href="${esc(blob(t.card))}" target="_blank" rel="noopener">Open on GitHub ↗</a></header>
          <div class="who-writes">Tool card · written by the author · what the tool is, how to use it, where data goes</div>
          <pre id="cardsrc">Loading…</pre></div>
        <div class="file"><header><b>${esc(t.listing_path)}</b><a href="${esc(blob(t.listing_path))}" target="_blank" rel="noopener">Open on GitHub ↗</a></header>
          <div class="who-writes">Listing record · written by WG-19 · tier, pinned version, who screened and scored it, the scorecard</div>
          <pre>${esc(JSON.stringify(Object.fromEntries(["card", "tier", "made_in_ourai", "group", "pinned", "screened", "scored", "scores"].map((k) => [k, t[k]])), null, 2))}</pre></div>
      </div>
      <p style="margin-top:18px">Turn on <strong>Back stage</strong> in the top bar, then open any tool, to see which file each part of the page comes from.</p>
    </div></section>

    <section class="block" style="padding-top:0"><div class="wrap two">
      <div><h2 style="margin-bottom:12px">The repository</h2>
        <div class="tree">
          <a href="https://github.com/${REPO}" target="_blank" rel="noopener">tool-repository/</a><br>
          ├── <a href="${esc(blob("README.md"))}" target="_blank" rel="noopener">README.md</a> <span class="c"># what this is</span><br>
          ├── <a href="${esc(blob("CONTRIBUTING.md"))}" target="_blank" rel="noopener">CONTRIBUTING.md</a> <span class="c"># guide v0.2 + reviewer checklist</span><br>
          ├── <a href="${esc(blob("TOOL_CARD_TEMPLATE.md"))}" target="_blank" rel="noopener">TOOL_CARD_TEMPLATE.md</a><br>
          ├── <a href="${esc(tree("tools"))}" target="_blank" rel="noopener">tools/</a> <span class="c"># tool cards</span><br>
          ├── <a href="${esc(tree("prototype"))}" target="_blank" rel="noopener" class="new">prototype/</a> <span class="c"># draft cards + listing records</span><br>
          │&nbsp;&nbsp; ├── <a href="${esc(tree("prototype/cards"))}" target="_blank" rel="noopener">cards/</a><br>
          │&nbsp;&nbsp; ├── <a href="${esc(tree("prototype/listings"))}" target="_blank" rel="noopener">listings/</a><br>
          │&nbsp;&nbsp; └── <a href="${esc(blob("prototype/pipeline.json"))}" target="_blank" rel="noopener">pipeline.json</a> <span class="c"># scorecard rows, coming soon</span><br>
          ├── scripts/<br>
          │&nbsp;&nbsp; ├── <a href="${esc(blob("scripts/validate_tool_card.py"))}" target="_blank" rel="noopener">validate_tool_card.py</a> <span class="c"># the field check</span><br>
          │&nbsp;&nbsp; ├── <a href="${esc(blob("scripts/build_site.py"))}" target="_blank" rel="noopener" class="new">build_site.py</a> <span class="c"># builds this site's data</span><br>
          │&nbsp;&nbsp; └── <a href="${esc(blob("scripts/scorecard_from_issue.py"))}" target="_blank" rel="noopener" class="new">scorecard_from_issue.py</a> <span class="c"># reads a scorecard form</span><br>
          ├── <a href="${esc(tree(".github/ISSUE_TEMPLATE"))}" target="_blank" rel="noopener">.github/ISSUE_TEMPLATE/</a> <span class="c"># submission + <span class="new">scorecard</span> forms</span><br>
          ├── <a href="${esc(tree(".github/workflows"))}" target="_blank" rel="noopener">.github/workflows/</a> <span class="c"># <span class="new">scorecard → pull request</span></span><br>
          └── <a href="${esc(tree("docs"))}" target="_blank" rel="noopener" class="new">docs/</a> <span class="c"># this site (GitHub Pages)</span>
        </div>
        <p style="font-size:.88rem;color:var(--muted);margin-top:8px">Orange items were added for this prototype.</p>
      </div>
      <div><h2 style="margin-bottom:12px">What's real and what isn't</h2>
        <div class="panel">
          <ul>
            <li><strong>Real:</strong> the tools, their working groups and descriptions, the repository, the card format, the field check and the build script.</li>
            <li><strong>Drafted for the prototype:</strong> cards for the WG-04 survey-planning skill and the two WG-01 prompt packs, written by WG-19 from the groups' own documents and not yet reviewed by them.</li>
            <li><strong>Examples only:</strong> every tier, score, reviewer and date in a listing record. No tool here has actually been screened or scored.</li>
            <li><strong>Not built yet:</strong> the zip download, the submission form backend, problem reports and the automatic rebuild.</li>
          </ul>
          <p style="margin:0;font-size:.88rem;color:var(--muted)">Built ${esc(DATA.built_at)}${DATA.commit ? ` from commit ${esc(DATA.commit)}` : ""}.</p>
        </div>
      </div>
    </div></section>`;
    fetch(blob(t.card).replace("https://github.com/", "https://raw.githubusercontent.com/").replace("/blob/", "/"))
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((txt) => { $("#cardsrc").textContent = txt.split("<!-- TOOL CONTRIBUTORS")[0].trim(); })
      .catch(() => { $("#cardsrc").textContent = "Open the file on GitHub to see the card source."; });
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
            <li><strong>Run it</strong> on the WG-20 gold-standard slice for its task, and work through the checklists.</li>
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
    const h = location.hash || "#/";
    const parts = h.replace(/^#\/?/, "").split("/");
    const nav = { "": "home", tool: "home", "how-we-check": "how", submit: "submit", review: "review", "behind-the-scenes": "behind" }[parts[0]] || "home";
    document.querySelectorAll("[data-nav]").forEach((a) => { if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("#navlinks").classList.remove("open");
    if (parts[0] === "tool") tool(parts[1]);
    else if (parts[0] === "how-we-check") how();
    else if (parts[0] === "submit") submit();
    else if (parts[0] === "behind-the-scenes") behind();
    else if (parts[0] === "review") review(parts[1]);
    else home();
    const title = { home: "Tools", how: "How we check", submit: "Share a tool", review: "Review a tool", behind: "Behind the scenes" }[nav];
    const t = parts[0] === "tool" && DATA.tools.find((x) => x.slug === parts[1]);
    document.title = `${t ? t.title : title} · OUR.ai Research Tools (prototype)`;
    if (!(parts[0] === "" && h.includes("q="))) window.scrollTo(0, 0);
  }

  function setStage(back) {
    document.body.classList.toggle("backstage", back);
    $("#front").setAttribute("aria-pressed", String(!back));
    $("#back").setAttribute("aria-pressed", String(back));
    try { localStorage.setItem("ourai-backstage", back ? "1" : "0"); } catch (e) {}
  }

  $("#front").addEventListener("click", () => setStage(false));
  $("#back").addEventListener("click", () => setStage(true));
  $("#menu").addEventListener("click", () => { const o = $("#navlinks").classList.toggle("open"); $("#menu").setAttribute("aria-expanded", String(o)); });
  try { if (new URLSearchParams(location.search).get("view") === "back" || localStorage.getItem("ourai-backstage") === "1") setStage(true); } catch (e) {}

  fetch("data/catalog.json").then((r) => r.json()).then((d) => { DATA = d; window.addEventListener("hashchange", route); route(); })
    .catch(() => { $("#main").innerHTML = `<div class="wrap"><div class="empty" style="margin:60px 0">Couldn't load the catalog.</div></div>`; });
})();
