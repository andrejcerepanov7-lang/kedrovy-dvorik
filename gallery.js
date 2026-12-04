const dialog = document.querySelector('#photo-dialog');
const title = dialog.querySelector('#photo-title');
const picture = dialog.querySelector('.dialog-photo');
const controls = dialog.querySelector('.dialog-controls');
const status = dialog.querySelector('.photo-status');
let photos = [];
let currentIndex = 0;

function showPhoto(index) {
  currentIndex = (index + photos.length) % photos.length;
  picture.src = `assets/${photos[currentIndex]}.webp`;
  picture.alt = `${title.textContent}. Фото ${currentIndex + 1}`;
  status.textContent = `${currentIndex + 1} из ${photos.length}`;
}

for (const opener of document.querySelectorAll('[data-photos]')) {
  opener.addEventListener('click', () => {
    photos = opener.dataset.photos.split(' ');
    title.textContent = opener.dataset.title;
    controls.hidden = photos.length < 2;
    showPhoto(Number(opener.dataset.index ?? 0));
    dialog.showModal();
  });
}

dialog.querySelector('.previous').addEventListener('click', () => showPhoto(currentIndex - 1));
dialog.querySelector('.next').addEventListener('click', () => showPhoto(currentIndex + 1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    dialog.close();
  }
});
