// Top bar border once the page scrolls
(function () {
  var bar = document.getElementById("bar");
  if (!bar) return;
  var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

// Hero: sound on/off. Browsers only autoplay muted video, so the visitor opts in.
(function () {
  var video = document.getElementById("heroVideo");
  var btn = document.getElementById("soundBtn");
  if (!video || !btn) return;
  btn.addEventListener("click", function () {
    var turningOn = video.muted;
    if (turningOn) video.currentTime = 0;
    video.muted = !turningOn;
    video.play();
    btn.textContent = turningOn ? "Mute" : "Play with sound";
    btn.setAttribute("aria-pressed", String(turningOn));
  });
})();

// "See what you matched" demo: a voice line crosses the notes; each turns green or red as it passes.
(function () {
  var svg = document.getElementById("demoSvg");
  var scoreEl = document.getElementById("demoScore");
  var replay = document.getElementById("demoReplay");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var ROWS = 6, ROW_H = 42, TOP = 24, LEFT = 20, RIGHT = 580;
  var rowY = function (r) { return TOP + r * ROW_H; };

  // [start, width, row, matched]: row 0 is the highest pitch
  var notes = [
    [30, 56, 4, true], [92, 50, 3, true], [148, 70, 2, true], [224, 46, 3, true],
    [276, 60, 1, false], [342, 52, 2, true], [400, 78, 3, true], [484, 44, 4, false], [534, 40, 3, true]
  ];

  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // background grid of empty slots, as in the app
  for (var r = 0; r < ROWS; r++) {
    svg.appendChild(el("rect", { x: LEFT, y: rowY(r) + 4, width: RIGHT - LEFT, height: ROW_H - 8, rx: 17, fill: "rgba(243,231,194,0.04)" }));
  }

  var bars = notes.map(function (n) {
    var g = el("rect", { x: n[0], y: rowY(n[2]) + 6, width: n[1], height: ROW_H - 12, rx: 15, fill: "#f3e7c2" });
    g.style.transition = "fill 0.25s";
    svg.appendChild(g);
    return g;
  });

  // The voice line: through the centre of matched notes, off-row on missed ones.
  var pts = [];
  notes.forEach(function (n) {
    var y = rowY(n[2]) + ROW_H / 2;
    if (!n[3]) y += ROW_H * 1.05; // sang too low
    pts.push([n[0] + 4, y], [n[0] + n[1] - 4, y]);
  });
  var d = "M" + pts[0][0] + " " + pts[0][1];
  for (var i = 1; i < pts.length; i++) {
    var p = pts[i - 1], q = pts[i], mx = (p[0] + q[0]) / 2;
    d += " C" + mx + " " + p[1] + " " + mx + " " + q[1] + " " + q[0] + " " + q[1];
  }
  var glow = el("path", { d: d, fill: "none", stroke: "rgba(251,232,154,0.25)", "stroke-width": 10, "stroke-linecap": "round" });
  var line = el("path", { d: d, fill: "none", stroke: "#fff6cf", "stroke-width": 3.5, "stroke-linecap": "round" });
  var ball = el("circle", { r: 7, fill: "#fff6cf" });
  svg.appendChild(glow); svg.appendChild(line); svg.appendChild(ball);

  var len = line.getTotalLength();
  // x position of the line's tip at each length, to know when it passes a note's end
  var SAMPLES = 400, xs = [];
  for (var s = 0; s <= SAMPLES; s++) xs.push(line.getPointAtLength(len * s / SAMPLES));

  var DURATION = 5200, raf = null, start = 0;

  function paint(frac) {
    var off = len * (1 - frac);
    [line, glow].forEach(function (p) { p.style.strokeDasharray = len; p.style.strokeDashoffset = off; });
    var tip = xs[Math.round(frac * SAMPLES)];
    ball.setAttribute("cx", tip.x); ball.setAttribute("cy", tip.y);
    var done = 0, hit = 0;
    notes.forEach(function (n, i) {
      var passed = tip.x >= n[0] + n[1] - 6;
      bars[i].setAttribute("fill", passed ? (n[3] ? "#2e8b6e" : "#c8553d") : "#f3e7c2");
      if (passed) { done++; if (n[3]) hit++; }
    });
    scoreEl.textContent = Math.round(100 * hit / notes.length) + "%";
  }

  function run() {
    cancelAnimationFrame(raf);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(1); return; }
    start = performance.now();
    var tick = function (now) {
      var f = Math.min(1, (now - start) / DURATION);
      paint(f);
      if (f < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  paint(0);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { run(); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(svg);
  } else run();
  if (replay) replay.addEventListener("click", run);
})();
