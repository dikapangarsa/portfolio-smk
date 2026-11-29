/**
 * ===================================================
 * MAIN.JS - Interaksi UI & Navigasi Portofolio
 * Tech: Vanilla JavaScript murni (ES6+)
 * ===================================================
 */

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
  // 6. ANIMASI GSAP + SCROLLTRIGGER & INTERACTIVE MOTION
  // ===================================================
  const initGSAPAnimations = () => {
    // Pastikan library GSAP & ScrollTrigger ter-load dengan baik
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      console.warn('GSAP / ScrollTrigger belum dimuat. Halaman tetap berfungsi normal.');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // --- A. Hero Section Intro Timeline (Load Animation) ---
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTL
      .from('#navbar', { y: -60, opacity: 0, duration: 0.8 })
      .from('.badge-status', { y: 25, opacity: 0, duration: 0.6 }, '-=0.4')
      .from('.hero-title', { y: 35, opacity: 0, duration: 0.8 }, '-=0.4')
      .from('.hero-subtitle', { y: 25, opacity: 0, duration: 0.7 }, '-=0.5')
      .from('.hero-cta .btn', { y: 20, opacity: 0, stagger: 0.1, duration: 0.6, ease: 'back.out(1.5)' }, '-=0.4')
      .from('.avatar-card', { scale: 0.8, opacity: 0, rotation: -5, duration: 1, ease: 'elastic.out(1, 0.7)' }, '-=0.7');

    // --- B. Floating Motion Avatar (Continuous Physics) ---
    gsap.to('.avatar-card', {
      y: -12,
      rotation: 1.5,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });

    // --- C. ScrollTrigger: Reveal Section Headers ---
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 35,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      });
    });

    // --- D. ScrollTrigger: About Section ---
    gsap.from('.about-card', {
      scrollTrigger: {
        trigger: '.about-card',
        start: 'top 85%'
      },
      y: 45,
      opacity: 0,
      scale: 0.96,
      duration: 0.9,
      ease: 'power3.out'
    });

    // --- E. ScrollTrigger: Skills Grid Stagger ---
    gsap.from('.skill-card', {
      scrollTrigger: {
        trigger: '.skills-grid',
        start: 'top 85%'
      },
      y: 50,
      opacity: 0,
      scale: 0.9,
      stagger: 0.1,
      duration: 0.75,
      ease: 'back.out(1.4)'
    });

    gsap.from('.skills-actions .btn', {
      scrollTrigger: {
        trigger: '.skills-actions',
        start: 'top 90%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.12,
      duration: 0.6,
      ease: 'power2.out'
    });

    // --- F. ScrollTrigger: Projects Grid Stagger ---
    gsap.from('.project-card', {
      scrollTrigger: {
        trigger: '.projects-grid',
        start: 'top 85%'
      },
      y: 55,
      opacity: 0,
      scale: 0.95,
      stagger: 0.15,
      duration: 0.85,
      ease: 'power3.out'
    });

    // --- G. ScrollTrigger: Game Section & Cascading Tiles ---
    gsap.from('.board-container', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 80%'
      },
      scale: 0.92,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out'
    });

    // Efek kaskade kotak ular tangga memancar dari tengah
    gsap.from('.tile', {
      scrollTrigger: {
        trigger: '#gameBoard',
        start: 'top 85%'
      },
      scale: 0.4,
      opacity: 0,
      stagger: {
        grid: [8, 8],
        from: 'center',
        amount: 0.5
      },
      duration: 0.4,
      ease: 'power1.out'
    });

    gsap.from('.game-controls', {
      scrollTrigger: {
        trigger: '.game-controls',
        start: 'top 85%'
      },
      x: 35,
      opacity: 0,
      duration: 0.8,
      delay: 0.2,
      ease: 'power3.out'
    });

    // --- H. ScrollTrigger: Contact Section ---
    gsap.from('.contact-box', {
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%'
      },
      y: 40,
      opacity: 0,
      scale: 0.95,
      duration: 0.8,
      ease: 'back.out(1.2)'
    });

    gsap.from('.social-btn', {
      scrollTrigger: {
        trigger: '.social-links',
        start: 'top 90%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out'
    });

    // --- I. MOTION: 3D Tilt & Specular Glare pada Card Hover ---
    const tiltCards = document.querySelectorAll('.skill-card, .project-card, .avatar-card');

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          // Derajat kemiringan 3D (-8 s/d +8 derajat)
          const rotateX = ((y - centerY) / centerY) * -8;
          const rotateY = ((x - centerX) / centerX) * 8;

          // Titik cahaya glare mengikuti posisi mouse
          card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
          card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);

          gsap.to(card, {
            rotateX: rotateX,
            rotateY: rotateY,
            scale: 1.03,
            transformPerspective: 1000,
            duration: 0.35,
            ease: 'power1.out'
          });
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            duration: 0.6,
            ease: 'power2.out'
          });
        });
      });

      // --- J. MOTION: Magnetic Physics pada Tombol ---
      const magneticButtons = document.querySelectorAll('.btn');
      magneticButtons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;

          gsap.to(btn, {
            x: x * 0.28,
            y: y * 0.28,
            duration: 0.25,
            ease: 'power1.out'
          });
        });

        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.4)'
          });
        });
      });
    }
  };

  // Jalankan animasi GSAP setelah DOM & board siap
  setTimeout(initGSAPAnimations, 60);
});
