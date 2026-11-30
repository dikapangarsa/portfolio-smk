/**
 * ===================================================
 * MAIN.JS - Interaksi UI & Navigasi Portofolio
 * Tech: Vanilla JavaScript murni (ES6+)
 * ===================================================
 */

// ===================================================
// LENIS SMOOTH SCROLL
// Harus diinisialisasi SEBELUM DOMContentLoaded
// agar scroll sudah berjalan halus sejak halaman terbuka
// ===================================================
(function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    duration: 1.2,          // Durasi animasi scroll (detik) — lebih tinggi = lebih lambat & smooth
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Ease out expo — terasa natural
    smooth: true,
    smoothTouch: false,     // Nonaktifkan di layar sentuh agar feel native HP tetap terjaga
    touchMultiplier: 2,
  });

  // Hubungkan Lenis ke GSAP ticker agar ScrollTrigger sync
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Buat Lenis bisa diakses dari luar (agar smooth scroll saat klik nav link)
  window.__lenis = lenis;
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

    // Tutup menu saat salah satu link diklik (di layar HP)
    // Sekaligus gunakan Lenis untuk scroll ke target agar tetap smooth
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        navMenu.classList.remove('show-menu');
        if (navToggleIcon) {
          navToggleIcon.classList.remove('ri-close-line');
          navToggleIcon.classList.add('ri-menu-3-line');
        }

        // Smooth scroll via Lenis ke section yang dituju
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && window.__lenis) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) window.__lenis.scrollTo(target, { offset: -70 });
        }
      });
    });
  }

  // 2. Scroll Spy: Menandai Nav Link yang Sedang Aktif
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

  // 3. Update Tahun Hak Cipta di Footer Otomatis
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  // 4. Tombol Interaktif "Salin Alamat Email" dengan Efek Feedback
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyText = document.getElementById('copyText');
  const copyIcon = document.getElementById('copyIcon');

  if (copyEmailBtn && copyText && copyIcon) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'emailanda@example.com';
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

  // 5. Toggle Tampilkan / Sembunyikan Panduan Aturan Game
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
  // 6. ANIMASI GSAP + SCROLLTRIGGER (Scroll Entrance Aman)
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
      gsap.ticker.add((time) => {
        window.__lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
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
