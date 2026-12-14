(function () {
  var root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
  try {
    var saved = localStorage.getItem("tzura.theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch (e) {}
  function current() { return root.dataset.theme || (dark.matches ? "dark" : "light"); }
  function paint() {
    document.querySelector('meta[name="theme-color"]').content = current() === "dark" ? "#101613" : "#ffffff";
  }
  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme");
    button.hidden = false;
    button.addEventListener("click", function () {
      root.dataset.theme = current() === "dark" ? "light" : "dark";
      try { localStorage.setItem("tzura.theme", root.dataset.theme); } catch (e) {}
      paint();
    });
    dark.addEventListener("change", paint);
    paint();
  });
})();
