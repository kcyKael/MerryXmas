/**
 * Canvas 2D Snowfall, Starlight & Interactive Sparkles
 * Respects prefers-reduced-motion and pauses when tab is hidden.
 */

export function createFestiveEffects(canvas) {
  if (!canvas) {
    return {
      burstAt: () => {},
      destroy: () => {}
    };
  }

  const ctx = canvas.getContext('2d');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;

  let stars = [];
  let snowflakes = [];
  let motes = [];
  let particles = [];

  const CELEBRATE_COLORS = ['#F6C453', '#FFE49E', '#D9383A', '#FFFFFF', '#7FD8BE'];
  const SPARKLE_COLORS = ['#FFE49E', '#F6C453', '#FFFFFF', '#FFCB77'];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedAmbient();
  }

  function seedAmbient() {
    const isNarrow = width < 520;
    const starCount = isNarrow ? 34 : 58;
    const snowCount = reducedMotion ? 0 : (isNarrow ? 34 : 54);
    const moteCount = reducedMotion ? 0 : (isNarrow ? 10 : 16);

    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      r: rand(0.7, 1.9),
      baseAlpha: rand(0.28, 0.78),
      phase: Math.random() * Math.PI * 2,
      speed: rand(0.7, 2.0)
    }));

    snowflakes = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: rand(1.1, 3.1),
      vx: rand(-10, 10),
      vy: rand(18, 44),
      alpha: rand(0.22, 0.72),
      sway: rand(0.6, 1.6),
      phase: Math.random() * Math.PI * 2
    }));

    motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: rand(1.4, 2.8),
      vy: rand(-12, -5),
      alpha: rand(0.18, 0.45),
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawFourPointStar(x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = size * 0.28;
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? size : inner;
      const angle = (i * Math.PI) / 4;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function burstAt(x, y, mode = 'sparkle') {
    const isCelebrate = mode === 'celebrate';
    const count = reducedMotion ? (isCelebrate ? 12 : 6) : (isCelebrate ? 30 : 14);
    const palette = isCelebrate ? CELEBRATE_COLORS : SPARKLE_COLORS;

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.22, 0.22);
      const speed = isCelebrate ? rand(110, 310) : rand(45, 145);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isCelebrate ? rand(60, 150) : rand(15, 55)),
        gravity: isCelebrate ? 290 : 75,
        drag: isCelebrate ? 0.96 : 0.94,
        size: isCelebrate ? rand(4.5, 8.5) : rand(3, 6.2),
        rotation: Math.random() * Math.PI * 2,
        vRot: rand(-4.5, 4.5),
        life: 0,
        maxLife: isCelebrate ? rand(0.9, 1.45) : rand(0.55, 0.95),
        color: palette[i % palette.length],
        shape: isCelebrate && i % 3 === 0 ? 'ribbon' : 'star'
      });
    }

    if (reducedMotion) {
      startLoop();
    }
  }

  function renderFrame(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;
    const t = now / 1000;

    ctx.clearRect(0, 0, width, height);

    // 1. Twinkling distant stars
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const twinkle = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = '#FFF7DE';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Warm floating golden parol motes
    for (let i = 0; i < motes.length; i += 1) {
      const m = motes[i];
      m.y += m.vy * dt;
      m.x += Math.sin(t * 0.8 + m.phase) * 9 * dt;
      if (m.y < -12) {
        m.y = height + 12;
        m.x = Math.random() * width;
      }
      ctx.globalAlpha = m.alpha * (0.7 + 0.3 * Math.sin(t * 1.4 + m.phase));
      ctx.fillStyle = '#F6C453';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Soft drifting snowfall
    ctx.fillStyle = '#F4F7FF';
    for (let i = 0; i < snowflakes.length; i += 1) {
      const f = snowflakes[i];
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(t * f.sway + f.phase) * 14) * dt;
      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Interactive sparkle & celebration particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;

      const fade = 1 - p.life / p.maxLife;
      const alpha = fade * fade;

      if (p.shape === 'ribbon') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
        ctx.restore();
      } else {
        drawFourPointStar(p.x, p.y, p.size, p.rotation, p.color, alpha);
      }
    }

    ctx.globalAlpha = 1;

    if (reducedMotion && particles.length === 0) {
      rafId = null;
      return;
    }

    rafId = window.requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (rafId !== null || document.hidden) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startLoop();
    }
  }

  function onMotionChange(e) {
    reducedMotion = e.matches;
    seedAmbient();
    startLoop();
  }

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibilityChange);
  motionQuery.addEventListener?.('change', onMotionChange);
  startLoop();

  return {
    burstAt,
    destroy() {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener?.('change', onMotionChange);
    }
  };
}
