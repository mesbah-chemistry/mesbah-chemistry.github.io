/* موقع الكيمياء: منطق الصفحات والامتحان التفاعلي
   كل شيء يعمل داخل المتصفح، ولا يُرسل أي بيانات إلى أي سيرفر. */
(function () {
  "use strict";

  var D = window.CHEM_DATA;
  var LETTERS = ["أ", "ب", "ج", "د"];

  /* ---------- أدوات نصية ---------- */

  var SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "−" };
  var SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "−" };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* يعزل المقاطع اللاتينية والصيغ الكيميائية حتى تظهر بترتيب صحيح داخل نص عربي */
  function isolate(s) {
    var RUN = /[A-Za-z0-9\u2070-\u209F\u00B2\u00B3\u00B9()\[\]{}+\-−→←↑↓·=.,\/%×÷ ]+/g;
    return s.replace(RUN, function (m) {
      var hasLatin = /[A-Za-z\u2070-\u209F]/.test(m);
      var hasMath = /[+−\-=×÷→←↑↓]/.test(m);
      if (!hasLatin && !hasMath) return m;
      var lead = m.match(/^\s*/)[0];
      var tail = m.match(/\s*$/)[0];
      var core = m.slice(lead.length, m.length - tail.length);
      if (!core) return m;
      return lead + "\u2066" + core + "\u2069" + tail;
    });
  }

  /* نص جاهز للعرض: حماية + أسس منخفضة/مرتفعة + اتجاه سليم */
  function fmt(s) {
    var out = isolate(String(s == null ? "" : s));
    out = out.replace(/[₀₁₂₃₄₅₆₇₈₉₊₋]+/g, function (m) {
      return "<sub>" + m.split("").map(function (c) { return SUB[c]; }).join("") + "</sub>";
    });
    out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (m) {
      return "<sup>" + m.split("").map(function (c) { return SUP[c]; }).join("") + "</sup>";
    });
    return esc(out)
      .replace(/&lt;sub&gt;/g, "<sub>").replace(/&lt;\/sub&gt;/g, "</sub>")
      .replace(/&lt;sup&gt;/g, "<sup>").replace(/&lt;\/sup&gt;/g, "</sup>");
  }

  function kb(n) { return Math.round(n / 1024) + " ك.ب"; }

  function $(sel, root) { return (root || document).querySelector(sel); }

  function params() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var p = h.split("/");
    return { ch: p[0] || "", exam: p[1] || "" };
  }

  function chapterById(id) {
    for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].id === id) return D.chapters[i];
    return null;
  }

  /* يقبل "ch1" أو "ch1-azhar" ويرجّع الباب + المسار */
  function parseChapter(id) {
    var m = String(id || "").match(/^(ch[0-9]+)(?:-(general|azhar))?$/);
    if (!m) return null;
    var ch = chapterById(m[1]);
    if (!ch) return null;
    return { ch: ch, track: m[2] || "general" };
  }

  function trackName(track) {
    return track === "azhar" ? "الثالث الثانوي الأزهري" : "الثالث الثانوي - الثانوية العامة";
  }

  function dlItem(title, sub, file, size) {
    return '<a class="dl-item" href="' + encodeURI(file) + '" download>' +
      '<span class="dl-ico">PDF</span>' +
      "<span><span class=\"dl-name\">" + esc(title) + "</span>" +
      '<span class="dl-sub">' + esc(sub) + " · " + kb(size) + "</span></span>" +
      '<span class="dl-go">تحميل</span></a>';
  }

  function chapterCard(ch, track) {
    var p = (ch.papers && ch.papers[track]) || {};
    var tests = p.tests || [];
    var exams = (track === "general" && ch.exams) ? ch.exams.length : 0;
    var chips = "";
    if (p.summary) chips += '<span class="chip">ملخص</span>';
    if (p.extras && p.extras.length) chips += '<span class="chip">ورقة إضافية</span>';
    if (tests.length) chips += '<span class="chip">' + (tests.length > 2 ? tests.length + " اختبارات" : "اختبارات") + "</span>";
    if (exams) chips += '<span class="chip">امتحان أونلاين</span>';
    if (!chips) chips = '<span class="chip soon">قريبًا</span>';
    var meta = "صفحات الكتاب " + ch.pages;
    var body =
      '<div class="chap">' +
      '<div class="num">' + ch.num + "</div>" +
      '<div class="chap-body">' +
      '<p class="chap-title">الباب ' + esc(ch.ord) + ": " + esc(ch.title) + "</p>" +
      '<p class="chap-meta">' + esc(meta) + "</p>" +
      '<div class="chips">' + chips + "</div></div></div>";
    if (!p.summary && !tests.length && !exams) return '<div class="card">' + body + "</div>";
    return '<a class="card link" href="chapter.html#' + esc(ch.id) + "-" + track + '">' + body + "</a>";
  }

  function trackSection(track, title, note) {
    var html = '<h2 class="sec" id="' + track + '">' + esc(title) + "</h2>";
    if (note) html += '<p class="sec-note">' + esc(note) + "</p>";
    var feat = D.featured && D.featured[track];
    if (feat) {
      html += '<div class="card feat">' +
        '<p class="feat-title">' + esc(feat.title) + "</p>" +
        '<p class="feat-sub">' + esc(feat.sub || "") + " · " + kb(feat.size) + "</p>" +
        '<a class="btn orange" style="margin-top:10px" href="' + encodeURI(feat.file) + '" download>تحميل الملخص الشامل</a>' +
        "</div>";
    }
    D.chapters.forEach(function (ch) {
      html += chapterCard(ch, track);
      var ex = (ch.papers && ch.papers[track] && ch.papers[track].extras) || [];
      ex.forEach(function (d) {
        html += '<div class="card"><div class="chap">' +
          '<div class="num">ورقة</div>' +
          '<div class="chap-body">' +
          '<p class="chap-title">' + esc(d.title) + "</p>" +
          '<p class="chap-meta">' + esc(d.sub || "") + " · " + kb(d.size) + "</p>" +
          '<div class="chips"><a class="btn" style="margin-top:10px" href="' + encodeURI(d.file) + '" download>تحميل الورقة</a></div>' +
          "</div></div></div>";
      });
    });
    return html;
  }

  /* ---------- الرئيسية ---------- */

  function renderHome() {
    var host = $("#page");
    var s = D.site;
    var html = "";

    html += '<div class="hero">' +
      '<img class="hero-photo" src="assets/img/teacher-hero.jpg" alt="الأستاذ مصباح إبراهيم الصعيدي" width="1024" height="718" fetchpriority="high">' +
      '<p class="kicker">' + esc(s.subject) + (s.year ? ' · <bdi dir="ltr">' + esc(s.year) + "</bdi>" : "") + "</p>" +
      "<h1>" + esc(s.teacher) + "</h1>" +
      '<p class="role">' + esc(s.title) + "</p>" +
      '<div class="rule"></div>' +
      '<p class="school">' + esc(s.school) + "</p>" +
      '<p class="admin">' + esc(s.admin) + "</p>" +
      "</div>";

    html += '<h2 class="sec">اختر الصف</h2><div class="grades">';
    D.grades.forEach(function (g) {
      var ready = g.ready;
      var tag = ready ? "a" : "div";
      html += "<" + tag + ' class="grade ' + (ready ? "ready" : "soon") + '"' +
        (ready ? ' href="#' + esc(g.anchor || "chapters") + '"' : "") + ">" +
        '<div><div class="gname">' + esc(g.name) + "</div>" +
        '<div class="gsub">' + (ready ? "الملخصات والاختبارات متاحة" : "قيد الإعداد") + "</div></div>" +
        (ready ? '<span class="go">استعرض الأبواب</span>' : '<span class="badge-soon">قريبًا</span>') +
        "</" + tag + ">";
    });
    html += "</div>";

    html += trackSection("general", "الثالث الثانوي - الثانوية العامة", "ملخص كل باب + أوراق اختباراته + الاختبار الشامل");
    html += trackSection("azhar", "الثالث الثانوي الأزهري", "أوراق اختبارات الأبواب الخمسة + اختبار لكل درس في الباب الخامس + الاختبار الشامل");

    html += '<h2 class="sec">عن الأستاذ</h2>' +
      '<div class="about card">' +
      '<img class="about-photo" src="assets/img/teacher-portrait.jpg" alt="الأستاذ مصباح إبراهيم الصعيدي" width="420" height="420" loading="lazy">' +
      '<div class="about-body">' +
      '<p class="about-name">' + esc(s.teacher) + "</p>" +
      '<p class="about-role">' + esc(s.title) + " · " + esc(s.school) + "</p>" +
      '<p class="about-text">المنصة دي بتجمع ملخصات منهج الكيمياء للثالث الثانوي وأوراق الاختبارات والامتحانات الأونلاين في مكان واحد، وبتتحدّث باب باب.</p>' +
      "</div></div>";

    html += '<div class="foot">' + esc(s.byline) + "</div>";
    host.innerHTML = html;
  }

  /* ---------- صفحة الباب ---------- */

  function renderChapter() {
    var p = params();
    var parsed = parseChapter(p.ch) || parseChapter("ch1-general");
    var ch = parsed.ch, track = parsed.track;
    var s = D.site;
    var host = $("#page");
    var papers = (ch.papers && ch.papers[track]) || {};
    var tests = papers.tests || [];
    var exams = (track === "general" && ch.exams) ? ch.exams : [];

    $(".top-title").textContent = "الباب " + ch.ord;
    document.title = "الباب " + ch.ord + ": " + ch.title;

    var html = '<div class="exam-head"><h1>الباب ' + esc(ch.ord) + ": " + esc(ch.title) + "</h1>" +
      "<p>" + esc(trackName(track)) + " · صفحات الكتاب " + esc(ch.pages) + "</p></div>";

    var items = "";
    if (papers.summary) items += dlItem(papers.summary.title || "ملخص الباب (نسخة الطالب)", papers.summary.sub || "", papers.summary.file, papers.summary.size);
    tests.forEach(function (t) {
      items += dlItem(t.title, t.sub || "", t.file, t.size);
    });
    (papers.extras || []).forEach(function (d) {
      items += dlItem(d.title, d.sub || "", d.file, d.size);
    });
    html += '<h2 class="sec">ملفات الباب</h2>';
    if (items) html += '<div class="dl">' + items + "</div>";
    else html += '<div class="card"><p style="margin:0">لا توجد ملفات لهذا الباب في هذا القسم بعد.</p></div>';

    if (exams.length) {
      html += '<h2 class="sec">امتحن أونلاين</h2>' +
        '<p class="sec-note">الاختيار من متعدد يُصحَّح فور التسليم، والمقالي يظهر نموذج إجابته. لا تُرسل إجاباتك إلى أي مكان.</p>';
      exams.forEach(function (ex, i) {
        html += '<div class="card"><div class="chap">' +
          '<div class="num">' + (i + 1) + "</div>" +
          '<div class="chap-body">' +
          '<p class="chap-title">' + esc(ex.title) + "</p>" +
          '<p class="chap-meta">' + ex.mcq.length + " اختيار من متعدد + " + ex.essay.length + " مقالي · " + ex.minutes + " دقيقة</p>" +
          '<div class="chips"><a class="btn" style="margin-top:10px" href="exam.html#' + esc(ch.id) + "/" + esc(ex.id) + '">امتحن أونلاين</a></div>' +
          "</div></div></div>";
      });
    }

    if (ch.sections && ch.sections.length && track === "general") {
      html += '<h2 class="sec">محتوى الباب</h2><div class="card"><ol style="margin:0;padding-inline-start:22px">';
      ch.sections.forEach(function (x) { html += "<li>" + fmt(x) + "</li>"; });
      html += "</ol></div>";
    }

    html += '<div class="foot">' + esc(s.byline) + "</div>";
    host.innerHTML = html;
  }

  /* ---------- صفحة الامتحان ---------- */

  var S = { ch: null, exam: null, mode: "all", idx: 0, picked: {}, written: {}, done: false, score: 0 };

  function totalQ() { return S.exam.mcq.length + S.exam.essay.length; }

  function answeredCount() {
    var n = 0;
    S.exam.mcq.forEach(function (q) { if (S.picked[q.n] != null) n++; });
    return n;
  }

  function qCardMcq(q) {
    var html = '<div class="q" id="q' + q.n + '">' +
      '<div class="q-head"><span class="q-n">' + q.n + "</span>" +
      '<p class="q-stem">' + fmt(q.stem) + "</p></div>";
    if (q.figure) html += '<img class="q-fig" src="' + encodeURI(q.figure) + '" alt="شكل السؤال ' + q.n + '" loading="lazy">' +
      '<div class="fig-hint">اضغط على الشكل لتكبيره</div>';
    if (q.table) html += tableHTML(q.table);

    html += '<div class="opts">';
    q.options.forEach(function (opt, i) {
      var cls = "opt";
      var pick = S.picked[q.n];
      if (S.done) {
        if (i === q.answer) cls += " right";
        else if (pick === i) cls += " wrong";
      } else if (pick === i) cls += " sel";
      html += '<button type="button" class="' + cls + '" data-q="' + q.n + '" data-i="' + i + '"' +
        (S.done ? " disabled" : "") + ">" +
        '<span class="lt">' + LETTERS[i] + "</span><span>" + fmt(opt) + "</span></button>";
    });
    html += "</div>";

    if (S.done) {
      html += '<div class="why"><b>التصحيح:</b> الإجابة الصحيحة (' + LETTERS[q.answer] + "). " + fmt(q.explain) + "</div>";
      if (q.note) html += '<div class="note-box"><b>ملاحظة:</b> ' + fmt(q.note) + "</div>";
    } else if (q.note) {
      html += '<div class="note-box"><b>ملاحظة:</b> ' + fmt(q.note) + "</div>";
    }
    return html + "</div>";
  }

  function qCardEssay(q) {
    var html = '<div class="q essay" id="e' + q.n + '">' +
      '<div class="q-head"><span class="q-n">' + (S.exam.mcq.length + q.n) + "</span>" +
      '<p class="q-stem">' + fmt(q.stem) + "</p></div>";
    if (q.figure) html += '<img class="q-fig" src="' + encodeURI(q.figure) + '" alt="شكل السؤال" loading="lazy">' +
      '<div class="fig-hint">اضغط على الشكل لتكبيره</div>';
    if (q.table) html += tableHTML(q.table);

    q.parts.forEach(function (part, i) {
      html += '<div class="part"><div class="part-q">' + fmt(part.q) + "</div>";
      if (!S.done) {
        html += '<textarea class="ans" data-essay="' + q.n + '" data-part="' + i + '" placeholder="اكتب إجابتك هنا">' +
          esc(S.written[q.n + "-" + i] || "") + "</textarea>";
      } else {
        html += '<div class="model"><div class="lbl">نموذج الإجابة</div><div class="val">' + fmt(part.a) + "</div></div>";
      }
      html += "</div>";
    });
    if (S.done && q.note) html += '<div class="note-box"><b>ملاحظة:</b> ' + fmt(q.note) + "</div>";
    return html + "</div>";
  }

  function tableHTML(t) {
    var h = '<table class="data"><thead><tr>';
    t.head.forEach(function (c) { h += "<th>" + fmt(c) + "</th>"; });
    h += "</tr></thead><tbody>";
    t.rows.forEach(function (r) {
      h += "<tr>";
      r.forEach(function (c) { h += "<td>" + fmt(c) + "</td>"; });
      h += "</tr>";
    });
    return h + "</tbody></table>";
  }

  function renderExam() {
    var head = $("#exam-head");
    head.innerHTML = '<h1>' + esc(S.exam.title) + "</h1>" +
      "<p>الباب " + esc(S.ch.ord) + ": " + esc(S.ch.title) + " · " + esc(S.exam.hint) + "</p>";

    var host = $("#page");
    var html = "";

    if (S.done) html += resultHTML();

    if (S.mode === "all" || S.done) {
      S.exam.mcq.forEach(function (q) { html += qCardMcq(q); });
      S.exam.essay.forEach(function (q) { html += qCardEssay(q); });
    } else {
      var t = totalQ();
      if (S.idx < S.exam.mcq.length) {
        html += qCardMcq(S.exam.mcq[S.idx]);
      } else {
        html += qCardEssay(S.exam.essay[S.idx - S.exam.mcq.length]);
      }
      html += '<div style="display:flex;gap:8px;margin:4px 0 12px">' +
        '<button class="btn ghost" id="prev"' + (S.idx === 0 ? " disabled" : "") + ">السابق</button>" +
        (S.idx < t - 1
          ? '<button class="btn" id="next" style="margin-inline-start:auto">التالي</button>'
          : '<button class="btn orange" id="next-submit" style="margin-inline-start:auto">سلّم</button>') +
        "</div>";
    }

    html += '<div class="foot">' + esc(D.site.byline) + "</div>";
    host.innerHTML = html;

    renderProgress();
    bindQuestionEvents();
  }

  function renderProgress() {
    var box = $("#progress");
    if (S.mode === "all" || S.done) { box.innerHTML = ""; return; }
    var t = totalQ();
    var pct = Math.round(((S.idx + 1) / t) * 100);
    box.innerHTML = '<div class="progress"><div class="bar"><span style="width:' + pct + '%"></span></div>' +
      '<div class="txt">السؤال ' + (S.idx + 1) + " من " + t + "</div></div>";
  }

  function resultHTML() {
    var total = S.exam.mcq.length;
    var pct = Math.round((S.score / total) * 100);
    var msg = pct >= 85 ? "ممتاز، ما شاء الله" : pct >= 70 ? "جيد جدًا" : pct >= 50 ? "مقبول، يحتاج مراجعة" : "يحتاج مراجعة للباب من جديد";
    var wrong = total - S.score;
    return '<div class="result" id="result">' +
      '<div class="score">' + S.score + " <small>من " + total + "</small></div>" +
      '<div class="msg">' + esc(msg) + " · " + pct + "٪</div>" +
      '<div class="stats">' +
      '<span class="stat ok">صحيح ' + S.score + "</span>" +
      '<span class="stat bad">خطأ ' + wrong + "</span>" +
      '<span class="stat">مقالي: ' + S.exam.essay.length + " بنموذج الإجابة</span>" +
      "</div>" +
      '<div class="acts"><button class="btn" id="again">أعد المحاولة</button>' +
      '<a class="btn ghost" href="chapter.html#' + esc(S.ch.id) + '">رجوع للباب</a></div>' +
      "</div>";
  }

  function bindQuestionEvents() {
    Array.prototype.forEach.call(document.querySelectorAll(".opt"), function (b) {
      b.addEventListener("click", function () {
        if (S.done) return;
        var qn = +b.getAttribute("data-q");
        S.picked[qn] = +b.getAttribute("data-i");
        renderExam();
        if (S.mode === "one") return;
        var card = document.getElementById("q" + qn);
        if (card) card.scrollIntoView({ block: "nearest" });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("textarea.ans"), function (t) {
      t.addEventListener("input", function () {
        S.written[t.getAttribute("data-essay") + "-" + t.getAttribute("data-part")] = t.value;
      });
    });

    var prev = $("#prev"), next = $("#next"), ns = $("#next-submit");
    if (prev) prev.addEventListener("click", function () { S.idx = Math.max(0, S.idx - 1); renderExam(); window.scrollTo(0, 0); });
    if (next) next.addEventListener("click", function () { S.idx = Math.min(totalQ() - 1, S.idx + 1); renderExam(); window.scrollTo(0, 0); });
    if (ns) ns.addEventListener("click", function () { submit(); });

    Array.prototype.forEach.call(document.querySelectorAll(".q-fig"), function (img) {
      img.addEventListener("click", function () { openLB(img.getAttribute("src")); });
    });

    var again = $("#again");
    if (again) again.addEventListener("click", function () { reset(); });
  }

  function submit() {
    var left = S.exam.mcq.length - answeredCount();
    if (left > 0) {
      var ok = window.confirm("باقي " + left + " سؤال اختيار من متعدد بدون إجابة، وهتُحسب خطأ. تسلّم برضه؟");
      if (!ok) return;
    }
    var score = 0;
    S.exam.mcq.forEach(function (q) { if (S.picked[q.n] === q.answer) score++; });
    S.score = score;
    S.done = true;
    S.mode = "all";
    renderExam();
    var r = $("#result");
    if (r) r.scrollIntoView({ block: "start" });
    updateBar();
  }

  function reset() {
    S.picked = {};
    S.written = {};
    S.done = false;
    S.score = 0;
    S.idx = 0;
    renderExam();
    window.scrollTo(0, 0);
    updateBar();
  }

  function updateBar() {
    var bar = $("#bar");
    if (S.done) { bar.style.display = "none"; return; }
    bar.style.display = "";
    $("#bar-count").textContent = "أجبت عن " + answeredCount() + " من " + S.exam.mcq.length;
  }

  function renderExamPage() {
    var p = params();
    var ch = chapterById(p.ch) || chapterById("ch1");
    var exam = null;
    if (ch && ch.exams) {
      ch.exams.forEach(function (e) { if (e.id === p.exam) exam = e; });
      if (!exam) exam = ch.exams[0];
    }
    if (!exam) {
      $("#page").innerHTML = '<div class="card">الاختبار غير موجود. <a href="chapter.html#ch1">رجوع للباب</a></div>';
      return;
    }
    S.ch = ch; S.exam = exam;
    document.title = exam.title + " · " + ch.title;
    $(".top-title").textContent = exam.title;

    Array.prototype.forEach.call(document.querySelectorAll(".mode"), function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-mode");
        if (m === S.mode || S.done) return;
        S.mode = m;
        S.idx = 0;
        Array.prototype.forEach.call(document.querySelectorAll(".mode"), function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        renderExam();
        window.scrollTo(0, 0);
      });
    });

    $("#submit").addEventListener("click", submit);
    renderExam();
    updateBar();
  }

  function openLB(src) {
    var lb = document.getElementById("lb");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "lb";
      lb.className = "lb";
      lb.innerHTML = '<button type="button" class="close" aria-label="إغلاق">×</button><img alt="تكبير الشكل">';
      document.body.appendChild(lb);
      lb.addEventListener("click", function () { lb.classList.remove("on"); });
    }
    lb.querySelector("img").src = src;
    lb.classList.add("on");
  }

  /* ---------- بدء التشغيل ---------- */

  function boot() {
    if (!D) {
      document.body.innerHTML = '<div class="wrap"><div class="card">لم يتم تحميل بيانات الموقع. تأكد من وجود الملف data/ch1.js بجانب الصفحات.</div></div>';
      return;
    }
    var page = document.body.getAttribute("data-page");
    if (page === "home") renderHome();
    else if (page === "chapter") renderChapter();
    else if (page === "exam") renderExamPage();
  }

  window.CHEMFMT = fmt;

  window.addEventListener("hashchange", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "chapter") renderChapter();
    if (page === "exam") { S.done = false; S.picked = {}; S.written = {}; S.idx = 0; S.score = 0; renderExamPage(); }
  });

  boot();
})();
