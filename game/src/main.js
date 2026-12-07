// The Last Lantern — wiring: the painted scene, the hotspots, the dialogue,
// the satchel and the puzzle, plus keyboard play and screenshot presets.
import { createScene } from './scene.js';
import { createDialogueBox } from './dialogue.js';
import { createInventory } from './inventory.js';
import { createPuzzle } from './puzzle.js';
import { applyShot } from './shots.js';
import { clickSound } from './audio.js';

const canvas = document.getElementById('scene');
const scene = createScene(canvas);
const dialogue = createDialogueBox(
  document.getElementById('dialogue'),
  document.getElementById('speaker'),
  document.getElementById('line'),
);
const inventory = createInventory(
  document.getElementById('slots'),
  document.getElementById('selected-note'),
  () => clickSound(),
);

let puzzle = null;
let started = false;

function showEnding() {
  document.getElementById('ending-screen').classList.remove('hidden');
}

function begin(instantIntro) {
  if (started) return;
  started = true;
  document.getElementById('title-screen').classList.add('hidden');
  puzzle.start(instantIntro);
}

puzzle = createPuzzle(dialogue, inventory, showEnding);

// Hotspots: mouse click and keyboard (they are real buttons, so Tab + Enter
// work for free); a selected satchel item is used on the hotspot instead.
document.querySelectorAll('.hotspot').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!started) return;
    puzzle.activate(btn.dataset.hotspot, btn);
  });
});

// Begin / play again.
document.getElementById('begin-btn').addEventListener('click', () => {
  clickSound();
  begin(false);
});
document.getElementById('again-btn').addEventListener('click', () => location.reload());

// Keyboard: 1-4 select satchel items, Enter advances dialogue, Esc closes it.
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '4') inventory.selectByIndex(Number(e.key) - 1);
  else if (e.key === 'Enter' && dialogue.visible()) { dialogue.advance(); e.preventDefault(); }
  else if (e.key === 'Escape' && dialogue.visible()) dialogue.hide();
});

// Animation loop: the scene repaints its living bits every frame.
function frame(time) {
  scene.render(puzzle.state, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot presets (?shot=1..4) render a real, reachable game state.
const shot = Number(new URLSearchParams(location.search).get('shot'));
if (shot >= 1 && shot <= 4) {
  applyShot(shot, { puzzle, inventory, dialogue, showEnding, begin });
} else {
  // Touch devices get a hint; desktop players get the title screen.
  if ('ontouchstart' in window) {
    document.getElementById('begin-btn').textContent = 'Begin the evening — tap to play';
  }
}
