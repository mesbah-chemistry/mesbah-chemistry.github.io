/* قسم الصف الثاني الثانوي: تقويم على كل باب — نسخة الطالب ونسخة المعلم، لتانية عام وتانية أزهر */
(function () {
  "use strict";

  var G2 = {
    name: "الصف الثاني الثانوي",
    note: "كتاب واحد للعام والأزهر · على كل باب تقويم كامل، ونسخة لكل صف: تانية عام وتانية أزهر.",
    editions: [
      { id: "student", label: "نسخة الطالب — بالأسئلة والإجابات", cls: "", sub: "سؤالًا بإجابته" },
      { id: "teacher", label: "نسخة المعلم — بالإجابات", cls: " teacher", sub: "سؤالًا بنموذج إجابته" }
    ],
    tracks: [
      { id: "general", name: "تانية عام", long: "الصف الثاني الثانوي · تانية عام" },
      { id: "azhar", name: "تانية أزهر", long: "الصف الثاني الثانوي · تانية أزهر" }
    ],
    chapters: [
      {
        ord: "الأول", title: "الحساب الكيميائي", pages: "19 – 21", count: 25,
        files: {
          general: {
            student: { file: "assets/papers/تقويم-الباب-الأول-تانية-عام-نسخة-الطالب.pdf", size: 274864 },
            teacher: { file: "assets/papers/تقويم-الباب-الأول-تانية-عام-نسخة-المعلم-بالإجابات.pdf", size: 274867 }
          },
          azhar: {
            student: { file: "assets/papers/تقويم-الباب-الأول-تانية-أزهر-نسخة-الطالب.pdf", size: 274902 },
            teacher: { file: "assets/papers/تقويم-الباب-الأول-تانية-أزهر-نسخة-المعلم-بالإجابات.pdf", size: 274905 }
          }
        }
      },
      {
        ord: "الثاني", title: "بنية الذرة", pages: "37 – 39", count: 40,
        files: {
          general: {
            student: { file: "assets/papers/تقويم-الباب-الثاني-تانية-عام-نسخة-الطالب.pdf", size: 265927 },
            teacher: { file: "assets/papers/تقويم-الباب-الثاني-تانية-عام-نسخة-المعلم-بالإجابات.pdf", size: 265933 }
          },
          azhar: {
            student: { file: "assets/papers/تقويم-الباب-الثاني-تانية-أزهر-نسخة-الطالب.pdf", size: 265967 },
            teacher: { file: "assets/papers/تقويم-الباب-الثاني-تانية-أزهر-نسخة-المعلم-بالإجابات.pdf", size: 265975 }
          }
        }
      },
      {
        ord: "الثالث", title: "الجدول الدوري وتصنيف العناصر", pages: "60 – 64", count: 74,
        files: {
          general: {
            student: { file: "assets/papers/تقويم-الباب-الثالث-تانية-عام-نسخة-الطالب.pdf", size: 409117 },
            teacher: { file: "assets/papers/تقويم-الباب-الثالث-تانية-عام-نسخة-المعلم-بالإجابات.pdf", size: 409126 }
          },
          azhar: {
            student: { file: "assets/papers/تقويم-الباب-الثالث-تانية-أزهر-نسخة-الطالب.pdf", size: 409155 },
            teacher: { file: "assets/papers/تقويم-الباب-الثالث-تانية-أزهر-نسخة-المعلم-بالإجابات.pdf", size: 409161 }
          }
        }
      }
    ]
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function kb(n) { return Math.round(n / 1024) + " ك.ب"; }

  function dlItem(ch, t, ed) {
    var f = ch.files[t.id][ed.id];
    return '<a class="dl-item' + ed.cls + '" href="' + encodeURI(f.file) + '" download>' +
      '<span class="dl-ico">PDF</span>' +
      '<span><span class="dl-name">تقويم الباب ' + esc(ch.ord) + ": " + esc(ch.title) + "</span>" +
      '<span class="dl-sub">' + ch.count + " " + ed.sub + " · صفحات الكتاب " + esc(ch.pages) + " · " + esc(t.name) + " · " + kb(f.size) + "</span></span>" +
      '<span class="dl-go">تحميل</span></a>';
  }

  function sectionHTML() {
    var h = '<h2 class="sec" id="g2">' + esc(G2.name) + "</h2>" +
      '<p class="sec-note">' + esc(G2.note) + "</p>";
    G2.tracks.forEach(function (t) {
      h += '<h2 class="sec" id="g2-' + t.id + '">' + esc(t.name) + "</h2>" +
        '<p class="sec-note">' + esc(t.long) + " · تقويم على أبواب الكتاب الثلاثة</p>";
      G2.editions.forEach(function (ed) {
        h += '<p class="grp' + ed.cls + '">' + esc(ed.label) + "</p>" +
          '<div class="dl">';
        G2.chapters.forEach(function (ch) { h += dlItem(ch, t, ed); });
        h += "</div>";
      });
    });
    return h;
  }

  function bootHome() {
    var grid = document.querySelector(".grades");
    if (grid) {
      var cards = grid.querySelectorAll(".grade");
      for (var i = 0; i < cards.length; i++) {
        var gname = cards[i].querySelector(".gname");
        if (gname && gname.textContent.indexOf("الثاني الثانوي") >= 0) {
          cards[i].outerHTML = '<a class="grade ready" href="#g2">' +
            '<div><div class="gname">' + esc(G2.name) + "</div>" +
            '<div class="gsub">تقويم أبواب · تانية عام وتانية أزهر</div></div>' +
            '<span class="go">استعرض الأبواب</span></a>';
          break;
        }
      }
    }
    var host = document.getElementById("page");
    if (!host) return;
    var heads = host.querySelectorAll("h2.sec");
    var about = null;
    for (var j = 0; j < heads.length; j++) {
      if (heads[j].textContent.indexOf("عن الأستاذ") >= 0) about = heads[j];
    }
    if (about) about.insertAdjacentHTML("beforebegin", sectionHTML());
    else host.insertAdjacentHTML("beforeend", sectionHTML());
  }

  if (document.body.getAttribute("data-page") === "home") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootHome);
    else bootHome();
  }
})();
