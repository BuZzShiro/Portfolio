(() => {
  const project = document.querySelector('#zero-horizon') || document.querySelector('.RenderMain');
  const viewer = document.createElement('dialog');
  viewer.className = 'art-viewer';
  viewer.setAttribute('aria-label', 'Artwork viewer');
  viewer.innerHTML = `
    <button class="close" aria-label="Close gallery"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19"/></svg></button>
    <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
    <div class="viewer-nav">
      <button aria-label="Previous artwork"><svg viewBox="0 0 24 24"><path d="m14.5 5-7 7 7 7"/></svg></button>
      <span class="count"></span>
      <button aria-label="Next artwork"><svg viewBox="0 0 24 24"><path d="m9.5 5 7 7-7 7"/></svg></button>
    </div>`;
  document.body.append(viewer);
  const one = selector => viewer.querySelector(selector);
  const artwork = [...project.querySelectorAll('#gallery .shot img, .RenderLink img')];
  const gameplay = [...project.querySelectorAll('#gameplay .shot img')];
  let images = artwork;
  const current = one('img');
  const phone = matchMedia('(max-width:680px) and (orientation: portrait)');
  let position = 0;
  function selectArt(index) {
    position = (index + images.length) % images.length;
    const shot = images[position];
    const button = shot.closest('button');
    current.src = shot.src;
    current.alt = shot.alt;
    one('figcaption').textContent = button.dataset.title || button.getAttribute('aria-label').replace(/^Expand: /, '');
    if (button.dataset.render) {
      current.alt = button.dataset.description || shot.alt;
      // Show the cached tile immediately. Only swap in a decoded image if still selected.
      const full = new Image();
      full.src = 'Images/Renders/' + button.dataset.render;
      full.decode().then(() => {
        if (images[position] === shot && viewer.open) current.src = full.src;
      }).catch(() => { /* Keep the preview if the full image is unavailable. */ });
    }
    one('.count').textContent = String(position + 1).padStart(2, '0') + ' / ' + String(images.length).padStart(2, '0');
  }
  project.querySelectorAll('[data-index], .RenderLink').forEach((button, index) => {
    if (button.classList.contains('shot')) {
      button.insertAdjacentHTML('beforeend','<span class="icon-btn" aria-hidden="true"><svg><use href="#expand"></use></svg></span>');
    }
    button.onclick = () => {
      const isGameplay = button.closest('#gameplay');
      images = isGameplay ? gameplay : artwork;
      viewer.setAttribute('aria-label', isGameplay ? 'Gameplay viewer' : 'Artwork viewer');
      selectArt(button.classList.contains('enlarge') && phone.matches ? 1 : Number(button.dataset.index ?? index));
      viewer.showModal();
    };
  });
  one('.close').onclick = () => viewer.close();
  one('.viewer-nav button:first-child').onclick = () => selectArt(position - 1);
  one('.viewer-nav button:last-child').onclick = () => selectArt(position + 1);
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') selectArt(position - 1);
    if (e.key === 'ArrowRight') selectArt(position + 1);
  });
  viewer.onclick = e => { if(e.target === viewer) viewer.close() };
  let start;
  viewer.addEventListener('touchstart', e => {start = e.touches[0].clientX}, {passive:true});
  viewer.addEventListener('touchend', e => {
    const diff = start - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 60 && e.changedTouches.length === 1) selectArt(position + Math.sign(diff));
  }, {passive:true});
})();
