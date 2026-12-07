// The dialogue box: a named speaker, a typewriter line, click/Enter to
// finish the line, then again to dismiss it.
export function createDialogueBox(box, speakerEl, lineEl) {
  let timer = null;
  let fullText = '';
  let done = false;
  let onDone = null;

  function clearTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function show(speaker, text, instant, callback) {
    clearTimer();
    box.classList.remove('hidden');
    speakerEl.textContent = speaker;
    fullText = text;
    onDone = callback || null;
    if (instant) {
      lineEl.textContent = text;
      done = true;
      return;
    }
    done = false;
    lineEl.textContent = '';
    let i = 0;
    timer = setInterval(() => {
      i += 2;
      lineEl.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearTimer();
        done = true;
      }
    }, 24);
  }

  // Returns true when the box was dismissed by this press.
  function advance() {
    if (box.classList.contains('hidden')) return false;
    if (!done) {
      clearTimer();
      lineEl.textContent = fullText;
      done = true;
      return false;
    }
    hide();
    if (onDone) { const cb = onDone; onDone = null; cb(); }
    return true;
  }

  function hide() {
    clearTimer();
    box.classList.add('hidden');
  }

  function visible() {
    return !box.classList.contains('hidden');
  }

  box.addEventListener('click', advance);
  return { show, advance, hide, visible };
}
