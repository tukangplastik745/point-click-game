// The puzzle: one small story in one scene. Rara must light the Last
// Lantern before the procession. It needs oil first, then a match — and
// Mbah Sari remembers everything Rara has already done, so her lines change.
import { clickSound, pickupSound, pourSound, lightSound, softSound } from './audio.js';

export function createPuzzle(dialogue, inventory, onSolved) {
  const state = {
    started: false,
    hasMatches: false,
    hasOil: false,
    lanternOiled: false,
    lanternLit: false,
    talked: 0,
  };

  function say(speaker, text, instant, after) {
    dialogue.show(speaker, text, instant, after);
  }

  function lookLantern() {
    softSound();
    if (state.lanternLit) {
      say('Rara', 'Warm light spills over the whole market. The festival can begin.');
    } else if (state.lanternOiled) {
      say('Rara', 'The wick glistens with oil now. It only needs a spark.');
    } else {
      say('Rara', 'The Last Lantern — the final lantern grandmother ever made. Its wick is dry and dark.');
    }
  }

  function talkMbah() {
    softSound();
    state.talked += 1;
    if (state.lanternLit) {
      say('Mbah Sari', 'There she burns, Rara! Your grandmother would be so proud of you.');
    } else if (state.lanternOiled) {
      say('Mbah Sari', 'Now the match, child. Steady hands — and mind the tassel.');
    } else if (state.hasMatches && state.hasOil) {
      say('Mbah Sari', 'Good, you have both. Oil first, then the match — a dry wick only smokes.');
    } else if (state.talked === 1) {
      say('Mbah Sari', 'Rara, the Last Lantern has gone out, and the procession starts at moonrise. Take the matches and the oil, child — a lantern needs both a drink and a spark.');
    } else {
      say('Mbah Sari', 'The matches are on the counter, and the oil beside them. A lantern needs both a drink and a spark.');
    }
  }

  function takeMatches(hotspotEl) {
    if (state.hasMatches) return;
    state.hasMatches = true;
    inventory.add('matches');
    pickupSound();
    hotspotEl.classList.add('taken');
    say('Rara', 'You take the wooden matchbox. It rattles — three matches left.');
  }

  function takeOil(hotspotEl) {
    if (state.hasOil) return;
    state.hasOil = true;
    inventory.add('oil');
    pickupSound();
    hotspotEl.classList.add('taken');
    say('Rara', 'You take the little bottle of coconut oil, pressed from grandmother’s own palms.');
  }

  function useOnLantern() {
    const sel = inventory.selected;
    if (state.lanternLit) {
      say('Rara', 'The lantern is already burning bright.');
      return;
    }
    if (sel === 'oil') {
      state.lanternOiled = true;
      inventory.clearSelection();
      pourSound();
      say('Rara', 'You tip the oil into the lantern. The wick drinks it in, dark and glossy.');
    } else if (sel === 'matches') {
      if (!state.lanternOiled) {
        clickSound();
        say('Rara', 'The match flares… and dies. The wick is too dry. It needs oil first.');
      } else {
        state.lanternLit = true;
        inventory.clearSelection();
        lightSound();
        say('Mbah Sari', 'There she burns!', false, () => onSolved());
      }
    } else if (sel === 'fan') {
      say('Rara', 'You fan the lantern gently. The wick stirs — but a dry wick cannot catch. It needs oil and a spark.');
    } else if (sel === 'frangipani') {
      say('Rara', 'You tuck the frangipani behind the lantern’s cord, for luck. It still needs oil and a spark.');
    }
  }

  function useOnMbah() {
    const sel = inventory.selected;
    if (sel === 'oil') {
      say('Mbah Sari', 'Mbah Sari laughs: “Not on me, child! The lantern drinks, not me.”');
    } else if (sel === 'matches') {
      say('Mbah Sari', '“Careful with those, Rara. One spark at a time.”');
    } else if (sel === 'fan') {
      say('Mbah Sari', 'You fan Mbah Sari gently. She sighs with relief: “Ahh. Now, the lantern, child.”');
    } else if (sel === 'frangipani') {
      say('Mbah Sari', 'You offer Mbah Sari the frangipani. She tucks it behind her ear and smiles: “For your grandmother, then. Light it well.”');
    }
  }

  function useOnMatchesSpot() {
    say('Rara', 'The matchbox is already in your satchel.');
  }

  function useOnOilSpot() {
    say('Rara', 'The oil bottle is already in your satchel.');
  }

  // A hotspot click: if an inventory item is selected, try to use it there;
  // otherwise look at / talk to / take the thing. Clicking a takeable thing
  // while holding something just takes it.
  function activate(id, hotspotEl) {
    if (!state.started) return;
    if (id === 'matches' && !state.hasMatches) { takeMatches(hotspotEl); return; }
    if (id === 'oil' && !state.hasOil) { takeOil(hotspotEl); return; }
    if (inventory.selected) {
      if (id === 'lantern') useOnLantern();
      else if (id === 'mbah') useOnMbah();
      else if (id === 'matches') useOnMatchesSpot();
      else if (id === 'oil') useOnOilSpot();
      return;
    }
    if (id === 'lantern') lookLantern();
    else if (id === 'mbah') talkMbah();
    else if (id === 'matches') takeMatches(hotspotEl);
    else if (id === 'oil') takeOil(hotspotEl);
  }

  function start(instantIntro) {
    state.started = true;
    say('Mbah Sari', 'Rara, the Last Lantern has gone out, and the procession starts at moonrise. Take the matches and the oil, child — a lantern needs both a drink and a spark.', instantIntro);
    state.talked = 1;
  }

  return { state, activate, start };
}
