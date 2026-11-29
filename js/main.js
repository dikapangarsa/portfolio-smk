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
});
