/* ═══════════════════════════════════════════════════════════
   NexaBuild — Utility Functions
   ═══════════════════════════════════════════════════════════ */

const Utils = {
  formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  },

  formatNumber(num) {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    }
    return num.toString();
  },

  getDiscountPercent(original, current) {
    if (!original || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  },

  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(null, args), delay);
    };
  },

  throttle(fn, limit = 100) {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(null, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  generateStars(rating) {
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.3;
    const empty = 5 - full - (hasHalf ? 1 : 0);
    let html = '';
    for (let i = 0; i < full; i++) {
      html += '<span class="star">★</span>';
    }
    if (hasHalf) {
      html += '<span class="star">★</span>';
    }
    for (let i = 0; i < empty; i++) {
      html += '<span class="star empty">★</span>';
    }
    return html;
  },

  getBadgeClass(badge) {
    if (!badge) return '';
    const slug = badge.toLowerCase().replace(/\s+/g, '-');
    return `badge-${slug}`;
  },

  getCategoryDisplayName(slug) {
    const names = {
      'graphics-cards': 'Graphics Cards',
      'processors': 'Processors',
      'memory': 'Memory',
      'motherboards': 'Motherboards',
      'storage': 'Storage',
      'power-supplies': 'Power Supplies',
      'cases': 'PC Cases',
      'coolers': 'CPU Coolers',
      'monitors': 'Monitors',
      'peripherals': 'Peripherals'
    };
    return names[slug] || slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  },

  getCategoryIcon(slug) {
    const icons = {
      'graphics-cards': '🎮',
      'processors': '⚡',
      'memory': '💾',
      'motherboards': '🔧',
      'storage': '💿',
      'power-supplies': '🔌',
      'cases': '🖥️',
      'coolers': '❄️',
      'monitors': '🖵',
      'peripherals': '⌨️'
    };
    return icons[slug] || '📦';
  },

  // Scroll-triggered reveal animation
  initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Optionally unobserve after revealing
            // observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children').forEach((el) => {
      observer.observe(el);
    });

    return observer;
  },

  // Animate counters
  animateCounter(element, target, duration = 2000) {
    let start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * eased);

      element.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  },

  // Generate random order ID
  generateOrderId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = 'NXB-';
    for (let i = 0; i < 6; i++) {
      id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
  },

  // Smooth scroll to element
  scrollTo(selector, offset = 0) {
    const element = document.querySelector(selector);
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  },

  // Create loading skeleton cards
  createSkeletonCards(count = 8) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="skeleton-card">
          <div class="skeleton skeleton-image"></div>
          <div class="skeleton-card-body">
            <div class="skeleton skeleton-text short"></div>
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-btn"></div>
          </div>
        </div>
      `;
    }
    return html;
  }
};
