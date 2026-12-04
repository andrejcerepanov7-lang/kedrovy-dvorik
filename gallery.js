const dialog = document.querySelector('#photo-dialog');
const title = dialog.querySelector('#photo-title');
const frame = dialog.querySelector('.dialog-frame');
const picture = dialog.querySelector('.dialog-photo');
const controls = dialog.querySelector('.dialog-controls');
const status = dialog.querySelector('.photo-status');
const message = dialog.querySelector('.photo-message');
let photos = [];
let currentIndex = 0;
let photoRequest = 0;
let swipeStart = null;

function photoUrl(index) {
  return `assets/${photos[index]}.webp`;
}

async function showPhoto(index) {
  currentIndex = (index + photos.length) % photos.length;
  const requestedIndex = currentIndex;
  const request = ++photoRequest;
  const nextPhoto = new Image();
  nextPhoto.src = photoUrl(requestedIndex);

  try {
    await nextPhoto.decode();
  } catch {
    if (request !== photoRequest || !dialog.open) return;
    picture.hidden = true;
    message.textContent = 'Не удалось загрузить фотографию.';
    message.hidden = false;
    status.textContent = `${requestedIndex + 1} из ${photos.length}`;
    return;
  }

  if (request !== photoRequest || !dialog.open) return;
  picture.src = nextPhoto.src;
  picture.alt = `${title.textContent}. Фото ${requestedIndex + 1}`;
  picture.hidden = false;
  message.hidden = true;
  status.textContent = `${requestedIndex + 1} из ${photos.length}`;

  if (photos.length > 1) {
    const adjacent = [(requestedIndex + 1) % photos.length, (requestedIndex + photos.length - 1) % photos.length];
    for (const neighbor of new Set(adjacent)) {
      const prefetch = new Image();
      prefetch.fetchPriority = 'low';
      prefetch.src = photoUrl(neighbor);
    }
  }
}

for (const opener of document.querySelectorAll('[data-photos]')) {
  opener.addEventListener('click', () => {
    photos = opener.dataset.photos.split(' ');
    title.textContent = opener.dataset.title;
    controls.hidden = photos.length < 2;
    picture.hidden = true;
    message.textContent = 'Загрузка фотографии…';
    message.hidden = false;
    status.textContent = '';
    swipeStart = null;
    dialog.showModal();
    showPhoto(Number(opener.dataset.index ?? 0));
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

frame.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch') return;
  swipeStart = event.isPrimary && photos.length > 1
    ? { id: event.pointerId, x: event.clientX, y: event.clientY }
    : null;
});

frame.addEventListener('pointerup', event => {
  if (swipeStart?.id !== event.pointerId) return;
  const offsetX = event.clientX - swipeStart.x;
  const offsetY = event.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.abs(offsetX) >= 45 && Math.abs(offsetX) > Math.abs(offsetY) * 1.5) {
    showPhoto(currentIndex + (offsetX < 0 ? 1 : -1));
  }
});

frame.addEventListener('pointercancel', () => {
  swipeStart = null;
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    dialog.close();
  }
});
