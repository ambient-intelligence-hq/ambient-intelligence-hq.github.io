/* ==========================================================================
   Ambient — "Request a demo" buttons (site header and docs header)
   Any <a data-calendly href="…calendly…"> opens Calendly as a popup.
   ========================================================================== */
(function () {
  /* Calendly's script and stylesheet load on first use only, so pages don't
     pull Calendly in for every visitor. If the script fails to load, the
     click goes to the booking page instead. Loaded with `defer`. */
  var CAL = "https://assets.calendly.com/assets/external/widget";
  var calLoading = null;
  function loadCalendly() {
    if (window.Calendly) return Promise.resolve();
    if (calLoading) return calLoading;
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = CAL + ".css";
    document.head.appendChild(css);
    calLoading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = CAL + ".js";
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { calLoading = null; reject(); };
      document.head.appendChild(s);
    });
    return calLoading;
  }
  document.querySelectorAll("a[data-calendly]").forEach(function (a) {
    // Warm the script when the pointer or focus reaches the button.
    a.addEventListener("pointerenter", function () { loadCalendly().catch(function () {}); }, { once: true });
    a.addEventListener("focus", function () { loadCalendly().catch(function () {}); }, { once: true });
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" work
      e.preventDefault();
      if (window.gtag) window.gtag("event", "request_demo_click");
      // Calendly's default blue on purpose: tinted in the site's orange, open
      // days and time slots read as red, i.e. unavailable.
      var url = a.href;
      loadCalendly().then(
        function () { window.Calendly.initPopupWidget({ url: url }); },
        function () { window.location.href = a.href; } // async, so a new tab would be popup-blocked
      );
    });
  });
})();
