/* Live background for the save-the-date: a marigold toran (garland) across the top with swaying strands
   and bells, twinkling warm lights, and marigold and rose petals drifting down.
   One canvas behind the page. It pauses when the tab is hidden, and draws one still frame when the guest
   prefers reduced motion (or the canvas has data-still, used for the WhatsApp preview image).
   Colours come from the page's CSS tokens (--color-marigold, --color-rose, ...), so the canvas always matches the page. */
(function () {
  var c = document.getElementById("scene");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var mqStill = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  var still = c.hasAttribute("data-still") || !!(mqStill && mqStill.matches);
  // petals wait until the page says "scene:bloom" (the boarding pass details are revealed); a still frame shows them at once
  var bloom = c.hasAttribute("data-still") || c.hasAttribute("data-bloom");
  var D = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, TORAN_H = 44, col = {}, spr = {}, toran = null, anchors = [], strands = [], mids = [], petals = [], lights = [];
  var t = 0, last = 0, raf = 0, rnd = Math.random;

  function token(n) { return getComputedStyle(document.documentElement).getPropertyValue("--color-" + n).trim(); }
  // flower order along the swags and down the strands: "a" is the first flower kind, "b" the second
  var pat = { swag: "ba", strand: "ba" };
  function order(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--toran-" + name).replace(/[^ab]/g, "");
    return v || fallback;
  }
  function pick(p, k) { return p.charAt(k % p.length) === "a" ? spr.f1 : spr.f2; }
  function sprite(size, draw) {
    var s = document.createElement("canvas");
    s.width = s.height = Math.ceil(size * D);
    var g = s.getContext("2d"); g.scale(D, D); draw(g, size); return s;
  }
  // the same colour at zero alpha, so a glow fades out warm instead of through grey
  function clear(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return "transparent"; var n = parseInt(m[1], 16); return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + ",0)"; }
  function circle(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }

  // a marigold pompom: a ring of round petals, a fuller middle, a darker heart
  function flower(g, s, a, b) {
    var r = s / 2, i, ang;
    for (i = 0; i < 11; i++) { ang = i / 11 * Math.PI * 2; circle(g, r + Math.cos(ang) * r * 0.55, r + Math.sin(ang) * r * 0.55, r * 0.42, b); }
    circle(g, r, r, r * 0.62, a);
    for (i = 0; i < 7; i++) { ang = i / 7 * Math.PI * 2 + 0.3; circle(g, r + Math.cos(ang) * r * 0.3, r + Math.sin(ang) * r * 0.3, r * 0.2, b); }
    circle(g, r, r, r * 0.16, b);
  }
  function petal(g, s, fill, round) {
    g.translate(s / 2, s / 2); g.beginPath();
    g.ellipse(0, 0, s * 0.2 * (1 + round), s * 0.44, 0, 0, Math.PI * 2);
    g.fillStyle = fill; g.fill();
  }
  function bell(g, s) {
    var k = s / 12; g.scale(k, k);
    g.fillStyle = col.gold; g.strokeStyle = col.gold; g.lineWidth = 1;
    g.beginPath(); g.moveTo(6, 0); g.lineTo(6, 3); g.stroke();
    g.beginPath(); g.moveTo(2, 10); g.bezierCurveTo(2, 5, 3.5, 3, 6, 3); g.bezierCurveTo(8.5, 3, 10, 5, 10, 10); g.closePath(); g.fill();
    g.fillRect(1, 9.6, 10, 1.4);
    circle(g, 6, 11.8, 1.2, col.gold);
  }
  function leaf(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5, 9, 0, 19); g.quadraticCurveTo(-5, 9, 0, 0);
    g.fillStyle = col.leaf; g.fill(); g.restore();
  }

  function makeSprites() {
    ["marigold", "marigold-2", "rose", "leaf", "gold", "glow", "jasmine", "jasmine-2", "toran-a", "toran-a2", "toran-b", "toran-b2"].forEach(function (k) { col[k] = token(k); });
    // the toran's two flower kinds (marigold by default); each falls back to marigold if its token is missing
    spr.f1 = sprite(14, function (g, s) { flower(g, s, col["toran-a"] || col.marigold, col["toran-a2"] || col["marigold-2"]); });
    spr.f2 = sprite(14, function (g, s) { flower(g, s, col["toran-b"] || col["marigold-2"], col["toran-b2"] || col.marigold); });
    spr.pM = sprite(10, function (g, s) { petal(g, s, col.marigold, 0.45); });
    spr.pO = sprite(10, function (g, s) { petal(g, s, col["marigold-2"], 0.45); });
    spr.pR = sprite(13, function (g, s) { petal(g, s, col.rose, 0.7); });
    spr.light = sprite(28, function (g, s) {
      var r = s / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, col.glow); gr.addColorStop(0.22, col.glow); gr.addColorStop(1, clear(col.glow));
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
    });
    spr.bell = sprite(12, bell);
    pat.swag = order("swag", "ba"); pat.strand = order("strand", "ba");
    // a jasmine (mogra) flower: five white petals and a warm heart
    spr.jas = sprite(9, function (g, s) {
      g.translate(s / 2, s / 2);
      for (var i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -s * 0.24, s * 0.16, s * 0.27, 0, 0, Math.PI * 2);
        g.fillStyle = col.jasmine; g.fill(); g.lineWidth = 0.5; g.strokeStyle = col["jasmine-2"]; g.stroke(); g.restore(); }
      circle(g, 0, 0, s * 0.12, col.glow);
    });
    spr.bud = sprite(8, function (g, s) { circle(g, s / 2, s / 2, s * 0.36, col.rose); });
  }

  function newPetal(top) {
    var k = rnd();
    return { x0: rnd() * W, y: top ? -20 - rnd() * 40 : rnd() * H, vy: 16 + rnd() * 18, amp: 10 + rnd() * 26,
      ph: rnd() * 6.3, rot: rnd() * 6.3, spin: (rnd() - 0.5) * 1.6, fs: 1 + rnd() * 1.8,
      s: k < 0.35 ? spr.pR : k < 0.7 ? spr.pM : spr.pO, size: k < 0.35 ? 13 : 10, born: -9 };
  }

  // no hanging strand behind elements marked data-scene-avoid (the music button)
  function placeStrands() {
    var avoid = [].slice.call(document.querySelectorAll("[data-scene-avoid]")).filter(function (el) { return !el.hidden; })
      .map(function (el) { return el.getBoundingClientRect(); });
    strands = anchors.filter(function (x, j) {
      return j > 0 && j < anchors.length - 1 && !avoid.some(function (r) { return x > r.left - 10 && x < r.right + 10; });
    });
  }

  function build() {
    // 100px extra height covers a phone's address bar sliding away, so no rebuild is needed for that
    W = window.innerWidth; H = window.innerHeight + 100;
    c.width = Math.round(W * D); c.height = Math.round(H * D);
    c.style.width = W + "px"; c.style.height = H + "px";

    // the swags: marigolds along a curve between anchors, mango leaves at each anchor
    var n = Math.max(2, Math.round(W / 115)), gap = W / n, i, k;
    anchors = []; for (i = 0; i <= n; i++) anchors.push(i * gap);
    toran = document.createElement("canvas");
    toran.width = Math.round(W * D); toran.height = Math.round(TORAN_H * D);
    var g = toran.getContext("2d"); g.scale(D, D);
    for (i = 0; i <= n; i++) { leaf(g, anchors[i] - 6, 1, 0.55); leaf(g, anchors[i] + 6, 1, -0.55); leaf(g, anchors[i], 2, 0); }
    for (i = 0; i < n; i++) {
      var a = anchors[i], b = anchors[i + 1], m = (a + b) / 2, sag = 18, steps = Math.max(8, Math.round(gap / 8.5));
      for (k = 0; k <= steps; k++) {
        var u = k / steps, x = (1 - u) * (1 - u) * a + 2 * (1 - u) * u * m + u * u * b;
        var y = (1 - u) * (1 - u) * 5 + 2 * (1 - u) * u * (5 + 2 * sag) + u * u * 5;
        g.drawImage(pick(pat.swag, k), x - 7, y - 7, 14, 14);
      }
    }

    // jasmine strings hang from the lowest point of every swag
    mids = []; for (i = 0; i < n; i++) mids.push((anchors[i] + anchors[i + 1]) / 2);

    placeStrands();

    var np = W < 600 ? 36 : 56, nl = W < 600 ? 12 : 20;
    petals = []; for (i = 0; i < np; i++) petals.push(newPetal(false));
    lights = []; for (i = 0; i < nl; i++) lights.push({ x: rnd() * W, y: TORAN_H + rnd() * (H - TORAN_H), r: 14 + rnd() * 18, ph: rnd() * 6.3, sp: 0.5 + rnd() * 1.1 });
  }

  function draw(dt) {
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var i, k, p, sx;

    for (i = 0; i < lights.length; i++) {
      p = lights[i];
      ctx.globalAlpha = 0.12 + 0.32 * (0.5 + 0.5 * Math.sin(t * p.sp + p.ph));
      ctx.drawImage(spr.light, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }

    ctx.globalAlpha = 0.9;
    for (i = 0; bloom && i < petals.length; i++) {
      p = petals[i];
      p.y += p.vy * dt; p.rot += p.spin * dt;
      if (p.y > H + 20) { petals[i] = p = newPetal(true); }
      sx = 0.3 + 0.7 * Math.abs(Math.cos(t * p.fs + p.ph));
      ctx.globalAlpha = 0.9 * Math.min(1, (t - p.born) / 0.9);
      ctx.save();
      ctx.translate(p.x0 + p.amp * Math.sin(t * 0.7 + p.ph), p.y); ctx.rotate(p.rot); ctx.scale(sx, 1);
      ctx.drawImage(p.s, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    // hanging strands: five marigolds and a bell, swinging gently from the inner anchors
    for (i = 0; i < strands.length; i++) {
      ctx.save();
      ctx.translate(strands[i], 4);
      ctx.rotate(0.06 * Math.sin(t * 1.1 + i * 1.7));
      for (k = 0; k < 5; k++) ctx.drawImage(pick(pat.strand, k), -6, 10 + k * 10, 12, 12);
      ctx.drawImage(spr.bell, -5, 62, 10, 10);
      ctx.restore();
    }
    // jasmine strings with a rose bud at the end, swinging a little slower than the marigolds
    for (i = 0; i < mids.length; i++) {
      ctx.save();
      ctx.translate(mids[i], 22);
      ctx.rotate(0.07 * Math.sin(t * 0.9 + i * 2.3));
      for (k = 0; k < 4; k++) ctx.drawImage(spr.jas, -4.5, 3 + k * 7, 9, 9);
      ctx.drawImage(spr.bud, -4, 31, 8, 8);
      ctx.restore();
    }
    ctx.drawImage(toran, 0, 0, W, TORAN_H);
  }

  function frame(now) {
    raf = 0;
    if (document.hidden) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; t += dt; draw(dt);
    if (!still) raf = requestAnimationFrame(frame);
  }
  function start() {
    if (still) { t = 1.3; draw(0); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function onChange(mq, fn) { if (!mq) return; if (mq.addEventListener) mq.addEventListener("change", fn); else if (mq.addListener) mq.addListener(fn); }

  var timer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (window.innerWidth !== W || window.innerHeight + 100 > H) { build(); if (still) draw(0); }
    }, 150);
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
  // the page tells us when something to keep clear of appears (the music button shows once its file is found)
  document.addEventListener("scene:layout", function () { placeStrands(); if (still) draw(0); });
  document.addEventListener("scene:bloom", function () {
    if (bloom) return;
    bloom = true;
    // start them above the top edge, staggered, so they drift in rather than appear
    // a shower across the upper part of the screen, each petal fading in so none pops into view
    if (!still) for (var i = 0; i < petals.length; i++) { petals[i] = newPetal(true); petals[i].y = -20 + rnd() * H * 0.7; petals[i].born = t + rnd() * 1.2; }
    else draw(0);
  });
  onChange(mqStill, function (e) { still = c.hasAttribute("data-still") || e.matches; start(); });

  makeSprites(); build(); start();
})();
