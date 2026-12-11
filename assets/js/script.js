(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- header scroll state + progress bar ---------- */
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('progress');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (y / docHeight) * 100 : 0;
    progress.style.width = pct + '%';
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    mobileNav.classList.toggle('is-open', !open);
    document.body.style.overflow = open ? '' : 'hidden';
  });

  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- magnetic buttons ---------- */
  if (isFinePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      let bounds;
      btn.addEventListener('pointerenter', () => { bounds = btn.getBoundingClientRect(); });
      btn.addEventListener('pointermove', (e) => {
        if (!bounds) bounds = btn.getBoundingClientRect();
        const relX = e.clientX - bounds.left - bounds.width / 2;
        const relY = e.clientY - bounds.top - bounds.height / 2;
        btn.style.transform = `translate(${relX * 0.25}px, ${relY * 0.35}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- contact form -> mailto ---------- */
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      status.textContent = 'Please fill in every field before sending.';
      return;
    }
    if (!emailPattern.test(email)) {
      status.textContent = 'That email address doesn’t look right — please check it.';
      return;
    }

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:talalshahzad00@gmail.com?subject=${subject}&body=${body}`;
    status.textContent = 'Opening your email app with this message ready to send...';
  });

  /* ---------- interactive background: particle field ---------- */
  const canvas = document.getElementById('field');
  const ctx = canvas.getContext('2d', { alpha: false });
  let width, height, dpr;
  let particles = [];
  const pointer = { x: null, y: null, active: false };

  const INK = '#0e0d0c';
  const DOT = 'rgba(245,239,228,0.55)';
  const LINE = 'rgba(245,239,228,0.10)';
  const ACCENT = '255,90,54';

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticles() {
    const area = width * height;
    const base = Math.round(area / 16000);
    const count = Math.max(28, Math.min(base, window.innerWidth < 700 ? 55 : 130));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.4 + 0.8
    }));
  }

  function step() {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, width, height);

    const linkDist = Math.min(150, width / 7);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        const radius = 170;
        if (dist < radius && dist > 0.01) {
          const force = (1 - dist / radius) * 0.6;
          p.vx += (dx / dist) * force * 0.06;
          p.vy += (dy / dist) * force * 0.06;
        }
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      p.x = Math.max(0, Math.min(width, p.x));
      p.y = Math.max(0, Math.min(height, p.y));
    }

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          ctx.globalAlpha = 1 - dist / linkDist;
          ctx.strokeStyle = LINE;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let fill = DOT;
      if (pointer.active) {
        const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (dist < 170) {
          const t = 1 - dist / 170;
          fill = `rgba(${ACCENT},${0.35 + t * 0.5})`;
        }
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let rafId;
  function loop() {
    step();
    rafId = requestAnimationFrame(loop);
  }

  function handlePointer(x, y) {
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
  }

  window.addEventListener('pointermove', (e) => handlePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; });
  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { sizeCanvas(); makeParticles(); }, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!reduceMotion) {
      loop();
    }
  });

  sizeCanvas();
  makeParticles();
  if (reduceMotion) {
    step();
  } else {
    loop();
  }

  /* ---------- project visual sketches (abstract, generative) ---------- */
  function setupProjectCanvas(wrapper) {
    const c = wrapper.querySelector('canvas');
    const pctx = c.getContext('2d');
    const kind = wrapper.dataset.visual;
    let w, h, raf, t = 0;

    function size() {
      const rect = wrapper.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      c.width = w * ratio; c.height = h * ratio;
      pctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function fitness(time) {
      pctx.clearRect(0, 0, w, h);
      pctx.strokeStyle = 'rgba(255,90,54,0.8)';
      pctx.lineWidth = 2;
      pctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = h / 2 + Math.sin(x * 0.03 + time * 0.03) * (h * 0.18) * Math.sin(x * 0.005 + time * 0.01);
        x === 0 ? pctx.moveTo(x, y) : pctx.lineTo(x, y);
      }
      pctx.stroke();
      pctx.fillStyle = 'rgba(245,239,228,0.5)';
      for (let i = 0; i < 6; i++) {
        const px = (w / 6) * i + (time * 0.4) % (w / 6);
        pctx.beginPath();
        pctx.arc(px, h / 2, 2, 0, Math.PI * 2);
        pctx.fill();
      }
    }

    function fraud(time) {
      pctx.clearRect(0, 0, w, h);
      const seed = 42;
      const pts = [];
      for (let i = 0; i < 46; i++) {
        const rx = (Math.sin(i * 12.9898 + seed) * 43758.5453) % 1;
        const ry = (Math.sin(i * 78.233 + seed) * 12543.123) % 1;
        const x = Math.abs(rx) * w;
        const y = Math.abs(ry) * h;
        const cluster = x / w + Math.sin(i) * 0.15 > 0.5 ? 1 : 0;
        pts.push({ x, y, cluster });
      }
      pctx.strokeStyle = 'rgba(255,90,54,0.6)';
      pctx.lineWidth = 1.5;
      pctx.beginPath();
      const wobble = Math.sin(time * 0.02) * 10;
      pctx.moveTo(w * 0.5 + wobble, 0);
      pctx.lineTo(w * 0.5 - wobble, h);
      pctx.stroke();
      pts.forEach(p => {
        pctx.fillStyle = p.cluster ? 'rgba(255,90,54,0.85)' : 'rgba(245,239,228,0.6)';
        pctx.beginPath();
        pctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        pctx.fill();
      });
    }

    function face(time) {
      pctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const rad = Math.min(w, h) * 0.32;
      pctx.strokeStyle = 'rgba(245,239,228,0.5)';
      pctx.lineWidth = 1.3;
      pctx.beginPath();
      pctx.ellipse(cx, cy, rad * 0.78, rad, 0, 0, Math.PI * 2);
      pctx.stroke();

      const pulse = 1 + Math.sin(time * 0.04) * 0.06;
      pctx.fillStyle = 'rgba(255,90,54,0.9)';
      [[-0.32, -0.12], [0.32, -0.12], [0, 0.3], [-0.2, 0.42], [0.2, 0.42]].forEach(([ox, oy]) => {
        pctx.beginPath();
        pctx.arc(cx + ox * rad * 1.6 * pulse, cy + oy * rad * 1.6, 2.4, 0, Math.PI * 2);
        pctx.fill();
      });
      pctx.strokeStyle = 'rgba(255,90,54,0.35)';
      pctx.beginPath();
      pctx.rect(cx - rad * 0.95 * pulse, cy - rad * 1.1, rad * 1.9 * pulse, rad * 2.2);
      pctx.stroke();
    }

    const renderers = { fitness, fraud, face };
    const render = renderers[kind] || fitness;

    function frame() {
      t += 1;
      render(t);
      raf = requestAnimationFrame(frame);
    }

    size();
    if (reduceMotion) {
      render(0);
    } else {
      frame();
    }

    let ro;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => { size(); });
      ro.observe(wrapper);
    }
  }

  document.querySelectorAll('.project-visual').forEach(setupProjectCanvas);

})();
