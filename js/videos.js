/* فيديوهات شرح دروس الباب الخامس — تُضاف إلى صفحة الباب عند فتحه */
(function () {
  "use strict";

  var VIDEOS = {
    ch5: [
      {
        lesson: "الدرس الأول",
        title: "مقدمة الكيمياء العضوية: الصيغ والتشكل والتصنيف",
        file: "assets/videos/ch5-l1-intro-organic.mp4",
        seconds: 550,
        size: 6150979
      },
      {
        lesson: "الدرس الثاني",
        title: "الألكانات: التسمية والتحضير والخواص",
        file: "assets/videos/ch5-l2-alkanes.mp4?v=2",
        seconds: 420,
        size: 12337662
      },
      {
        lesson: "الدرس الثالث",
        title: "الألكينات: التسمية والتحضير والخواص",
        file: "assets/videos/ch5-l3-alkenes.mp4?v=2",
        seconds: 391,
        size: 10282042
      },
      {
        lesson: "الدرس الرابع",
        title: "الألكاينات: التسمية والتحضير والخواص",
        file: "assets/videos/ch5-l4-alkynes.mp4?v=2",
        seconds: 439,
        size: 11457903
      }
    ]
  };

  var CSS = ".vids{display:grid;gap:12px;margin:0 0 12px}" +
    ".vid{background:#fff;border:1px solid #dde8ea;border-radius:16px;padding:14px 16px;box-shadow:0 1px 2px rgba(15,85,102,.06),0 6px 18px rgba(15,85,102,.06)}" +
    ".vid-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}" +
    ".vid-title{font-weight:700;font-size:16px;color:#1d3a41;line-height:1.7}" +
    ".vid-tag{font-size:13px;padding:3px 10px;border-radius:999px;background:#eaf3f5;color:#0f5566;border:1px solid #d8e9ec;font-weight:700;white-space:nowrap}" +
    ".vid-player{width:100%;height:auto;display:block;border-radius:12px;background:#000}" +
    ".vid-meta{font-size:13px;color:#5d7883;margin-top:8px}";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function kb(n) { return Math.round(n / 1024) + " ك.ب"; }

  function mins(sec) {
    var m = Math.round((sec || 0) / 60);
    return m ? m + " دقيقة" : "";
  }

  function style() {
    if (document.getElementById("vids-css")) return;
    var st = document.createElement("style");
    st.id = "vids-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function build(chId) {
    var list = VIDEOS[chId];
    if (!list || !list.length) return null;
    var sec = document.createElement("section");
    sec.className = "vids-sec";
    var html = '<h2 class="sec">فيديوهات شرح الدروس</h2>' +
      '<p class="sec-note">شرح كل درس بالفيديو، ويشتغل من الصفحة مباشرة.</p>' +
      '<div class="vids">';
    list.forEach(function (v) {
      var meta = [mins(v.seconds), v.size ? kb(v.size) : ""].filter(Boolean).join(" · ");
      html += '<div class="vid">' +
        '<div class="vid-head">' +
        '<span class="vid-title">' + esc(v.lesson) + (v.title ? " — " + esc(v.title) : "") + "</span>" +
        '<span class="vid-tag">فيديو شرح</span>' +
        "</div>" +
        '<video class="vid-player" controls preload="metadata" playsinline src="' + esc(v.file) + '"></video>' +
        (meta ? '<div class="vid-meta">' + esc(meta) + "</div>" : "") +
        "</div>";
    });
    html += "</div>";
    sec.innerHTML = html;
    return sec;
  }

  function mount() {
    if (document.body.getAttribute("data-page") !== "chapter") return;
    var page = document.getElementById("page");
    if (!page) return;
    var old = page.querySelector(".vids-sec");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var hash = (location.hash || "").replace(/^#\/?/, "");
    var id = hash.split("/")[0] || "ch1-general";
    var m = id.match(/^(ch[0-9]+)(?:-(general|azhar))?$/);
    if (!m) return;
    if ((m[2] || "general") !== "general") return;

    var sec = build(m[1]);
    if (!sec) return;
    style();

    var dl = page.querySelector(".dl");
    if (dl && dl.parentNode) {
      dl.parentNode.insertBefore(sec, dl.nextSibling);
    } else {
      page.appendChild(sec);
    }
  }

  function later() { window.setTimeout(mount, 0); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", later);
  } else {
    later();
  }
  window.addEventListener("hashchange", later);
})();
