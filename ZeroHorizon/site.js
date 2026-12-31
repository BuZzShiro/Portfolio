const project = document.querySelector('#zero-horizon');
const one = (selector, element = project) => element.querySelector(selector);
const all = selector => [...project.querySelectorAll(selector)];
const viewer = one('dialog');
const images = all('.shot img');
const current = one('#selected');
const phone = matchMedia('(max-width:680px) and (orientation: portrait)');
const titles = ['Serpent over the reactor','The squadron','Starfighters','Fleet defence'];
let position = 0;
function selectArt(index) {
  position = (index + images.length) % images.length;
  const shot = images[position];
  current.src = shot.getAttribute('src');
  current.alt = shot.alt;
  one('figcaption', viewer).textContent = titles[position];
  one('.count').textContent = String(position + 1).padStart(2, '0') + ' / 04';
}
all('[data-index]').forEach(button => {
  if (button.classList.contains('shot')) {
    button.insertAdjacentHTML('beforeend','<span class="icon-btn" aria-hidden="true"><svg><use href="#expand"></use></svg></span>');
  }
  button.onclick = () => {
    selectArt(button.classList.contains('enlarge') && phone.matches ? 1 : Number(button.dataset.index));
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
const links = all('.project-links a');
const sections = links.map(a => one(a.hash));
function trackSection(){
  let n = sections.filter(s => s.getBoundingClientRect().top <= innerHeight*.32).length - 1;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight-4) n=links.length-1;
  links.forEach((a,i) => {
    if(i===Math.max(n,0)) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',trackSection,{passive:true});
addEventListener('resize',trackSection);
trackSection();

// This demonstration is self-contained. It never reads a player's game or save.
const flight = one('.flight');
const collapse = one('.tower-toggle');
const sizes = all('.tower-options button');
let lastSize = 'full';
function selectSize(size){
  if(size !== 'hidden') lastSize = size;
  flight.dataset.size = size;
  sizes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
  const visible = size !== 'hidden';
  collapse.setAttribute('aria-expanded', String(visible));
  collapse.setAttribute('aria-label', visible ? 'Hide tower menu' : 'Show tower menu');
  collapse.textContent = visible ? '−' : '+';
}
sizes.forEach(b => b.onclick = () => selectSize(b.dataset.size));
collapse.onclick = () => selectSize(flight.dataset.size === 'hidden' ? lastSize : 'hidden');
const mapSwitch = one('.map-switch');
mapSwitch.onclick = () => {
  const hidden = flight.classList.toggle('map-off');
  mapSwitch.setAttribute('aria-pressed', String(!hidden));
};

// Use the featured tile as the source for the overview action, too.
// The links still open on YouTube without scripting or an embedded player.
const cinema = one('.cinema');
const screenArea = one('.film');
const trailerTiles = all('.trailer-tile');
const feature = one('.watch-feature');
function playTrailer(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !cinema.showModal) return;
  event.preventDefault();
  const tile = event.currentTarget === feature ? trailerTiles[0] : event.currentTarget;
  const title = 'Zero Horizon – ' + one('.trailer-name', tile).textContent;
  one('#trailer-title').textContent = title;
  one('.on-youtube').href = tile.href;
  // Only fetch video after an explicit play action. Keep YouTube as a separate option.
  const player = document.createElement('video');
  player.controls = true;
  player.playsInline = true;
  player.setAttribute('aria-label', title);
  player.poster = one('img', tile).src;
  player.src = tile.dataset.src;
  player.addEventListener('error', () => {
    screenArea.textContent = 'This browser couldn’t load the trailer. Try the YouTube link below.';
  }, {once:true});
  screenArea.replaceChildren(player);
  cinema.showModal();
  player.play().catch(() => { /* Native controls remain available if autoplay is disabled. */ });
}
[feature, ...trailerTiles].forEach(link => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', playTrailer);
});
one('button', cinema).onclick = () => cinema.close();
cinema.addEventListener('click', e => { if (e.target === cinema) cinema.close(); });
cinema.addEventListener('close', () => {
  const player = one('video', screenArea);
  if (player) {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  screenArea.replaceChildren();
});
