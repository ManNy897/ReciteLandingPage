// Channel links (tryrecite.app/tiktok and so on): send phones to the tagged store link already on
// the page's button, and computers to the homepage. replace(), so Back does not bounce here again.
(function () {
  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  if (!ios && !android) { location.replace("./"); return; }
  document.documentElement.classList.add(ios ? "is-ios" : "is-android");
  location.replace(document.querySelector(ios ? ".store-ios" : ".store-android").href);
})();
