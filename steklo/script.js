const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
});

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

const photos = [...document.querySelectorAll('[data-photo]')];
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('.lightbox-image');
const lightboxCaption = lightbox.querySelector('.lightbox-caption');
const previousPhoto = lightbox.querySelector('.lightbox-prev');
const nextPhoto = lightbox.querySelector('.lightbox-next');
let currentPhoto = 0;
let openingLink;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  lightboxImage.src = photo.href;
  lightboxImage.alt = photo.querySelector('img').alt;
  lightboxCaption.textContent = photo.querySelector('[data-caption]').textContent;
}

photos.forEach((photo, index) => {
  photo.addEventListener('click', (event) => {
    if (!lightbox.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    openingLink = photo;
    showPhoto(index);
    lightbox.showModal();
  });
});

previousPhoto.addEventListener('click', () => showPhoto(currentPhoto - 1));
nextPhoto.addEventListener('click', () => showPhoto(currentPhoto + 1));

lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

lightbox.addEventListener('close', () => openingLink?.focus());
