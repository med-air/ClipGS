const orbit = document.querySelector('#orbit');
const player = document.querySelector('.player');
const play = document.querySelector('#play');
const timeline = document.querySelector('#timeline');
const height = document.querySelector('#height');
const names = [...document.querySelectorAll('.names span')];
let scene = 0;

function changeScene(step) {
  scene = (scene + step + names.length) % names.length;
  player.style.setProperty('--shift', (-100 * scene / names.length) + '%');
  document.querySelector('#scene').textContent = names[scene].textContent;
}

document.querySelector('#previous').onclick = () => changeScene(-1);
document.querySelector('#next').onclick = () => changeScene(1);

// The 200-frame orbit was rendered at 20 fps with two clipping cycles.
function updateFrame() {
  const frame = Math.min(199, Math.floor(orbit.currentTime * 20));
  timeline.value = frame;
  const z = 1.22 + 0.64 * Math.cos(4 * Math.PI * frame / 200 + 1.14);
  height.textContent = z.toFixed(2);
}

function updateButton() {
  play.setAttribute('aria-label', orbit.paused ? 'Play animation' : 'Pause animation');
  play.querySelector('path').setAttribute('d', orbit.paused
    ? 'M6 3v18l15-9z' : 'M5 3h5v18H5zM14 3h5v18h-5z');
}

play.onclick = () => orbit.paused ? orbit.play().catch(updateButton) : orbit.pause();
orbit.onplay = updateButton;
orbit.onpause = updateButton;
orbit.onseeked = updateFrame;
timeline.oninput = () => {
  orbit.pause();
  orbit.currentTime = timeline.valueAsNumber / 20;
  updateFrame();
};
if (orbit.requestVideoFrameCallback) {
  function tick() {
    updateFrame();
    orbit.requestVideoFrameCallback(tick);
  }
  orbit.requestVideoFrameCallback(tick);
} else {
  orbit.ontimeupdate = updateFrame;
}
orbit.controls = false;
player.classList.add('ready');
player.querySelectorAll('[hidden]').forEach(el => { el.hidden = false; });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  orbit.play().catch(updateButton);
}

const comparison = document.querySelector('#comparison');
document.querySelectorAll('.choices a').forEach(link => {
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector('.choices [aria-current]').removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    comparison.removeAttribute('poster');
    comparison.setAttribute('aria-label', link.textContent + ' comparison');
    if (comparison.src !== link.href) comparison.src = link.href;
    comparison.play().catch(() => { /* The native controls remain available. */ });
  };
});

const copy = document.querySelector('#copy');
copy.hidden = false;
copy.onclick = async () => {
  const citation = document.querySelector('pre code');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copy.textContent = 'Selected for copying';
  }
  setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2200);
};
