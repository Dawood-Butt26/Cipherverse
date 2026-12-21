/* ==========================================================
   Cipherverse — script.js
   Shared interactivity used on every page:
     1. Mobile menu (hamburger)
     2. Navbar highlight while scrolling
     3. Fade-up animation on scroll (IntersectionObserver)
     4. Footer year
   ========================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initActiveLinks();
    initRevealOnScroll();
    initYear();
  });


  /* ---------- 1. Mobile menu ---------- */
  function initMobileMenu() {
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      links.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close after choosing a link
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    // Close with the Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    // Close when the window grows back to desktop size
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }


  /* ---------- 2. Highlight the nav link of the section on screen ---------- */
  function initActiveLinks() {
    if (!('IntersectionObserver' in window)) return;
    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('.navbar__links a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });   // the thin band in the middle of the screen

    sections.forEach(function (s) { observer.observe(s); });
  }


  /* ---------- 3. Fade-up on scroll ---------- */
  function initRevealOnScroll() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduceMotion) return;   // everything stays visible

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);   // animate only once
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) {
      el.classList.add('reveal--hidden');
      observer.observe(el);
    });
  }


  /* ---------- 4. Footer year ---------- */
  function initYear() {
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }
})();
