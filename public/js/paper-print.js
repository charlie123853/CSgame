// Printing exam papers and their mark schemes, laid out like OCR's GCSE papers. Used by the paper
// builder (questions chosen from the bank) and the practice papers page (full papers).
const PaperPrint = (() => {
  const LEVEL_NAMES = { 1: "Core", 2: "Higher", 3: "Challenge" };
  const minutesFor = marks => Math.round(marks * 90 / 80);
  // "1 hour 30 minutes", as on a real cover.
  const duration = min => [Math.floor(min / 60), min % 60].map((n, i) => n ? `${n} ${i ? "minute" : "hour"}${n === 1 ? "" : "s"}` : "").filter(Boolean).join(" ") || "0 minutes";

  // The J277 component a paper is, from where its questions come from: Paper 1 (1.x), Paper 2 (2.x) or both.
  const COMPONENTS = {
    1: { code: "J277/01", name: "Computer systems" },
    2: { code: "J277/02", name: "Computational thinking, algorithms and programming" },
  };
  function componentOf(qs) {
    const papers = [...new Set(qs.map(q => q.spec.charAt(0)))];
    if (papers.length === 1 && COMPONENTS[papers[0]]) return COMPONENTS[papers[0]];
    return { code: "J277/01 and J277/02", name: "Computer systems, and computational thinking, algorithms and programming" };
  }
  const plainText = html => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent; };

  // --- Shared pieces ---------------------------------------------------------------------------
  const tableHTML = t => `<table><thead><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const lines = n => `<div class="ps-lines">${"<div></div>".repeat(n)}</div>`;

  function answerSpace(p) {
    if (p.type === "mc" || p.type === "multi") {
      return `<div class="ps-note">${p.type === "mc" ? "Tick (✓) one box." : `Tick (✓) ${p.answers.length} boxes.`}</div>
        <ul class="ps-options">${p.options.map(o => `<li><span class="ps-box"></span>${o}</li>`).join("")}</ul>`;
    }
    if (p.type === "exact" || p.type === "number") return `<span class="ps-answer-line">&nbsp;</span>${p.unit ? ` ${p.unit}` : ""}${p.working ? lines(3) : ""}`;
    return lines(p.code ? p.marks * 2 + 3 : Math.max(2, p.marks * 2));
  }

  // The CSGame mark, drawn here (not the logo file) so it prints the same in dark mode.
  const MARK = `<svg class="pc-logo__mark" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ps-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b21b6"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#ps-mark)"/><polygon points="15,17 15,45 39,31" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><rect x="41" y="43" width="12" height="6" rx="2" fill="#34d399"/></svg>`;
  const CALCULATOR = `<svg class="pc-calc" viewBox="0 0 64 80" aria-label="No calculators"><rect x="10" y="6" width="44" height="68" rx="5" fill="none" stroke="#000" stroke-width="3"/><rect x="16" y="12" width="32" height="13" fill="none" stroke="#000" stroke-width="2"/>${
    [0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${16 + c * 12}" y="${31 + r * 10}" width="8" height="6" fill="#000"/>`).join("")).join("")
  }<path d="M4 4 60 76M60 4 4 76" stroke="#000" stroke-width="5" stroke-linecap="round"/></svg>`;
  const boxes = n => `<span class="pc-digits">${"<span></span>".repeat(n)}</span>`;

  // --- Mark scheme: a table like OCR's (Question, Answer, Mark, Guidance), printed landscape, with the
  // component, "Mark Scheme" and the paper's title above the column titles on every page.
  const markWord = n => `${n} mark${n === 1 ? "" : "s"}`;
  const answerText = (p, value) => p.mono ? `<span class="ms-mono">${escapeHtml(value)}</span>` : escapeHtml(value);
  const amount = (p, x) => `${fmtNum(x)}${p.unit ? ` ${p.unit}` : ""}`;

  // The completed truth table, with the input and output names from the question
  // ("…truth table for Q… for A B = 00, 01, 10, 11").
  function truthTable(p) {
    const text = plainText(p.q), out = p.answers[0], bits = Math.log2(out.length);
    const inputs = (text.match(/for ([A-Z](?: [A-Z])+) =/) || [])[1]?.split(" ") || [];
    if (inputs.length !== bits) return `<span class="ms-mono">${out}</span>`;
    const output = (text.match(/truth table for ([A-Z])\b/) || [])[1] || "Output";
    return `<table class="ms-truth"><thead><tr>${[...inputs, output].map(h => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>${[...out].map((o, r) => `<tr>${[...r.toString(2).padStart(bits, "0")].map(b => `<td>${b}</td>`).join("")}<td><b>${o}</b></td></tr>`).join("")}</tbody></table>`;
  }

  // What goes in the Answer and Guidance columns for one part.
  function markPart(p) {
    const why = p.why ? `<p>${p.why}</p>` : "";
    if (p.type === "mc") return { answer: `${markWord(p.marks)} for ${p.options[p.answer]}`, guidance: `<p>Correct answer only</p>${why}` };
    if (p.type === "multi") {
      return {
        answer: `<p>1 mark for each correct answer</p><ul>${p.answers.map(j => `<li>${p.options[j]}</li>`).join("")}</ul>`,
        guidance: `<p>If more than ${p.answers.length} boxes are ticked, 0 marks.</p>${why}`,
      };
    }
    if (p.type === "exact" && p.norm === "rows") {
      const per = p.answers[0].length / p.marks;
      return { answer: `<p>${per === 1 ? "1 mark for each correct row" : `1 mark for every ${per} correct rows`}</p>${truthTable(p)}`, guidance: why };
    }
    if (p.type === "exact" && p.norm === "list") {
      return {
        answer: escapeHtml(p.answers[0].split(",").join(", ")),
        guidance: `<p>${p.marks === 1 ? "Correct answer only" : `${markWord(p.marks)} for the whole list correct`}: every value in the right order.</p>${why}`,
      };
    }
    if (p.type === "exact") {
      const [first, ...others] = p.answers;
      return { answer: answerText(p, first), guidance: `<p>${others.length ? `Accept ${others.map(a => answerText(p, a)).join(" or ")}` : "Correct answer only"}</p>${why}` };
    }
    if (p.type === "number") {
      const alt = p.alt?.length ? `<p>Accept ${p.alt.map(x => amount(p, x)).join(" or ")} (using 1024)</p>` : "";
      if (!p.working?.length) return { answer: amount(p, p.answer), guidance: alt || `<p>Correct answer only</p>${why}` };
      return {
        answer: `${p.working.map(w => `<p>1 mark for working<br>${w}</p>`).join("")}<p>1 mark for answer<br>${amount(p, p.answer)}</p>`,
        guidance: `${alt}<p>A correct answer gets all ${p.marks} marks, with or without working. Award the working marks even if the final answer is wrong.</p>`,
      };
    }
    if (p.bands) {
      // Levels of response, as OCR marks extended answers: the levels in Answer, the indicative content in Guidance.
      const level = band => band.replace(/ · (.+)$/, " ($1)");
      return {
        answer: `${p.bands.map(([band, text]) => `<p><b>${level(band)}</b><br>${text}</p>`).join("")}<p><b>0 marks</b><br>No attempt to answer the question, or nothing worthy of credit.</p>`,
        guidance: `<p><b>Indicative content</b></p><ul>${p.points.map(([t]) => `<li>${t}</li>`).join("")}</ul><p>Answers don't need to cover every point to reach the top level.</p>`,
      };
    }
    return {
      answer: `<p>${p.points.length > p.marks ? `1 mark for each point, max ${p.marks}` : "1 mark for each point"}</p><ul>${p.points.map(([t]) => `<li>${t}</li>`).join("")}</ul>
        ${p.model ? `<p>Example answer:</p><pre>${escapeHtml(p.model)}</pre>` : ""}`,
      guidance: `${p.code ? "<p>Accept OCR Exam Reference Language, pseudocode or a high-level language such as Python. Do not penalise minor syntax errors.</p>" : ""}${why}`,
    };
  }

  // qs: the questions, in order. opts: { title, sections (a full paper's Section A and B), source: "bank" or "paper" }.
  function build(qs, opts) {
    const title = () => opts.title;
    const sections = SPEC_SECTIONS, levels = LEVEL_NAMES, paperSections = opts.sections || null;
    const sectionMarks = k => qs.slice(paperSections[k].start, paperSections[k + 1]?.start ?? qs.length).reduce((t, q) => t + examMarks(q), 0);
    // A section's heading before its first question. Section B starts on a new page.
    const sectionHead = n => {
      const k = paperSections ? paperSections.findIndex(s => s.start === n) : -1;
      if (k < 0) return "";
      const s = paperSections[k];
      return `<div class="ps-section${k ? " ps-section--break" : ""}"><h2>${escapeHtml(s.title).toUpperCase()}</h2>${s.intro ? `<p>${s.intro}</p>` : ""}</div>`;
    };

    // The front page, laid out like an OCR GCSE paper's.
    function coverHTML(qs, marks) {
      const component = componentOf(qs);
      return `<section class="ps-cover">
        <div class="pc-logo">${MARK}<span class="pc-logo__word">CSGame</span></div>
        <div class="pc-course">GCSE (9–1) Computer Science</div>
        <div class="pc-component"><b>${component.code}</b> ${component.name}</div>
        <div class="pc-title">${escapeHtml(title())}</div>
        <div class="pc-time">Time allowed: ${duration(Math.max(5, Math.round(minutesFor(marks) / 5) * 5))}</div>
        <div class="pc-tools">
          <div class="pc-tools__box"><b>Do not use:</b><ul><li>a calculator</li></ul></div>
          ${CALCULATOR}
        </div>
        <div class="pc-candidate">
          <div class="pc-row"><span class="pc-label">First name</span><span></span></div>
          <div class="pc-row"><span class="pc-label">Last name</span><span></span></div>
          <div class="pc-row pc-row--numbers"><span class="pc-label">Centre number</span>${boxes(5)}<span class="pc-label">Candidate number</span>${boxes(4)}</div>
        </div>
        <div class="pc-section"><h2>INSTRUCTIONS</h2><ul>
          <li>Use black ink.</li>
          <li>Write your answer to each question in the space provided. If you need extra space use the lined page at the end of this booklet. The question numbers must be clearly shown.</li>
          <li>Answer <b>all</b> the questions.</li></ul></div>
        <div class="pc-section"><h2>INFORMATION</h2><ul>
          <li>The total mark for this paper is <b>${marks}</b>.</li>
          <li>The marks for each question are shown in brackets <b>[ ]</b>.</li>
          <li>This paper has <b>${qs.length}</b> question${qs.length === 1 ? "" : "s"}.</li>
          ${paperSections ? `<li>This paper has <b>${paperSections.length}</b> sections: ${paperSections.map((s, k) => `${s.title} (${sectionMarks(k)} marks)`).join(" and ")}.</li>` : ""}
          ${qs.some(q => q.star) ? "<li>The quality of your extended response will be assessed in the question marked with an asterisk (*).</li>" : ""}</ul></div>
        <div class="pc-section"><h2>ADVICE</h2><ul>
          <li>Read each question carefully before you start your answer.</li></ul></div>
        <div class="pc-foot"><span>CSGame practice paper in the style of OCR GCSE (9–1) Computer Science J277. Not an OCR paper.</span><b>Turn over</b></div>
      </section>`;
    }

    function paperHTML() {
      const marks = qs.reduce((t, q) => t + examMarks(q), 0);
      return `<div class="ps-paper">
        ${coverHTML(qs, marks)}
        ${qs.map((q, n) => `${sectionHead(n)}<div class="ps-q">
          <div class="ps-q__num">${n + 1}${q.star ? "*" : ""}</div>
          ${q.context ? `<p class="ps-q__context">${q.context}</p>` : ""}
          ${q.table ? tableHTML(q.table) : ""}
          ${q.code ? `<pre>${escapeHtml(q.code)}</pre>` : ""}
          ${q.parts.map((p, i) => {
            const l = partLabel(p, i), after = i && partLabel(q.parts[i - 1], i - 1).letter === l.letter;
            // A sub-part sits in its own column, and only the first one in a letter (with no stem above it) repeats the letter.
            const label = l.sub
              ? `<span class="ps-part__label">${p.stem || after ? "" : `(${l.letter})`}</span><span class="ps-part__label">(${l.sub})</span>`
              : `<span class="ps-part__label">${l.text}</span>`;
            return `${p.stem ? `<div class="ps-stem"><span class="ps-part__label">(${l.letter})</span><div>${p.stem}</div></div>` : ""}<div class="ps-part${l.sub ? " ps-part--sub" : ""}">${label}<div>${p.q}</div><span class="ps-part__marks">[${p.marks}]</span>
            <div class="ps-part__body">${answerSpace(p)}</div></div>`;
          }).join("")}
        </div>`).join("")}
        <div class="ps-total">END OF QUESTION PAPER</div>
        <section class="ps-extra">
          <h2>ADDITIONAL ANSWER SPACE</h2>
          <p>If additional space is required, you should use the following lined page. The question numbers must be clearly shown in the margin.</p>
          <div class="ps-extra__lines">${"<div></div>".repeat(30)}</div>
        </section>
      </div>`;
    }

    // The mark scheme's first pages, laid out like an OCR GCSE mark scheme's: a front page, a page about
    // the mark scheme, then the marking instructions. Each page after the front repeats the running header.
    function schemeFrontHTML(qs, component, total) {
      const running = `<div class="msi__running"><span>${component.code}</span><span>Mark Scheme</span><span>${escapeHtml(title())}</span></div>`;
      const byLevel = [1, 2, 3].map(lv => [levels[lv], qs.filter(q => q.level === lv).length]).filter(([, n]) => n);
      const code = qs.some(q => q.code || q.parts.some(p => p.code));
      const banded = qs.some(q => q.parts.some(p => p.bands));
      return `<section class="msf">
        <div class="pc-logo">${MARK}<span class="pc-logo__word">CSGame</span></div>
        <div class="msf__body">
          <div class="msf__course">GCSE (9–1) Computer Science</div>
          <div class="msf__component">${component.code}: ${component.name}</div>
          <div class="msf__qual">General Certificate of Secondary Education</div>
          <div class="msf__title">Mark Scheme for ${escapeHtml(title())}</div>
        </div>
        <div class="msf__foot">CSGame practice paper in the style of OCR GCSE (9–1) Computer Science J277. Not an OCR paper or mark scheme.</div>
      </section>
      <section class="msi">${running}
        <h2>About this mark scheme</h2>
        <p>This mark scheme goes with <b>${escapeHtml(title())}</b>, a practice paper for GCSE (9–1) Computer Science (${component.code}). The paper has
          ${qs.length} question${qs.length === 1 ? "" : "s"} worth a total of <b>${total} marks</b>${opts.source === "paper"
            ? `. It is an original full-length paper, written for CSGame in the style of OCR's J277 papers${paperSections ? `, in ${paperSections.length} sections: ${paperSections.map((s, k) => `${s.title} (${sectionMarks(k)} marks)`).join(" and ")}` : ""}.</p>`
            : `, chosen from the CSGame question bank: ${byLevel.map(([name, n]) => `${n} ${name}`).join(", ")}.
          Questions get harder through the paper, from Core (recall and short answers) to Challenge (extended answers, longer programs and multi-step problems).</p>`}
        <p>Read it alongside the question paper. It shows the answers and marking points that earn credit. It isn't a set of model answers: students may give
          other answers that deserve credit, and these should be marked on their merits using the guidance here.</p>
        <p>The question numbers in this mark scheme match the printed paper. Each question's first row also gives its topic in the specification and its level,
          so you can see which topics a student or class needs to revisit.</p>
        <h3>Using the mark scheme</h3>
        <ul>
          <li><b>Question</b> gives the question number and part. <b>Mark</b> is the maximum for that part.</li>
          <li><b>Answer</b> gives the marking points. “1 mark for each point, max 3” means award a mark for each point made, up to 3.</li>
          <li><b>Guidance</b> says what else to accept, and when a part needs one particular answer (“Correct answer only”).</li>
        </ul>
      </section>
      <section class="msi">${running}
        <h2>Marking instructions</h2>
        <h3>Preparation for marking</h3>
        <ol>
          <li>Read the question paper and this mark scheme before you start. Work through the questions yourself so you know what each one is looking for.</li>
          <li>If more than one person is marking, mark a few scripts together first and agree how the mark scheme applies, so every student is marked the same way.</li>
          <li>Mark one question at a time across all the scripts, rather than one script at a time. It keeps your marking consistent.</li>
        </ol>
        <h3>Marking</h3>
        <ol start="4">
          <li>Mark strictly to the mark scheme. Marks awarded must relate directly to the marking points.</li>
          <li>Accept answers that make the same point in different words, unless the guidance says a particular word, term or value is needed.</li>
          <li><b>Crossed-out answers:</b> if a student has crossed out an answer and given a clear alternative, mark only the alternative. If there is no alternative, you may give the benefit of the doubt and mark the crossed-out answer if it can be read.</li>
          <li><b>Multiple choice:</b> where only one answer is correct and a student ticks more than one box, award no mark, even if one of the ticks is correct. Where the question asks for a set number of boxes, follow that question's guidance: if more boxes are ticked than asked for, award no marks.</li>
          <li><b>Contradictory answers:</b> when a student gives answers that contradict each other, award no mark, even if one of them is correct.</li>
          <li><b>Short answers</b> (a list, usually one mark per point): mark only the number of answers asked for, in the order they are written, and ignore any extra ones. Use your judgement on whether a second answer on the same line is a separate answer or a development of the first.</li>
          <li><b>Longer answers:</b> where a student gives two separate answers to a question that needs one developed answer, mark only the first, unless the second is clearly a continuation of it.</li>
          <li>Always check the additional answer space at the end of the paper, in case an answer has been continued there.</li>
          <li>Award <b>0</b> if anything is written in the answer space but none of it is worthy of credit. Record <b>NR</b> (no response) if nothing is written, so you can tell the two apart when you look at the results.</li>
        </ol>
      </section>
      <section class="msi">${running}
        <h2>Marking instructions (continued)</h2>
        <ol start="13">
          <li><b>Calculations:</b> the mark scheme shows which marks are for working and which is for the final answer. A correct final answer gets full marks, with or without working. If the final answer is wrong, award the working marks for the steps shown. Where the guidance says so, accept answers worked out using 1024 instead of 1000. Expect units where the question asks for them.</li>
          ${code ? `<li><b>Algorithms and programs:</b> accept OCR Exam Reference Language, pseudocode or a high-level language such as Python. Do not penalise minor syntax errors (such as a missing bracket or the wrong capital letter) if the logic is clear and correct. The example answers are one way of answering: credit any working solution that meets the marking points.</li>` : ""}
          ${banded ? `<li><b>Levels of response</b> (extended answers, marked by level):
            <ol type="a">
              <li>To find the level, start at the highest level and work down until you reach the level that best matches the answer.</li>
              <li>To find the mark within the level, use the table below.</li>
              <li>The indicative content shows points a student might make. It isn't a checklist: answers don't need to cover all of it to reach the top level, and other valid points should be credited.</li>
            </ol>
            <table class="msi__table"><thead><tr><th>Descriptor</th><th>Award mark</th></tr></thead><tbody>
              <tr><td>On the borderline of this level and the one below</td><td>At the bottom of the level</td></tr>
              <tr><td>Just enough achievement, on balance, for this level</td><td>Above the bottom, and at or below the middle of the level</td></tr>
              <tr><td>Meets the criteria, but with some slight inconsistency</td><td>Above the middle, and at or below the top of the level</td></tr>
              <tr><td>Consistently meets the criteria for this level</td><td>At the top of the level</td></tr>
            </tbody></table></li>` : ""}
        </ol>
        <h3>Annotations</h3>
        <table class="msi__table msi__table--annotations"><thead><tr><th>Annotation</th><th>Meaning</th><th>Annotation</th><th>Meaning</th></tr></thead><tbody>
          <tr><td>✓</td><td>Correct point: mark awarded</td><td>REP</td><td>Repeat of a point already credited</td></tr>
          <tr><td>✗</td><td>Incorrect point</td><td>I</td><td>Ignore: irrelevant material</td></tr>
          <tr><td>BOD</td><td>Benefit of the doubt given</td><td>SEEN</td><td>Noted, but no credit given</td></tr>
          <tr><td>NBOD</td><td>Benefit of the doubt not given</td><td>^</td><td>Something is missing</td></tr>
          <tr><td>CON</td><td>Contradiction</td><td>L1, L2, L3</td><td>Level awarded (levels of response)</td></tr>
          <tr><td>TV</td><td>Too vague</td><td>NR</td><td>No response</td></tr>
        </tbody></table>
      </section>`;
    }

    function schemeHTML() {
      const component = componentOf(qs), total = qs.reduce((t, q) => t + examMarks(q), 0);
      const rows = qs.flatMap((q, n) => {
        const section = paperSections?.find(s => s.start === n);
        return [section ? `<tr class="ms-section"><td colspan="6">${escapeHtml(section.title)}</td></tr>` : "", ...q.parts.map((p, i) => {
          const { answer, guidance } = markPart(p), l = partLabel(p, i);
          const topic = i === 0 ? `<p class="ms-topic">${q.spec} ${escapeHtml(sections[q.spec])} · ${levels[q.level]}</p>` : "";
          return `<tr><td class="ms-q">${n + 1}${q.star ? "*" : ""}</td><td class="ms-q">(${l.letter})</td><td class="ms-q">${l.sub ? `(${l.sub})` : ""}</td>
          <td>${answer}</td><td class="ms-mark">${p.marks}</td><td>${topic}${guidance}</td></tr>`;
        })];
      });
      return `<div class="ps-ms">
        ${schemeFrontHTML(qs, component, total)}
        <table class="ms-table">
          <colgroup><col class="ms-c-q"><col class="ms-c-part"><col class="ms-c-sub"><col class="ms-c-answer"><col class="ms-c-mark"><col class="ms-c-guidance"></colgroup>
          <thead>
            <tr class="ms-running"><th colspan="6"><div><span>${component.code}</span><span>Mark Scheme</span><span>${escapeHtml(title())}</span></div></th></tr>
            <tr class="ms-head"><th colspan="3">Question</th><th>Answer</th><th>Mark</th><th>Guidance</th></tr>
          </thead>
          <tbody>${rows.join("")}
            <tr class="ms-total"><td colspan="4">Total</td><td class="ms-mark">${total}</td><td></td></tr>
          </tbody>
        </table>
        <p class="ms-after">Accept answers that make the same point in different words. ${component.code} ${component.name}.</p>
      </div>`;
    }

    return { paper: paperHTML, scheme: schemeHTML };
  }

  // The print title is also the name a saved PDF gets, e.g. "J277-02 Computer Science practice paper".
  const fileName = (qs, t) => `${componentOf(qs).code.replace(/\//g, "-").replace(" and J277-", " and ")} ${t}`;
  return {
    componentOf, minutesFor,
    printPaper: (qs, opts) => printSheet(build(qs, opts).paper(), fileName(qs, opts.title)),
    printScheme: (qs, opts) => printSheet(build(qs, opts).scheme(), `${fileName(qs, opts.title)} – mark scheme`, { landscape: true }),
  };
})();
