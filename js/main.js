/**
 * ===================================================
 * MAIN.JS - Interaksi UI & Navigasi Portofolio
 * Tech: Vanilla JavaScript murni (ES6+)
 * ===================================================
 */

// ===================================================
// LENIS SMOOTH SCROLL (Smooth Scroll Halus & Responsif)
// ===================================================
(function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    lerp: 0.12,             // Nilai interpolasi halus & responsif
    wheelMultiplier: 1.0,   // Kecepatan gulir mouse natural 1:1
    touchMultiplier: 1.0,
    smoothWheel: true,      // Aktifkan smooth scroll saat menggunakan mouse wheel / touchpad
    smoothTouch: false,     // Layar sentuh tetap native agar tetap ringan di HP
  });

  window.__lenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
})();

document.addEventListener('DOMContentLoaded', () => {
  // 0. Toggle Dark / Light Mode dengan Persistensi localStorage
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const rootEl = document.documentElement;

  const applyThemeUI = (theme) => {
    const isLight = theme === 'light';
    if (isLight) {
      rootEl.setAttribute('data-theme', 'light');
    } else {
      rootEl.removeAttribute('data-theme');
    }
    if (themeToggleIcon) {
      themeToggleIcon.className = isLight ? 'ri-moon-line' : 'ri-sun-line';
    }
    if (themeToggle) {
      const label = isLight ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  };

  // Sinkronkan ikon dengan tema aktif saat halaman dimuat
  const initialTheme = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyThemeUI(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyThemeUI(nextTheme);
      try {
        localStorage.setItem('portfolio_theme', nextTheme);
      } catch (e) {}
    });
  }

  // 1. Inisialisasi Hamburger Menu Mobile
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navToggleIcon = document.getElementById('navToggleIcon');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('show-menu');
      // Ganti ikon menu hamburger menjadi 'X' (close)
      if (isOpen) {
        navToggleIcon.classList.remove('ri-menu-3-line');
        navToggleIcon.classList.add('ri-close-line');
      } else {
        navToggleIcon.classList.remove('ri-close-line');
        navToggleIcon.classList.add('ri-menu-3-line');
      }
    });

    // Tutup menu hamburger jika tombol navigasi diklik
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
        if (navToggleIcon) {
          navToggleIcon.classList.remove('ri-close-line');
          navToggleIcon.classList.add('ri-menu-3-line');
        }
      });
    });
  }

  // ===================================================
  // 2. SMOOTH SCROLLING SINEMATIK UNTUK SEMUA SHORTCUT & LINK (#)
  // Menangani seluruh tombol pintasan di halaman:
  // - Tombol Hero ("Lihat Proyek", "Hubungi Saya", "Main Game 10x10")
  // - Tombol About, Skills, Projects, Logo Navbar, dan Menu Navigasi
  // ===================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length <= 1) return;

      let target = null;
      try {
        target = document.querySelector(href);
      } catch (err) {
        return;
      }

      if (target) {
        e.preventDefault();

        // Pastikan menu hamburger mobile tertutup jika sedang terbuka
        if (navMenu && navMenu.classList.contains('show-menu')) {
          navMenu.classList.remove('show-menu');
          if (navToggleIcon) {
            navToggleIcon.classList.remove('ri-close-line');
            navToggleIcon.classList.add('ri-menu-3-line');
          }
        }

        // Update URL hash secara rapi tanpa memicu loncatan instan browser
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, href);
        }

        // Luncurkan animasi scrolling otomatis yang halus & responsif
        if (window.__lenis) {
          window.__lenis.scrollTo(target, {
            offset: -70,     // Offset tinggi navbar agar judul tidak tertutup
            duration: 1.15,  // Durasi gliding halus
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // ===================================================
  // 3. SCROLL SPY BEBAS LAG: MENGGUNAKAN INTERSECTION OBSERVER
  // Menggantikan window scroll listener agar tidak memicu layout reflow
  // ===================================================
  const sections = document.querySelectorAll('section[id]');
  const navLinksList = document.querySelectorAll('.nav-menu a[href^="#"]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinksList.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, {
      rootMargin: '-20% 0px -65% 0px',
      threshold: 0
    });

    sections.forEach(section => observer.observe(section));
  }

  // 4. Update Tahun Hak Cipta di Footer Otomatis
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  // 5. Tombol Interaktif "Salin Alamat Email" dengan Efek Feedback
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyText = document.getElementById('copyText');
  const copyIcon = document.getElementById('copyIcon');

  if (copyEmailBtn && copyText && copyIcon) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'dikapangarse@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.classList.add('copied');
        copyText.textContent = 'Tersalin ke Clipboard! ✓';
        copyIcon.className = 'ri-check-line';

        setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          copyText.textContent = 'Salin Alamat Email';
          copyIcon.className = 'ri-file-copy-line';
        }, 2500);
      } catch (err) {
        // Fallback jika browser membatasi akses clipboard
        prompt('Silakan salin alamat email berikut:', email);
      }
    });
  }

  // 6. Toggle Tampilkan / Sembunyikan Panduan Aturan Game
  const rulesToggleBtn = document.getElementById('rulesToggleBtn');
  const gameRulesCard = document.getElementById('gameRulesCard');

  if (rulesToggleBtn && gameRulesCard) {
    rulesToggleBtn.addEventListener('click', () => {
      const isVisible = gameRulesCard.classList.toggle('show');
      if (isVisible) {
        rulesToggleBtn.innerHTML = '<i class="ri-close-circle-line"></i> Tutup Panduan';
      } else {
        rulesToggleBtn.innerHTML = '<i class="ri-information-line"></i> Panduan & Aturan';
      }
    });
  }

  // ===================================================
  // 7. ANIMASI GSAP + SCROLLTRIGGER (Ringan, Once-Only, Bebas Lag)
  // ===================================================
  const initGSAPAnimations = () => {
    // Hormati pengaturan Reduce Motion sistem & pastikan library tersedia
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Sync ScrollTrigger dengan Lenis smooth scroll
    if (window.__lenis) {
      window.__lenis.on('scroll', ScrollTrigger.update);
    }

    // --- A. Hero Section Intro Timeline (Ringan & Cepat) ---
    const heroTL = gsap.timeline({ defaults: { ease: 'power2.out' } });

    heroTL
      .from('.badge-status', { y: 12, opacity: 0, duration: 0.35, clearProps: 'all' })
      .from('.hero-title', { y: 16, opacity: 0, duration: 0.45, clearProps: 'all' }, '-=0.25')
      .from('.hero-subtitle', { y: 14, opacity: 0, duration: 0.4, clearProps: 'all' }, '-=0.3')
      .from('.hero-cta .btn', {
        y: 12,
        opacity: 0,
        stagger: 0.06,
        duration: 0.35,
        clearProps: 'all'
      }, '-=0.25')
      .from('.avatar-card', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        clearProps: 'all'
      }, '-=0.35');

    // Helper ScrollTrigger ringan (once: true agar observer langsung dilepas setelah tampil)
    const animateSection = (selector, triggerSelector, extraVars = {}) => {
      const elements = gsap.utils.toArray(selector);
      if (!elements.length) return;
      gsap.from(elements, {
        scrollTrigger: {
          trigger: triggerSelector || elements[0],
          start: 'top 90%',
          once: true
        },
        y: 20,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'all',
        ...extraVars
      });
    };

    // --- B. ScrollTrigger per Section (Once-only & tanpa transformasi berat) ---
    gsap.utils.toArray('.section-header').forEach(header => {
      animateSection(header, header, { y: 18, duration: 0.4 });
    });

    animateSection('.about-card', '.about-section');
    animateSection('.skill-card', '.skills-section', { stagger: 0.05 });
    animateSection('.skills-actions .btn', '.skills-section', { y: 14, stagger: 0.05 });
    animateSection('.project-card', '.projects-section', { stagger: 0.07 });
    animateSection('.projects-actions .btn', '.projects-section', { y: 14, stagger: 0.05 });
    animateSection('.board-container', '#game', { y: 16 });
    animateSection('.game-controls', '#game', { y: 16, delay: 0.05 });
    animateSection('.game-actions .btn', '#game', { y: 14, stagger: 0.05 });
    animateSection('.contact-box', '#contact');
    animateSection('.social-btn', '#contact', { y: 12, stagger: 0.05 });
  };

  // Inisialisasi animasi GSAP setelah papan selesai dibuat pada frame berikutnya
  requestAnimationFrame(initGSAPAnimations);
});
