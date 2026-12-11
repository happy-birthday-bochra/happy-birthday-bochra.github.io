(function () {
  "use strict";

  var body = document.body;
  var candle = document.getElementById("candle");
  var again = document.getElementById("again");
  var canvas = document.getElementById("petals");
  var ctx = canvas.getContext("2d");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var colors = ["#ff8fab", "#ffb3c6", "#ff6f91", "#f9c6d4", "#ffcf6b"];
  var petals = [];
  var W = 0, H = 0, raf = 0, blown = false, timer = 0;

  /* ----- canvas sizing (sharp on retina, follows rotation / resize) ----- */
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  /* ----- petals ----- */
  function makePetal() {
    var size = Math.min(W, H) < 500 ? 5 : 7;
    return {
      x: Math.random() * W,
      y: -20 - Math.random() * H,
      r: size + Math.random() * size,
      speed: 0.6 + Math.random() * 1.3,
      sway: Math.random() * 6.28,
      swaySpeed: 0.01 + Math.random() * 0.02,
      angle: Math.random() * 6.28,
      color: colors[(Math.random() * colors.length) | 0]
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      p.y += p.speed;
      p.sway += p.swaySpeed;
      p.x += Math.sin(p.sway) * 0.8;
      p.angle += 0.02;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    raf = requestAnimationFrame(draw);
  }

  function startPetals() {
    if (reduceMotion) return;
    var count = Math.min(W, H) < 500 ? 45 : 70;   // lighter on phones
    petals = [];
    for (var i = 0; i < count; i++) petals.push(makePetal());
    cancelAnimationFrame(raf);
    draw();
  }

  function stopPetals() {
    cancelAnimationFrame(raf);
    petals = [];
    ctx.clearRect(0, 0, W, H);
  }

  /* ----- blow out the candle ----- */
  function blowOut() {
    if (blown) return;
    blown = true;
    candle.classList.add("out");
    candle.setAttribute("aria-label", "Candle blown out");
    timer = window.setTimeout(function () {
      body.classList.add("lit");
      startPetals();
    }, 700);
  }

  /* ----- light it again ----- */
  function relight() {
    window.clearTimeout(timer);
    body.classList.remove("lit");
    stopPetals();
    candle.classList.remove("out");
    candle.setAttribute("aria-label", "Blow out the candle");
    blown = false;
    candle.focus({ preventScroll: true });
  }

  candle.addEventListener("click", blowOut);
  again.addEventListener("click", relight);

  /* pause the animation when the tab is hidden (saves battery on phones) */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (body.classList.contains("lit") && petals.length) draw();
  });
})();
