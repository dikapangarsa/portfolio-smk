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
  // 6. ANIMASI GSAP + SCROLLTRIGGER (Hanya Scroll Entrance)
  // Penting: clearProps: 'transform' digunakan di setiap animasi
  // agar TIDAK mengganggu animasi CSS card hover dan button hover
  // ===================================================
  const initGSAPAnimations = () => {
    // Pastikan library GSAP & ScrollTrigger ter-load dengan baik
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // --- A. Hero Section Intro Timeline saat Halaman Pertama Kali Dibuka ---
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTL
      .from('#navbar', { y: -50, opacity: 0, duration: 0.7, clearProps: 'transform' })
      .from('.badge-status', { y: 20, opacity: 0, duration: 0.5, clearProps: 'transform' }, '-=0.3')
      .from('.hero-title', { y: 30, opacity: 0, duration: 0.7, clearProps: 'transform' }, '-=0.3')
      .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.6, clearProps: 'transform' }, '-=0.4')
      .from('.hero-cta .btn', {
        y: 20,
        opacity: 0,
        stagger: 0.1,
        duration: 0.5,
        ease: 'back.out(1.5)',
        clearProps: 'transform'
      }, '-=0.3')
      .from('.avatar-card', {
        scale: 0.85,
        opacity: 0,
        duration: 0.8,
        ease: 'back.out(1.4)',
        clearProps: 'transform'
      }, '-=0.5');

    // --- B. ScrollTrigger untuk Judul Setiap Section ---
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    });

    // --- C. ScrollTrigger: About Section ---
    gsap.from('.about-card', {
      scrollTrigger: {
        trigger: '.about-card',
        start: 'top 85%'
      },
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    // --- D. ScrollTrigger: Skills Grid Stagger ---
    // clearProps: 'transform' memastikan hover CSS murni (.skill-card:hover) bekerja 100%
    gsap.from('.skill-card', {
      scrollTrigger: {
        trigger: '.skills-grid',
        start: 'top 85%'
      },
      y: 45,
      opacity: 0,
      stagger: 0.1,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'transform'
    });

    gsap.from('.skills-actions .btn', {
      scrollTrigger: {
        trigger: '.skills-actions',
        start: 'top 90%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform'
    });

    // --- E. ScrollTrigger: Projects Grid Stagger ---
    gsap.from('.project-card', {
      scrollTrigger: {
        trigger: '.projects-grid',
        start: 'top 85%'
      },
      y: 45,
      opacity: 0,
      stagger: 0.12,
      duration: 0.7,
      ease: 'power2.out',
      clearProps: 'transform'
    });

    gsap.from('.projects-actions .btn', {
      scrollTrigger: {
        trigger: '.projects-actions',
        start: 'top 90%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform'
    });

    // --- F. ScrollTrigger: Game Section (Papan & Kontrol) ---
    gsap.from('.board-container', {
      scrollTrigger: {
        trigger: '#game',
        start: 'top 80%'
      },
      scale: 0.94,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    gsap.from('.tile', {
      scrollTrigger: {
        trigger: '#gameBoard',
        start: 'top 85%'
      },
      scale: 0.5,
      opacity: 0,
      stagger: {
        grid: [8, 8],
        from: 'center',
        amount: 0.4
      },
      duration: 0.35,
      ease: 'power1.out',
      clearProps: 'transform'
    });

    gsap.from('.game-controls', {
      scrollTrigger: {
        trigger: '.game-controls',
        start: 'top 85%'
      },
      x: 30,
      opacity: 0,
      duration: 0.7,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    // --- G. ScrollTrigger: Contact Section ---
    gsap.from('.contact-box', {
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%'
      },
      y: 35,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    gsap.from('.social-btn', {
      scrollTrigger: {
        trigger: '.social-links',
        start: 'top 90%'
      },
      y: 15,
      opacity: 0,
      stagger: 0.08,
      duration: 0.45,
      ease: 'power2.out',
      clearProps: 'transform'
    });
  };

  // Inisialisasi animasi GSAP setelah render DOM
  setTimeout(initGSAPAnimations, 50);
});
