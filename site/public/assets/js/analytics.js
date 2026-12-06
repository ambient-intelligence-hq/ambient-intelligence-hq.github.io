/* ==========================================================================
   Ambient — Google Analytics events (landing, blog and docs)
   Loaded by src/components/GoogleAnalytics.astro in production builds only,
   after gtag is defined. Listens once at the document level, so it covers
   buttons added later (Starlight copy buttons, the agent-setup dialogs).

   Events (each carries cta_location: header, hero, footer, modal, a section
   id such as "run", content, or page):
     request_demo_click   any a[data-calendly]
     agent_setup_open     "Set up with your agent" buttons (landing + docs)
     install_copy         the install command was copied (button or select+copy)
     agent_prompt_copy    the agent setup prompt was copied
     code_copy            any other code block copied  (code_label)
     github_click         a link to github.com         (link_url)
     video_start          a video with controls started (video_name)
     video_complete       ... watched to 90%            (video_name)
   ========================================================================== */
(function () {
  "use strict";
  if (typeof window.gtag !== "function") return;

  function send(name, params) {
    window.gtag("event", name, params || {});
  }

  /* Where on the page an element sits. A data-cta attribute on the element or
     an ancestor wins; otherwise it is inferred from the surrounding markup. */
  function where(el) {
    var tagged = el.closest("[data-cta]");
    if (tagged) return tagged.getAttribute("data-cta");
    if (el.closest("dialog")) return "modal";
    if (el.closest("header, .header")) return "header";
    if (el.closest("footer")) return "footer";
    if (el.closest(".hero")) return "hero";
    var section = el.closest("section[id]");
    if (section) return section.id;
    if (el.closest("article, .sl-markdown-content")) return "content";
    return "page";
  }

  /* Copied code: the install command and the agent prompt get their own
     events; anything else is code_copy with a short label. */
  function sendCopy(text, el, method) {
    var params = { cta_location: where(el), method: method };
    if (/install\.sh/.test(text)) return send("install_copy", params);
    if (/agents\/setup\.md/.test(text)) return send("agent_prompt_copy", params);
    var head = el.closest(".code, .expressive-code, figure");
    var label = head && head.querySelector(".code-head .file, figcaption .title, figcaption");
    params.code_label = ((label && label.textContent) || text).trim().slice(0, 80);
    send("code_copy", params);
  }

  // Copy buttons: site.js (.copy-btn), Starlight/Expressive Code (.copy button),
  // the blog example carousel ([data-ec-copy]).
  var COPY = ".copy-btn, .expressive-code .copy button, [data-ec-copy]";
  var SETUP = "[data-agent-setup-open], ambient-agent-setup .open";

  document.addEventListener(
    "click",
    function (e) {
      var t = e.target instanceof Element ? e.target : null;
      if (!t) return;

      var copy = t.closest(COPY);
      if (copy) {
        // The carousel copies whichever drawer (prompt / output) is open.
        var io = copy.closest("[data-ec-io]");
        if (io) {
          var open = io.querySelector("[data-ec-io-panel]:not([hidden])");
          return send("code_copy", {
            cta_location: where(copy),
            method: "button",
            code_label: "example " + (open ? open.getAttribute("data-ec-io-panel") : "unknown"),
          });
        }
        var box = copy.closest(".code, .expressive-code, figure") || copy.parentElement;
        var pre = box && box.querySelector("pre");
        sendCopy(pre ? pre.textContent : "", copy, "button");
        return;
      }

      var setup = t.closest(SETUP);
      if (setup) return send("agent_setup_open", { cta_location: where(setup) });

      var a = t.closest("a[href]");
      if (!a) return;
      if (a.hasAttribute("data-calendly")) {
        return send("request_demo_click", { cta_location: where(a) });
      }
      if (/^https?:\/\/(www\.)?github\.com\//.test(a.href)) {
        send("github_click", { cta_location: where(a), link_url: a.href });
      }
    },
    true
  );

  // Selecting the install command (or the agent prompt) and pressing Copy.
  document.addEventListener("copy", function () {
    var sel = window.getSelection && window.getSelection();
    var text = sel ? String(sel) : "";
    if (!text || !sel.anchorNode) return;
    var node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
    if (node && node.closest("pre")) sendCopy(text, node, "select");
  });

  /* Video engagement, for videos with controls only: the landing page's
     muted autoplay loops are decoration, not engagement. Media events don't
     bubble, so listen in the capture phase. Once per video source per page. */
  var started = {};
  var completed = {};
  function videoName(v) {
    var src = v.currentSrc || v.src || "";
    return src.split("?")[0].split("/").pop() || "unknown";
  }
  document.addEventListener(
    "play",
    function (e) {
      var v = e.target;
      if (!(v instanceof HTMLVideoElement) || !v.controls) return;
      var name = videoName(v);
      if (started[name]) return;
      started[name] = true;
      send("video_start", { video_name: name, cta_location: where(v) });
    },
    true
  );
  document.addEventListener(
    "timeupdate",
    function (e) {
      var v = e.target;
      if (!(v instanceof HTMLVideoElement) || !v.controls || !v.duration) return;
      if (v.currentTime / v.duration < 0.9) return;
      var name = videoName(v);
      if (completed[name]) return;
      completed[name] = true;
      send("video_complete", { video_name: name, cta_location: where(v) });
    },
    true
  );
})();
