/* ===== Sidebar toggle ===== */
const toggleBtn = document.getElementById('toggleBtn');
const sidebar   = document.getElementById('sidebar');
const backdrop  = document.getElementById('backdrop');
const isDesktop = window.matchMedia('(min-width: 769px)');

// Desktop: sidebar starts open, toggle collapses it (body.sidebar-closed)
// Mobile:  sidebar starts hidden, toggle slides it in (.open)
function isSidebarOpen() {
  return isDesktop.matches
    ? !document.body.classList.contains('sidebar-closed')
    : sidebar.classList.contains('open');
}

function setSidebar(open) {
  if (isDesktop.matches) {
    document.body.classList.toggle('sidebar-closed', !open);
  } else {
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
  }
  toggleBtn.setAttribute('aria-expanded', String(open));
}

toggleBtn.addEventListener('click', () => setSidebar(!isSidebarOpen()));
backdrop.addEventListener('click', () => setSidebar(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !isDesktop.matches) setSidebar(false);
});

// Reset cleanly when resizing across the desktop/mobile breakpoint
isDesktop.addEventListener('change', () => {
  sidebar.classList.remove('open');
  backdrop.classList.remove('show');
  document.body.classList.remove('sidebar-closed');
  toggleBtn.setAttribute('aria-expanded', String(isDesktop.matches));
});
toggleBtn.setAttribute('aria-expanded', String(isDesktop.matches));

/* ===== Instant click sound ===== */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let clickBuffer = null;

// Pre-decode the audio file into memory on page load
fetch('sounds/click.ogg')
  .then(response => response.arrayBuffer())
  .then(data => audioCtx.decodeAudioData(data))
  .then(buffer => { clickBuffer = buffer; })
  .catch(() => { /* no sound file found: buttons just stay silent */ });

function playInstantClick() {
  if (!clickBuffer) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const source = audioCtx.createBufferSource();
  source.buffer = clickBuffer;
  source.connect(audioCtx.destination);
  source.start(0);
}

// 'pointerdown' fires the instant the button is pressed
document.querySelectorAll('.mc-button').forEach(button => {
  button.addEventListener('pointerdown', playInstantClick);
});
