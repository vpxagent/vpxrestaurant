/* ============================================================
   VPX RESTAURANT — interactions
   Lenis smooth scroll · GSAP reveals/parallax · WhatsApp reservation
   ============================================================ */
(function () {
  'use strict';

  const WHATSAPP = '905321112233';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav scrolled state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = () => {
    burger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = burger.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('[data-mm]').forEach((a) => a.addEventListener('click', closeMenu));
  }

  /* ---------- Lenis smooth scroll ---------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  /* ---------- Anchor links via Lenis ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- GSAP reveals + parallax ---------- */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);

    if (!prefersReduced) {
      // Hero intro
      const heroTl = gsap.timeline({ delay: 0.15 });
      heroTl.to('.hero [data-reveal]', {
        opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'power3.out'
      });
      gsap.set('.hero__img', { scale: 1.2 });
      gsap.to('.hero__img', { y: () => window.innerHeight * 0.08, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__ghost', { y: -60, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Generic reveals
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        if (el.closest('.hero')) return;
        gsap.to(el, {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%' }
        });
      });
    } else {
      gsap.set('[data-reveal]', { opacity: 1, y: 0 });
    }
  } else {
    // Fallback if GSAP missing
    document.querySelectorAll('[data-reveal]').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
  }

  /* ---------- Card 3D tilt (pointer) ---------- */
  if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const strength = 6;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Reservation -> WhatsApp ---------- */
  const form = document.getElementById('reserveForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = form.elements;
      const name = (f.name.value || '').trim();
      const date = f.date.value;
      const time = f.time.value;
      const guests = f.guests.value;
      const phone = (f.phone.value || '').trim();
      const note = (f.note.value || '').trim();

      if (!name || !date || !time || !guests) {
        form.reportValidity();
        return;
      }

      const dateTr = (() => {
        try {
          return new Date(date + 'T00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' });
        } catch (_) { return date; }
      })();

      const lines = [
        '🍔 *VPX Restaurant — Rezervasyon Talebi*',
        '',
        `👤 Ad Soyad: ${name}`,
        `📅 Tarih: ${dateTr}`,
        `🕒 Saat: ${time}`,
        `👥 Kişi: ${guests}`,
      ];
      if (phone) lines.push(`📞 Telefon: ${phone}`);
      if (note) lines.push(`📝 Not: ${note}`);
      lines.push('', 'Uygunluğu teyit edebilir misiniz? Teşekkürler.');

      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener');
    });
  }
})();
