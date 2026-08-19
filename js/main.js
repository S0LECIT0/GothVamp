document.addEventListener('DOMContentLoaded', () => {
  // Initialize Tooltips & Popovers if any
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

  // --- 1. Navbar Scroll Effect ---
  const navbar = document.querySelector('.goth-navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // --- 2. Cart State & Toast Management ---
  let cartCount = 0;
  const cartBadge = document.getElementById('cartBadge');
  const cartToastEl = document.getElementById('cartToast');
  let cartToast = null;
  if (cartToastEl) {
    cartToast = new bootstrap.Toast(cartToastEl, { delay: 3500 });
  }

  window.addToCart = function (productName, price, imageSrc) {
    cartCount++;
    if (cartBadge) {
      cartBadge.textContent = cartCount;
      cartBadge.classList.add('animate__animated', 'animate__pulse');
      setTimeout(() => cartBadge.classList.remove('animate__animated', 'animate__pulse'), 600);
    }

    // Update Toast Content
    const toastTitle = document.getElementById('toastProductName');
    const toastPrice = document.getElementById('toastProductPrice');
    const toastImg = document.getElementById('toastProductImg');

    if (toastTitle) toastTitle.textContent = productName;
    if (toastPrice) toastPrice.textContent = price;
    if (toastImg && imageSrc) toastImg.src = imageSrc;

    if (cartToast) {
      cartToast.show();
    }
  };

  // Add click listeners to all .btn-add-cart
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const name = btn.getAttribute('data-name') || 'Prenda de Alta Costura Gótica';
      const price = btn.getAttribute('data-price') || '$145.00';
      const img = btn.getAttribute('data-img') || 'assets/images/corset_product.jpg';
      addToCart(name, price, img);
    });
  });

  // --- 3. Quick View Modal Engine ---
  const quickViewModalEl = document.getElementById('quickViewModal');
  if (quickViewModalEl) {
    quickViewModalEl.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      if (!button) return;

      const title = button.getAttribute('data-title');
      const price = button.getAttribute('data-price');
      const desc = button.getAttribute('data-desc');
      const img = button.getAttribute('data-img');
      const cat = button.getAttribute('data-category');

      const modalTitle = quickViewModalEl.querySelector('#quickViewTitle');
      const modalPrice = quickViewModalEl.querySelector('#quickViewPrice');
      const modalDesc = quickViewModalEl.querySelector('#quickViewDesc');
      const modalImg = quickViewModalEl.querySelector('#quickViewImg');
      const modalCat = quickViewModalEl.querySelector('#quickViewCategory');
      const modalAddBtn = quickViewModalEl.querySelector('#quickViewAddBtn');

      if (modalTitle) modalTitle.textContent = title;
      if (modalPrice) modalPrice.textContent = price;
      if (modalDesc) modalDesc.textContent = desc;
      if (modalImg) modalImg.src = img;
      if (modalCat) modalCat.textContent = cat;

      if (modalAddBtn) {
        modalAddBtn.onclick = function () {
          const selectedSize = quickViewModalEl.querySelector('input[name="gothSize"]:checked');
          const sizeText = selectedSize ? ` (Talla ${selectedSize.value})` : '';
          addToCart(title + sizeText, price, img);
          const modalInstance = bootstrap.Modal.getInstance(quickViewModalEl);
          if (modalInstance) modalInstance.hide();
        };
      }
    });
  }

  // --- 4. Product Catalog Filter System ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productItems = document.querySelectorAll('.product-grid-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active', 'btn-goth-primary'));
      filterBtns.forEach(b => b.classList.add('btn-goth-outline'));
      btn.classList.remove('btn-goth-outline');
      btn.classList.add('active', 'btn-goth-primary');

      const filterValue = btn.getAttribute('data-filter');

      productItems.forEach(item => {
        const itemCat = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCat === filterValue) {
          item.style.display = 'block';
          item.classList.add('animate__animated', 'animate__fadeIn');
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // --- 5. Interactive Podcast Player Logic ---
  const playPauseBtn = document.getElementById('podcastPlayBtn');
  const waveform = document.getElementById('audioWaveform');
  const trackTimeCurrent = document.getElementById('trackTimeCurrent');
  const trackProgressBar = document.getElementById('trackProgressBar');
  const currentTrackTitle = document.getElementById('currentTrackTitle');
  const episodeItems = document.querySelectorAll('.episode-item');

  let isPlaying = false;
  let audioTimer = null;
  let currentSeconds = 0;

  if (playPauseBtn && waveform) {
    playPauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      updatePlayerState();
    });

    function updatePlayerState() {
      if (isPlaying) {
        playPauseBtn.innerHTML = '<i class="bi bi-pause-fill"></i>';
        waveform.classList.add('playing');
        startTimer();
      } else {
        playPauseBtn.innerHTML = '<i class="bi bi-play-fill"></i>';
        waveform.classList.remove('playing');
        clearInterval(audioTimer);
      }
    }

    function startTimer() {
      clearInterval(audioTimer);
      audioTimer = setInterval(() => {
        currentSeconds++;
        const mins = Math.floor(currentSeconds / 60);
        const secs = currentSeconds % 60;
        if (trackTimeCurrent) {
          trackTimeCurrent.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        if (trackProgressBar) {
          const progressPercent = Math.min((currentSeconds / 1845) * 100, 100);
          trackProgressBar.style.width = `${progressPercent}%`;
        }
      }, 1000);
    }

    episodeItems.forEach(item => {
      item.addEventListener('click', () => {
        episodeItems.forEach(ep => ep.classList.remove('active'));
        item.classList.add('active');
        const title = item.getAttribute('data-title');
        if (currentTrackTitle) currentTrackTitle.textContent = title;
        currentSeconds = 0;
        isPlaying = true;
        updatePlayerState();
      });
    });
  }

  // --- 6. Blog Search & Filter ---
  const blogSearchInput = document.getElementById('blogSearchInput');
  const blogCards = document.querySelectorAll('.blog-article-item');

  if (blogSearchInput) {
    blogSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      blogCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(query)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // --- 7. Contact Form Handler with Validation ---
  const contactForm = document.getElementById('gothContactForm');
  const contactToastEl = document.getElementById('contactSuccessToast');
  let contactToast = null;
  if (contactToastEl) {
    contactToast = new bootstrap.Toast(contactToastEl, { delay: 4000 });
  }

  if (contactForm) {
    const messageTextarea = document.getElementById('contactMessage');
    const charCounter = document.getElementById('charCounter');

    if (messageTextarea && charCounter) {
      messageTextarea.addEventListener('input', () => {
        charCounter.textContent = `${messageTextarea.value.length} / 500`;
      });
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        e.stopPropagation();
        contactForm.classList.add('was-validated');
        return;
      }

      // Simulate sending
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Transmitiendo a la Cripta...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        contactForm.reset();
        contactForm.classList.remove('was-validated');
        if (charCounter) charCounter.textContent = '0 / 500';
        if (contactToast) contactToast.show();
      }, 1200);
    });
  }

  // --- 8. Back to Top Smooth Scroll ---
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.style.display = 'flex';
      } else {
        backToTopBtn.style.display = 'none';
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
