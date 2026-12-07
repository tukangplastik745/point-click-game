// Screenshot presets: deterministic states of the game, reached through the
// game's own code, so each screenshot is a real render of a state a player
// can actually reach. ?shot=1 is the cover: the satchel already holds Rara's
// fan and frangipani, Mbah Sari speaking, the lantern still unlit, all four
// hotspots labelled.
export function applyShot(n, game) {
  const { puzzle, inventory, dialogue, showEnding } = game;
  const s = puzzle.state;
  game.begin(true);
  if (n === 1) {
    // Cover: starting satchel, Mbah Sari's opening line, everything clickable.
    dialogue.show('Mbah Sari', 'Rara, the Last Lantern has gone out, and the procession starts at moonrise. Take the matches and the oil, child — a lantern needs both a drink and a spark.', true);
  } else if (n === 2) {
    // Mid-talk: the matchbox collected, a different line — examining the lantern.
    s.hasMatches = true;
    inventory.add('matches');
    document.getElementById('hs-matches').classList.add('taken');
    dialogue.show('Rara', 'The Last Lantern — the final lantern grandmother ever made. Its wick is dry and dark.', true);
  } else if (n === 3) {
    // The oil is in: both counter items held, oil selected, the wick glistening.
    s.hasMatches = true;
    s.hasOil = true;
    s.lanternOiled = true;
    inventory.add('matches');
    inventory.add('oil');
    inventory.select('oil');
    document.getElementById('hs-matches').classList.add('taken');
    document.getElementById('hs-oil').classList.add('taken');
    dialogue.show('Rara', 'You tip the oil into the lantern. The wick drinks it in, dark and glossy.', true);
  } else if (n === 4) {
    // The ending: the lantern lit, fireflies rising, the festival begun.
    s.hasMatches = true;
    s.hasOil = true;
    s.lanternOiled = true;
    s.lanternLit = true;
    inventory.add('matches');
    inventory.add('oil');
    document.getElementById('hs-matches').classList.add('taken');
    document.getElementById('hs-oil').classList.add('taken');
    dialogue.hide();
    showEnding();
  }
}
