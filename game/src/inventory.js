// The satchel: two slots, shown in the inventory strip. An item is used by
// selecting it (click or key 1/2) and then clicking a hotspot.
export const ITEMS = {
  fan: {
    id: 'fan',
    name: 'Woven Fan',
    hint: 'Woven fan in hand — click something to use it on.',
    svg: `<svg viewBox="0 0 48 48" aria-label="Woven fan"><path d="M8 36 Q24 4 40 36 Z" fill="#e8c98a"/><path d="M24 36 L12 20 M24 36 L24 12 M24 36 L36 20" stroke="#8a5a30" stroke-width="2" fill="none"/><rect x="21" y="34" width="6" height="8" rx="2" fill="#8a5a30"/></svg>`,
  },
  frangipani: {
    id: 'frangipani',
    name: 'Frangipani',
    hint: 'Frangipani in hand — click something to use it on.',
    svg: `<svg viewBox="0 0 48 48" aria-label="Frangipani flower"><g fill="#f7f3ea"><ellipse cx="24" cy="12" rx="6" ry="9"/><ellipse cx="24" cy="36" rx="6" ry="9"/><ellipse cx="12" cy="24" rx="9" ry="6"/><ellipse cx="36" cy="24" rx="9" ry="6"/><ellipse cx="15" cy="15" rx="7" ry="7"/><ellipse cx="33" cy="33" rx="7" ry="7"/></g><circle cx="24" cy="24" r="5" fill="#f0a83e"/></svg>`,
  },
  matches: {
    id: 'matches',
    name: 'Matchbox',
    hint: 'Matchbox in hand — click something to use it on.',
    svg: `<svg viewBox="0 0 48 48" aria-label="Matchbox"><rect x="6" y="16" width="36" height="20" rx="3" fill="#a63a3a"/><rect x="6" y="16" width="36" height="7" fill="#f2dfc0"/><rect x="6" y="16" width="36" height="7" fill="#f2dfc0"/><line x1="16" y1="16" x2="11" y2="4" stroke="#e8c98a" stroke-width="3"/><line x1="28" y1="16" x2="33" y2="4" stroke="#e8c98a" stroke-width="3"/><circle cx="11" cy="4" r="3" fill="#c0392b"/><circle cx="33" cy="4" r="3" fill="#c0392b"/></svg>`,
  },
  oil: {
    id: 'oil',
    name: 'Coconut Oil',
    hint: 'Coconut oil in hand — click something to use it on.',
    svg: `<svg viewBox="0 0 48 48" aria-label="Bottle of coconut oil"><rect x="20" y="6" width="8" height="7" fill="#8a5a30"/><rect x="15" y="13" width="18" height="28" rx="9" fill="rgba(240,220,170,0.95)"/><rect x="15" y="26" width="18" height="10" fill="#2e6f6a"/></svg>`,
  },
};

export function createInventory(slotsEl, noteEl, onSelect) {
  // Rara already carries her woven fan and a frangipani in her satchel.
  let owned = [ITEMS.fan, ITEMS.frangipani];
  let selected = null;

  function render() {
    slotsEl.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const item = owned[i];
      const btn = document.createElement('button');
      btn.className = 'slot' + (item ? '' : ' empty') + (item && selected === item.id ? ' selected' : '');
      btn.type = 'button';
      if (item) {
        btn.innerHTML = item.svg;
        btn.setAttribute('aria-label', `${item.name} — press ${i + 1} to select`);
        btn.addEventListener('click', () => select(item.id));
      } else {
        btn.setAttribute('aria-label', 'Empty satchel slot');
        btn.disabled = true;
      }
      slotsEl.appendChild(btn);
    }
    noteEl.textContent = selected ? ITEMS[selected].hint : '';
  }

  function add(id) {
    if (!owned.find((it) => it.id === id)) owned.push(ITEMS[id]);
    render();
  }

  function has(id) {
    return owned.some((it) => it.id === id);
  }

  function select(id) {
    selected = selected === id ? null : id;
    render();
    if (onSelect) onSelect(selected);
  }

  function selectByIndex(i) {
    if (owned[i]) select(owned[i].id);
  }

  function clearSelection() {
    selected = null;
    render();
  }

  function list() {
    return owned.map((it) => it.id);
  }

  render();
  return { add, has, select, selectByIndex, clearSelection, list, get selected() { return selected; } };
}
