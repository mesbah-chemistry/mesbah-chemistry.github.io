/* قسم تانية بكالوريا: مذكرة شرح الفصول الأربعة — نسخة المعلم بالشرح والإجابات */
(function () {
  "use strict";

  var BAK = {
    name: "تانية بكالوريا",
    note: "مذكرة شرح الكيمياء للصف الثاني الثانوي (نظام البكالوريا) · أربعة فصول، شرح كامل لكل درس مع الأشكال والرسوم والتدريبات بعد كل جزء.",
    group: { label: "نسخة المعلم — بالشرح والإجابات", cls: " teacher" },
    chapters: [
      {
        ord: "الأول", title: "حالات المادة", lessons: 13, pages: "1–66", count: 171,
        file: "assets/papers/مذكرة-شرح-الفصل-الأول-حالات-المادة-تانية-بكالوريا-نسخة-المعلم.pdf",
        size: 10126147
      },
      {
        ord: "الثاني", title: "التغير والاتزان في المادة", lessons: 13, pages: "68–138", count: 202,
        file: "assets/papers/مذكرة-شرح-الفصل-الثاني-التغير-والاتزان-تانية-بكالوريا-نسخة-المعلم.pdf",
        size: 17857995
      },
      {
        ord: "الثالث", title: "المواد غير العضوية", lessons: 11, pages: "1–63", count: 166,
        file: "assets/papers/مذكرة-شرح-الفصل-الثالث-المواد-غير-العضوية-تانية-بكالوريا-نسخة-المعلم.pdf",
        size: 13341180
      },
      {
        ord: "الرابع", title: "المركبات العضوية", lessons: 15, pages: "64–142", count: 192,
        file: "assets/papers/مذكرة-شرح-الفصل-الرابع-المركبات-العضوية-تانية-بكالوريا-نسخة-المعلم.pdf",
        size: 13895915
      }
    ]
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function mb(n) { return (n / 1048576).toFixed(1) + " م.ب"; }

  function dlItem(ch) {
    return '<a class="dl-item teacher" href="' + encodeURI(ch.file) + '" download>' +
      '<span class="dl-ico">PDF</span>' +
      '<span><span class="dl-name">مذكرة شرح الفصل ' + esc(ch.ord) + ": " + esc(ch.title) + "</span>" +
      '<span class="dl-sub">' + ch.lessons + " درسًا · صفحات الكتاب " + esc(ch.pages) + " · " + ch.count + " صفحة · " + mb(ch.size) + "</span></span>" +
      '<span class="dl-go">تحميل</span></a>';
  }

  function sectionHTML() {
    var h = '<h2 class="sec" id="bak">' + esc(BAK.name) + "</h2>" +
      '<p class="sec-note">' + esc(BAK.note) + "</p>" +
      '<p class="grp' + BAK.group.cls + '">' + esc(BAK.group.label) + "</p>" +
      '<div class="dl">';
    BAK.chapters.forEach(function (ch) { h += dlItem(ch); });
    h += "</div>";
    return h;
  }

  function bootHome() {
    var grid = document.querySelector(".grades");
    if (grid) {
      grid.insertAdjacentHTML("beforeend", '<a class="grade ready" href="#bak">' +
        '<div><div class="gname">' + esc(BAK.name) + "</div>" +
        '<div class="gsub">مذكرة شرح الفصول الأربعة · نسخة المعلم بالإجابات</div></div>' +
        '<span class="go">استعرض المذكرة</span></a>');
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
