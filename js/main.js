(function () {
  var NAV_BP = 1180;
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  var minimalNav = document.querySelector('.header-minimal .nav-right');
  var mobileMenu = links || minimalNav;

  function closeDropdowns() {
    document.querySelectorAll('.nav-dropdown').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector('.nav-dropdown-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function closeMobileMenu() {
    if (!mobileMenu || !toggle) return;
    mobileMenu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      if (!isOpen) closeDropdowns();
    });
  }

  var dropdowns = document.querySelectorAll('.nav-dropdown');
  dropdowns.forEach(function (dropdown) {
    var toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = !dropdown.classList.contains('open');
        closeDropdowns();
        if (willOpen) {
          dropdown.classList.add('open');
          toggleBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= NAV_BP) closeMobileMenu();
      });
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-dropdown')) closeDropdowns();

    if (window.innerWidth <= NAV_BP && mobileMenu && toggle && !e.target.closest('header nav') && !e.target.closest('.nav-container')) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDropdowns();
      closeMobileMenu();
    }
  });

  var solutionField = document.getElementById('solution');
  if (solutionField && window.URLSearchParams) {
    var preset = new URLSearchParams(window.location.search).get('solution');
    var solutionLabels = {
      uniforms: 'Corporate Uniforms & Workwear',
      aviation: 'Aviation Uniforms & Accessories',
      gifts: 'Corporate Gifts & Merchandise',
      facility: 'Digital Facility Management',
      'ac-kitchen': 'Commercial AC & Kitchen Services',
      events: 'Event Management'
    };
    var presetLabel = solutionLabels[preset] || preset;
    if (presetLabel) {
      Array.prototype.forEach.call(solutionField.options, function (option) {
        if (option.value === presetLabel) solutionField.value = presetLabel;
      });
    }
  }

  if (solutionField) {
    var detailMap = {
      'Corporate Uniforms & Workwear': 'detail-uniforms',
      'Aviation Uniforms & Accessories': 'detail-aviation',
      'Corporate Gifts & Merchandise': 'detail-gifts',
      'Digital Facility Management': 'detail-facility',
      'Commercial AC & Kitchen Services': 'detail-ac',
      'Event Management': 'detail-events'
    };
    function syncDetails() {
      var openId = detailMap[solutionField.value] || '';
      document.querySelectorAll('.cond-fields').forEach(function (block) {
        var open = block.id === openId;
        block.hidden = !open;
        block.querySelectorAll('input, select, textarea').forEach(function (field) {
          field.disabled = !open;
        });
      });
    }
    solutionField.addEventListener('change', syncDetails);
    syncDetails();
  }

  var year = document.getElementById('currentYear');
  if (year) year.textContent = new Date().getFullYear();

  var smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
  smoothScrollLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        var targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          var headerOffset = 80;
          var elementPosition = targetElement.getBoundingClientRect().top;
          var offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
          
          if (mobileMenu && mobileMenu.classList.contains('open')) {
            mobileMenu.classList.remove('open');
            if (toggle) {
              toggle.setAttribute('aria-expanded', 'false');
              toggle.setAttribute('aria-label', 'Open menu');
            }
          }
        }
      }
    });
  });

  var hash = window.location.hash;
  if (hash) {
    setTimeout(function () {
      var targetElement = document.querySelector(hash);
      if (targetElement) {
        var headerOffset = 80;
        var elementPosition = targetElement.getBoundingClientRect().top;
        var offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 100);
  }

  // Lightbox functionality
  var lightbox = null;
  var lightboxImg = null;
  var lightboxCaption = null;
  var currentGallery = [];
  var currentIndex = 0;

  function createLightbox() {
    if (lightbox) return;

    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = 
      '<div class="lightbox-content">' +
        '<button class="lightbox-close" aria-label="Close">&times;</button>' +
        '<button class="lightbox-nav lightbox-prev" aria-label="Previous">&#8249;</button>' +
        '<img src="" alt="">' +
        '<button class="lightbox-nav lightbox-next" aria-label="Next">&#8250;</button>' +
        '<div class="lightbox-caption"></div>' +
      '</div>';
    
    document.body.appendChild(lightbox);
    
    lightboxImg = lightbox.querySelector('img');
    lightboxCaption = lightbox.querySelector('.lightbox-caption');
    
    var closeBtn = lightbox.querySelector('.lightbox-close');
    var prevBtn = lightbox.querySelector('.lightbox-prev');
    var nextBtn = lightbox.querySelector('.lightbox-next');

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', function() { navigateLightbox(-1); });
    nextBtn.addEventListener('click', function() { navigateLightbox(1); });
    
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (!lightbox.classList.contains('active')) return;
      
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        navigateLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        navigateLightbox(1);
      }
    });
  }

  function openLightbox(img, gallery) {
    createLightbox();
    
    currentGallery = gallery;
    currentIndex = Array.prototype.indexOf.call(gallery, img);
    
    updateLightboxImage(img);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    var prevBtn = lightbox.querySelector('.lightbox-prev');
    var nextBtn = lightbox.querySelector('.lightbox-next');
    
    if (gallery.length <= 1) {
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
    } else {
      prevBtn.style.display = 'flex';
      nextBtn.style.display = 'flex';
    }
  }

  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function navigateLightbox(direction) {
    if (currentGallery.length <= 1) return;
    
    currentIndex += direction;
    
    if (currentIndex < 0) {
      currentIndex = currentGallery.length - 1;
    } else if (currentIndex >= currentGallery.length) {
      currentIndex = 0;
    }
    
    updateLightboxImage(currentGallery[currentIndex]);
  }

  function updateLightboxImage(img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = img.alt || '';
  }

  function initGalleries() {
    var galleries = document.querySelectorAll('.product-gallery');
    
    galleries.forEach(function(gallery) {
      var images = gallery.querySelectorAll('img');
      
      images.forEach(function(img) {
        img.style.cursor = 'pointer';
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'Click to view ' + (img.alt || 'image') + ' in fullscreen');
        
        img.addEventListener('click', function() {
          openLightbox(img, images);
        });
        
        img.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(img, images);
          }
        });
      });
    });

    var productCards = document.querySelectorAll('.product-card img');
    productCards.forEach(function(img) {
      img.style.cursor = 'pointer';
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Click to view ' + (img.alt || 'image') + ' in fullscreen');
      
      img.addEventListener('click', function(e) {
        e.stopPropagation();
        openLightbox(img, [img]);
      });
      
      img.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(img, [img]);
        }
      });
    });

    var featureImages = document.querySelectorAll('.feature-split img, .hero-image img');
    featureImages.forEach(function(img) {
      img.style.cursor = 'pointer';
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Click to view ' + (img.alt || 'image') + ' in fullscreen');
      
      img.addEventListener('click', function() {
        openLightbox(img, [img]);
      });
      
      img.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(img, [img]);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGalleries);
  } else {
    initGalleries();
  }
})();
