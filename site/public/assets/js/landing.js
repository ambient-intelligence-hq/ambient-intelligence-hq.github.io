/* Ambient landing — demo sandbox: tabs, typed prompt, lazy video playback. */
(function () {
  "use strict";

  var box = document.querySelector("[data-sandbox]");
  if (!box) return;

  var tabs = box.querySelectorAll("[data-tab]");
  var typed = box.querySelector("[data-type]");
  var replayLink = box.querySelector("[data-replay]");

  // Studio tab cycles through these; the other tabs type their own prompt once.
  var PROMPTS = [
    "score this robot run and explain the failures",
    "turn these demo videos into a computer-use training dataset",
    "annotate the defects in the footage and provide a report",
    "find every safety violation and return structured JSON",
    "show me where assembly went wrong",
    "convert the walkthrough video into product documentation",
    "find where I left my keys",
  ];

  var timer = null;
  function stopTyping() { if (timer) clearTimeout(timer); timer = null; }

  function typeOnce(text) {
    stopTyping();
    var i = 0;
    typed.textContent = "";
    (function tick() {
      i++;
      typed.textContent = text.slice(0, i);
      if (i < text.length) timer = setTimeout(tick, 22 + Math.random() * 26);
    })();
  }

  function typeCycle() {
    stopTyping();
    var p = 0, i = 0, deleting = false;
    typed.textContent = "";
    (function tick() {
      var text = PROMPTS[p];
      if (!deleting) {
        i++;
        typed.textContent = text.slice(0, i);
        if (i === text.length) { deleting = true; timer = setTimeout(tick, 1900); return; }
        timer = setTimeout(tick, 40 + Math.random() * 40);
        return;
      }
      i--;
      typed.textContent = text.slice(0, i);
      if (i === 0) { deleting = false; p = (p + 1) % PROMPTS.length; timer = setTimeout(tick, 350); return; }
      timer = setTimeout(tick, 16);
    })();
  }

  // Videos load only when their panel is shown, and only while on screen.
  var onScreen = false;
  function syncVideos() {
    box.querySelectorAll("[role=tabpanel]").forEach(function (panel) {
      var show = !panel.hidden && onScreen;
      panel.querySelectorAll("video").forEach(function (vid) {
        if (show) {
          if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
          var p = vid.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!vid.paused) {
          vid.pause();
        }
      });
    });
  }

  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (replayLink) replayLink.href = tab.dataset.href;
    if (tab.dataset.prompt) typeOnce(tab.dataset.prompt); else typeCycle();
    syncVideos();
  }

  tabs.forEach(function (t, idx) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var next = tabs[(idx + d + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      syncVideos();
    }, { threshold: 0.15 }).observe(box);
  } else {
    onScreen = true;
  }

  select(tabs[0]);
})();
