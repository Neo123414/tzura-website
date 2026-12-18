(function () {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("m");
  var root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
  try {
    var saved = localStorage.getItem("tzura.theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch (e) {}

  // A visitor who arrives on an English page from outside gets their own language, or the one they last chose.
  // Links to another language's page are left alone, and so is moving around inside the site.
  try {
    var inside = document.referrer && new URL(document.referrer).host === location.host;
    if (root.lang === "en" && !inside && !/account[.]html$/.test(location.pathname)) {
      var mine = localStorage.getItem("tzura.lang") || (navigator.languages || [navigator.language])
        .map(function (l) { return l.slice(0, 2).toLowerCase().replace("iw", "he"); })
        .filter(function (l) { return ["en", "he", "ar", "de", "tr"].indexOf(l) >= 0; })[0];
      if (mine && mine !== "en" && ["en", "he", "ar", "de", "tr"].indexOf(mine) >= 0) {
        location.replace(mine + "/" + location.pathname.split("/").pop() + location.search + location.hash);
      }
    }
  } catch (e) {}
  function current() { return root.dataset.theme || (dark.matches ? "dark" : "light"); }
  // Only the recording that can be seen is downloaded. Visitors who ask for less motion start it themselves.
  var stopped = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function films() {
    [].forEach.call(document.querySelectorAll("video.clip"), function (v) {
      if (stopped || getComputedStyle(v).display === "none") return v.pause();
      if (!v.getAttribute("src")) v.src = v.getAttribute("data-src");
      var playing = v.play();
      if (playing) playing.catch(function () {});
    });
    var b = document.querySelector(".playpause");
    if (!b) return;
    b.hidden = false;
    b.classList.toggle("stopped", stopped);
    b.setAttribute("aria-label", b.getAttribute(stopped ? "data-play" : "data-pause"));
  }
  function paint() {
    document.querySelector('meta[name="theme-color"]').content = current() === "dark" ? "#101613" : "#ffffff";
    films();
  }
  document.addEventListener("DOMContentLoaded", function () {
    [].forEach.call(document.querySelectorAll(".langs a"), function (a) {
      a.addEventListener("click", function () { try { localStorage.setItem("tzura.lang", a.lang); } catch (e) {} });
    });
    var button = document.querySelector(".theme");
    button.hidden = false;
    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      function apply() {
        root.dataset.theme = next;
        try { localStorage.setItem("tzura.theme", next); } catch (e) {}
        paint();
      }
      // The new theme grows out of the button and takes over the page. No animation for visitors who ask for less motion.
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
      var r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var move = document.startViewTransition(apply);
      move.ready.then(function () {
        root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + reach + "px at " + x + "px " + y + "px)"] },
          { duration: 700, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
      }, function () {});
    });
    dark.addEventListener("change", paint);
    var stop = document.querySelector(".playpause");
    if (stop) stop.addEventListener("click", function () { stopped = !stopped; films(); });
    paint();
  });
})();
