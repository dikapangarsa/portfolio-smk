/**
 * ===================================================
 * MAIN.JS - Interaksi UI & Navigasi Portofolio
 * Tech: Vanilla JavaScript murni (ES6+)
 * ===================================================
 */

// ===================================================
// LENIS SMOOTH SCROLL (Ringan, Responsif & Silky Smooth)
// ===================================================
(function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    lerp: 0.1,              // Nilai interpolasi ideal: instan merespons scroll tanpa rasa berat/delay
    wheelMultiplier: 1.0,   // Kecepatan putar mouse 1:1 natural
    touchMultiplier: 1.0,
    smoothWheel: true,
    smoothTouch: false,     // Layar sentuh tetap native agar tidak berat di HP/touchpad
  });

  window.__lenis = lenis;

  // Sambungkan tunggal dengan GSAP ticker jika GSAP tersedia
  if (typeof gsap !== 'undefined') {
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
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

        // Luncurkan animasi scrolling otomatis yang halus, sinematik, & nyaman dipandang
        if (window.__lenis) {
          window.__lenis.scrollTo(target, {
            offset: -70,     // Offset tinggi navbar agar judul tidak tertutup
            duration: 1.3,   // Durasi scrolling mulus (gliding)
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Easing expo lembut & anggun
          });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // 3. Scroll Spy: Menandai Nav Link yang Sedang Aktif
  const sections = document.querySelectorAll('section[id]');

  const scrollActive = () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const navLinkCurrent = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);

      if (navLinkCurrent) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinkCurrent.classList.add('active');
        } else {
          navLinkCurrent.classList.remove('active');
        }
      }
    });
  };

  window.addEventListener('scroll', scrollActive);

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
  // 7. ANIMASI GSAP + SCROLLTRIGGER (Scroll Entrance Aman)
  // Menggunakan clearProps: 'all' agar SELURUH tombol & kartu
  // selalu tampil 100% dan tidak pernah tersembunyi/hilang
  // ===================================================
  const initGSAPAnimations = () => {
    // Pastikan library GSAP & ScrollTrigger ter-load dengan baik
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Sync GSAP ScrollTrigger dengan Lenis agar posisi trigger selalu akurat
    if (window.__lenis) {
      window.__lenis.on('scroll', ScrollTrigger.update);
    }

    // --- A. Hero Section Intro Timeline saat Halaman Pertama Kali Dibuka ---
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTL
      .from('#navbar', { y: -50, opacity: 0, duration: 0.7, clearProps: 'all' })
      .from('.badge-status', { y: 20, opacity: 0, duration: 0.5, clearProps: 'all' }, '-=0.3')
      .from('.hero-title', { y: 30, opacity: 0, duration: 0.7, clearProps: 'all' }, '-=0.3')
      .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.6, clearProps: 'all' }, '-=0.4')
      .from('.hero-cta .btn', {
        y: 20,
        opacity: 0,
        stagger: 0.1,
        duration: 0.5,
        ease: 'back.out(1.5)',
        clearProps: 'all'
      }, '-=0.3')
      .from('.avatar-card', {
        scale: 0.85,
        opacity: 0,
        duration: 0.8,
        ease: 'back.out(1.4)',
        clearProps: 'all'
      }, '-=0.5');

    // --- B. ScrollTrigger untuk Judul Setiap Section ---
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 90%',
          toggleActions: 'play none none none'
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'all'
      });
    });

    // --- C. ScrollTrigger: About Section ---
    gsap.from('.about-card', {
      scrollTrigger: {
        trigger: '.about-section',
        start: 'top 85%'
      },
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'all'
    });

    // --- D. ScrollTrigger: Skills Grid & Tombol Aksi ---
    gsap.from('.skill-card', {
      scrollTrigger: {
        trigger: '.skills-section',
        start: 'top 85%'
      },
      y: 45,
      opacity: 0,
      stagger: 0.1,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'all'
    });

    gsap.from('.skills-actions .btn', {
      scrollTrigger: {
        trigger: '.skills-section',
        start: 'top 75%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'all'
    });

    // --- E. ScrollTrigger: Projects Section (Kartu & Tombol Aksi) ---
    gsap.from('.project-card', {
      scrollTrigger: {
        trigger: '.projects-section',
        start: 'top 85%'
      },
      y: 45,
      opacity: 0,
      stagger: 0.12,
      duration: 0.7,
      ease: 'power2.out',
      clearProps: 'all'
    });

    gsap.from('.projects-actions .btn', {
      scrollTrigger: {
        trigger: '.projects-section',
        start: 'top 75%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'all'
    });

    // --- F. ScrollTrigger: Game Section (Papan, Kontrol & Tombol Aksi) ---
    gsap.from('.board-container', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 85%'
      },
      scale: 0.94,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      clearProps: 'all'
    });

    gsap.from('.tile', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 85%'
      },
      scale: 0.6,
      opacity: 0,
      stagger: {
        grid: [10, 10],
        from: 'center',
        amount: 0.35
      },
      duration: 0.3,
      ease: 'power1.out',
      clearProps: 'all'
    });

    gsap.from('.game-controls', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 85%'
      },
      x: 30,
      opacity: 0,
      duration: 0.7,
      delay: 0.1,
      ease: 'power3.out',
      clearProps: 'all'
    });

    gsap.from('.game-actions .btn', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 75%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'all'
    });

    // --- G. ScrollTrigger: Contact Section ---
    gsap.from('.contact-box', {
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 85%'
      },
      y: 35,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      clearProps: 'all'
    });

    gsap.from('.social-btn', {
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%'
      },
      y: 15,
      opacity: 0,
      stagger: 0.08,
      duration: 0.45,
      ease: 'power2.out',
      clearProps: 'all'
    });

    // Refresh ScrollTrigger agar seluruh posisi elemen terhitung presisi
    ScrollTrigger.refresh();
  };

  // Inisialisasi animasi GSAP setelah render DOM
  setTimeout(initGSAPAnimations, 50);
});
