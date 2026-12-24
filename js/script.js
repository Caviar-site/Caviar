const images = document.querySelectorAll('.carousel-images img');
const prevButton = document.querySelector('.carousel-arrow.prev');
const nextButton = document.querySelector('.carousel-arrow.next');
const carouselImages = document.querySelector('.carousel-images');
const creditEl = document.querySelector('.carousel-credit');

// Le carrousel n'existe que sur la page d'accueil
if (carouselImages) {
  // Chaque photo est posée sur sa propre version floutée, qui remplit le cadre
  images.forEach(img => {
    const picture = img.closest('picture') || img;
    const source = picture.querySelector('source');
    const slide = document.createElement('div');
    slide.className = 'slide';
    picture.before(slide);
    const blur = document.createElement('img');
    blur.className = 'slide-blur';
    blur.alt = '';
    blur.loading = 'lazy';
    blur.src = source ? source.srcset : img.src;
    slide.append(blur, picture);
  });

  let currentIndex = 0;
  let interval;

  function updateSlidePosition() {
    const width = carouselImages.clientWidth;
    carouselImages.style.transform = `translateX(-${currentIndex * width}px)`;
  }

  function updateCredit(index) {
    const creditText = images[index].dataset.credit || '';
    creditEl.textContent = creditText;
  }

  // Charge la photo affichée et ses voisines, pour glisser sans attendre
  function loadAround(index) {
    [index - 1, index, index + 1].forEach(i => {
      const slide = images[(i + images.length) % images.length].closest('.slide');
      slide.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    });
  }

  function showSlide(index) {
    if (index < 0) index = images.length - 1;
    if (index >= images.length) index = 0;
    currentIndex = index;
    loadAround(index);
    updateSlidePosition();
    updateCredit(currentIndex);
    if (isZoomed()) zoomOverlay.querySelector('img').src = images[currentIndex].src;
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function resetInterval() {
    clearInterval(interval);
    // Pas de défilement automatique pendant qu'on regarde une photo en grand
    if (!isZoomed()) interval = setInterval(nextSlide, 5000);
  }


  // Navigation via arrows
  nextButton.addEventListener('click', () => {
    nextSlide();
    resetInterval();
  });
  prevButton.addEventListener('click', () => {
    prevSlide();
    resetInterval();
  });

  // Autoplay
  interval = setInterval(nextSlide, 5000);

  // Zoom on click/double-click
  let zoomOverlay = null;

  function isZoomed() {
    return zoomOverlay !== null && zoomOverlay.classList.contains('active');
  }

  function createZoomOverlay() {
    zoomOverlay = document.createElement('div');
    zoomOverlay.classList.add('carousel-zoom-overlay');
    zoomOverlay.addEventListener('click', () => {
      zoomOverlay.classList.remove('active');
      document.body.style.overflow = '';
      resetInterval();
    });
    addSwipe(zoomOverlay);
    document.body.appendChild(zoomOverlay);
  }

  function zoomImage(src) {
    if (!zoomOverlay) createZoomOverlay();
    zoomOverlay.innerHTML = `<img src="${src}" alt="Zoomed image">`;
    zoomOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    resetInterval();
  }

  // Glissement au doigt, sur le carrousel et sur la photo agrandie
  function addSwipe(element, onMove = () => {}) {
    let start = null;
    let distance = 0;

    element.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      distance = 0;
      if (start) clearInterval(interval);
    }, { passive: true });

    element.addEventListener('touchmove', e => {
      if (!start) return;
      if (e.touches.length > 1) { start = null; onMove(0); return; } // deux doigts : zoom
      const x = e.touches[0].clientX - start.x;
      const y = e.touches[0].clientY - start.y;
      distance = Math.abs(x) > Math.abs(y) ? x : 0;
      onMove(distance);
    }, { passive: true });

    const end = cancelled => {
      const move = start && !cancelled ? distance : 0;
      start = null;
      onMove(null);
      if (move < -40) nextSlide();
      else if (move > 40) prevSlide();
      else updateSlidePosition();
      resetInterval();
    };
    element.addEventListener('touchend', () => end(false));
    element.addEventListener('touchcancel', () => end(true));
  }

  // La photo suit le doigt ; null = doigt levé, on remet l'animation
  addSwipe(document.querySelector('.carousel'), distance => {
    carouselImages.style.transition = distance === null ? '' : 'none';
    if (distance !== null) {
      const width = carouselImages.clientWidth;
      carouselImages.style.transform = `translateX(${distance - currentIndex * width}px)`;
    }
  });

  images.forEach(img => {
    img.addEventListener('dblclick', () => zoomImage(img.src));
    img.addEventListener('click', () => zoomImage(img.src));
  });

  // Keyboard navigation
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') {
      nextSlide();
      resetInterval();
    } else if (e.key === 'ArrowLeft') {
      prevSlide();
      resetInterval();
    }
  });

  // Initial position and credit update
  window.addEventListener('resize', updateSlidePosition);
  updateSlidePosition();
  updateCredit(currentIndex);
  // Les voisines ne se chargent que lorsque le carrousel approche de l'écran
  new IntersectionObserver((entries, observer) => {
    if (entries.some(entry => entry.isIntersecting)) {
      loadAround(currentIndex);
      observer.disconnect();
    }
  }, { rootMargin: '600px' }).observe(document.querySelector('.carousel'));
}

// Header disparition rapide au scroll
const header = document.querySelector('header');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  if (window.scrollY > lastScrollY && window.scrollY > 50) {
    // scroll vers le bas -> cacher le header
    header.classList.add('scrolled');
  } else {
    // scroll vers le haut -> afficher le header
    header.classList.remove('scrolled');
  }
  lastScrollY = window.scrollY;
});
