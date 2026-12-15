(() => {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTimeTheme() {
    const hour = new Date().getHours();
    const theme = hour >= 6 && hour < 18 ? "day" : "night";
    root.dataset.theme = theme;

    if (themeColor) {
      themeColor.content = theme === "day" ? "#dbe9df" : "#111b19";
    }
  }

  applyTimeTheme();
  window.setInterval(applyTimeTheme, 60_000);
})();
