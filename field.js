// Hero dot field: a fine grid that bends gently around the cursor.
// Without a fine pointer, or with reduced motion, the CSS dot grid stays and this does nothing.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero && hero.querySelector('.field');
  if (!canvas) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(pointer: fine)').matches) return;

  const ctx = canvas.getContext('2d');
  const GAP = 28, RADIUS = 170, PUSH = 14;
  const REST = [207, 202, 187], HOT = [178, 58, 21]; // matches CSS dot colour and --accent
  let w = 0, h = 0, dpr = 1, dots = [];
  let mx = -1e4, my = -1e4, tx = -1e4, ty = -1e4, frame = 0, visible = true;

  function layout() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // centre the grid the same way background-position: center does
    const ox = (w / 2) % GAP, oy = (h / 2) % GAP;
    dots = [];
    for (let y = oy; y < h; y += GAP) for (let x = ox; x < w; x += GAP) dots.push(x, y);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < dots.length; i += 2) {
      const x = dots[i], y = dots[i + 1];
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
      let px = x, py = y, t = 0;
      if (d < RADIUS) {
        t = 1 - d / RADIUS; t *= t;
        const k = (PUSH * t) / (d || 1);
        px += dx * k; py += dy * k;
      }
      const c = REST.map((v, j) => Math.round(v + (HOT[j] - v) * t));
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.beginPath();
      ctx.arc(px, py, 1 + t * 0.9, 0, 6.2832);
      ctx.fill();
    }
  }

  function tick() {
    // ease towards the pointer so the field lags slightly behind it
    mx += (tx - mx) * 0.14; my += (ty - my) * 0.14;
    draw();
    frame = Math.abs(tx - mx) + Math.abs(ty - my) > 0.3 ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    if (mx < -1e3) { mx = e.clientX - r.left; my = e.clientY - r.top; }
    tx = e.clientX - r.left; ty = e.clientY - r.top; kick();
  });
  hero.addEventListener('pointerleave', () => { tx = ty = -1e4; mx = my = -1e4; draw(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  new ResizeObserver(layout).observe(hero);

  hero.classList.add('live');
  layout();
})();
