/* ============================================
   Footer year
   ============================================ */
document.getElementById('year').textContent = new Date().getFullYear();

/* ============================================
   Nav: scroll shadow + mobile toggle
   ============================================ */
const nav = document.getElementById('nav');
const navLinks = document.getElementById('navLinks');
const navToggle = document.getElementById('navToggle');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 10);
}, { passive: true });

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  navToggle.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', open);
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

/* ============================================
   Scroll reveal (single restrained pattern)
   ============================================ */
const revealTargets = document.querySelectorAll(
  '.about__grid, .skills__grid, .projects__grid, .contact__inner'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion) {
  revealTargets.forEach(el => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => observer.observe(el));
}

/* ============================================
   Contact form (no backend — opens the user's
   email client with the message pre-filled)
   ============================================ */
const form = document.getElementById('contactForm');
const note = document.getElementById('contactNote');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  const subject = encodeURIComponent(`Portfolio contact from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:you@example.com?subject=${subject}&body=${body}`;

  note.textContent = 'Opening your email client…';
  form.reset();
});

/* ============================================
   Hero neural network canvas
   A single connected node graph that drifts and
   links nearby nodes — the one deliberate motion
   moment on the page.
   ============================================ */
(function initNetwork() {
  const canvas = document.getElementById('net');
  const ctx = canvas.getContext('2d');
  let width, height, nodes, dpr;
  let animationId;

  const NODE_COLOR = 'rgba(233, 237, 245, 0.55)';
  const LINE_COLOR = '91, 140, 255';
  const LINK_DIST = 130;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
  }

  function buildNodes() {
    const density = width < 640 ? 14000 : 9000;
    const count = Math.min(90, Math.max(24, Math.floor((width * height) / density)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.8
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * 0.35;
          ctx.strokeStyle = `rgba(${LINE_COLOR}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = NODE_COLOR;
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    animationId = requestAnimationFrame(step);
  }

  function start() {
    cancelAnimationFrame(animationId);
    step();
  }

  window.addEventListener('resize', () => {
    resize();
  }, { passive: true });

  resize();

  if (!reduceMotion) {
    start();
  } else {
    // Draw a single static frame for reduced-motion users.
    step();
    cancelAnimationFrame(animationId);
  }
})();
