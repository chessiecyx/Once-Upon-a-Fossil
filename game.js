const get = id => document.getElementById(id);
const game = get('game');
const scene = get('scene');
const ctx = scene.getContext('2d');
const mask = document.createElement('canvas');
const soil = mask.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const images = {};
const dialogue = get('dialogue');
dialogue.querySelector('img').src = 'assets/' + encodeURIComponent(config.assets.portrait[0]);
const dig = get('dig');
const pickup = get('pickup');
const quiz = get('quiz');
const confirm = get('confirm');
const answers = {};
const particles = [];
let state = 'loading';
let progress = 0, checkpoint = 0, held = null, motion = 0;
let lines, lineIndex, typedAt, showingAll, afterDialogue;
let hypothesis, transitionAt, lastFrame, viewport, maskDirty = true;
const nextIndicator = dialogue.querySelector('.next');
const { excavation, exposure, deviceSoil } = config;
const [width, height] = config.reference;
// The excavation field is in world coordinates and survives layout changes.
const fieldX = -600, fieldY = -400;
const columns = Math.ceil((width - 2 * fieldX) / excavation.cell);
const rows = Math.ceil((height - 2 * fieldY) / excavation.cell);
const field = document.createElement('canvas');
field.width = columns;
field.height = rows;
const fieldContext = field.getContext('2d', { willReadFrequently: true });
const pixels = fieldContext.createImageData(columns, rows);
const depth = new Float32Array(columns * rows);
const protection = new Float32Array(depth.length);
const protectedCells = [];
let protectionRemaining = 0, deviceStartingSoil = 0;
let weights, total = 0, cleared = 0, cleanup = 0;
let pointer = { x: exposure.x, y: exposure.y };
let workPoint = { ...pointer };
let sharedArmOffsetX = 0;
let previousStamp;
let disturbed = false;
for (const event of ['contextmenu', 'dragstart', 'selectstart']) {
  game.addEventListener(event, e => e.preventDefault());
}

const intro = get('intro');
const passage = get('passage');
let passageIndex = 0, passageTimer, passageFade, passageLeaving = false;
const duration = ms => reduced.matches ? 0 : ms;
const ease = fraction => fraction * fraction * (3 - 2 * fraction);

for (const [name, value] of Object.entries({
  'reveal-ms': config.opening.revealMs,
  'dialogue-ms': config.ui.dialogueMs, 'hint-ms': config.ui.hintMs,
  'quiz-ms': config.ui.quizMs, 'focus-ms': config.focus.durationMs, 'press-ms': config.ui.pressMs
})) document.body.style.setProperty('--' + name, value + 'ms');

function fadePassage(from, to) {
  passageFade?.cancel();
  passage.style.opacity = String(to);
  const ms = duration(config.opening.fadeMs);
  passageFade = ms ? passage.animate([{ opacity: from }, { opacity: to }], {
    duration: ms, easing: 'ease-in-out'
  }) : null;
  return passageFade;
}

function showPassage() {
  const [text, length] = config.opening.passages[passageIndex];
  passage.textContent = text;
  passage.hidden = false;
  passageLeaving = false;
  fadePassage(0, 1);
  passageTimer = setTimeout(advanceOpening, length - duration(config.opening.fadeMs));
}

async function advanceOpening() {
  if (state !== 'intro' || passageLeaving) return;
  passageLeaving = true;
  clearTimeout(passageTimer);
  await fadePassage(Number(getComputedStyle(passage).opacity), 0)?.finished;
  passage.hidden = true;
  passage.textContent = '';

  if (++passageIndex < config.opening.passages.length) {
    if (reduced.matches) showPassage();
    else {
      // Let the empty black frame paint before starting the inter-passage pause.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setTimeout(showPassage, config.opening.gapMs);
      }));
    }
    return;
  }
  change('revealing');
  intro.classList.add('revealing');
  document.body.classList.remove('opening');
  setTimeout(() => {
    intro.hidden = true;
    speak(story[0].lines, allowDig);
  }, duration(config.opening.revealMs));
}

function beginOpening() {
  change('intro');
  intro.focus({ preventScroll: true });
  showPassage();
}

intro.addEventListener('click', advanceOpening);
intro.addEventListener('keydown', event => {
  if (event.repeat && ['Space', 'Enter'].includes(event.code)) event.preventDefault();
});

class FocusView {
  constructor(element, settings) {
    this.element = element;
    this.settings = settings;
    this.shade = element.querySelector('div');
    this.canvas = element.querySelector('canvas');
    this.context = this.canvas.getContext('2d');
  }

  get region() {
    const [x, y, w, h] = this.target.region;
    if (!this.target.centerOnDevice) return [x, y, w, h];
    const center = deviceCenter();
    return [center.x - w / 2, center.y - h / 2, w, h];
  }

  sourceBox() {
    const [x, y, w, h] = this.region;
    return this.box(x + viewport.ox, y + viewport.oy, w, h);
  }

  box(left, top, width, height) {
    return { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' };
  }

  moveTo(destination, start) {
    if (!start) {
      const { left, top, width, height } = getComputedStyle(this.canvas);
      start = { left, top, width, height };
    }
    this.movement?.cancel();
    Object.assign(this.canvas.style, destination);
    const ms = duration(this.settings.durationMs);
    if (!ms) return;
    this.movement = this.canvas.animate([start, destination], {
      duration: ms, easing: 'ease-in-out'
    });
  }

  show(name) {
    clearTimeout(this.closeTimer);
    this.target = typeof name === 'string' ? this.settings[name] : name;
    this.closing = false;
    this.element.classList.add('visible');
    this.fit(false, this.sourceBox());
  }

  fit(inQuiz, start) {
    this.inQuiz = inQuiz;
    if (this.closing) {
      this.moveTo(this.sourceBox());
      return;
    }
    const [, , w, h] = this.region;
    const zoom = inQuiz ? this.target.quizZoom : this.target.zoom;
    const [baseX, baseY] = inQuiz ? this.settings.quizCenter : this.target.center ?? this.settings.dialogueCenter;
    const cx = baseX + viewport.ox;
    const cy = baseY + (viewport.h - height) * config.layout.focusVerticalAnchor;
    const wide = w * zoom, tall = h * zoom;
    this.moveTo(this.box(cx - wide / 2, cy - tall / 2, wide, tall), start);
    this.shade.style.opacity = inQuiz ? this.settings.quizDim : this.settings.dim;
  }

  hide() {
    this.closing = true;
    this.moveTo(this.sourceBox());
    this.element.classList.remove('visible');
    this.shade.style.opacity = 0;
    // Keep the live crop in sync with the stage throughout the return animation.
    this.closeTimer = setTimeout(() => { this.target = null; }, duration(this.settings.durationMs));
  }

  draw(source, ratio) {
    if (!this.target) return;
    const [x, y, w, h] = this.region;
    const pixelWidth = Math.round(w * ratio), pixelHeight = Math.round(h * ratio);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.context.drawImage(source, (x + viewport.ox) * ratio, (y + viewport.oy) * ratio, w * ratio, h * ratio,
      0, 0, this.canvas.width, this.canvas.height);
  }
}

const focusView = new FocusView(get('focus'), config.focus);
const courtPeerFocus = new FocusView(get('court-peer-focus'), { ...config.focus, dim: 0 });

function change(next) {
  state = next;
  held = null;
  dig.classList.remove('active');
  document.body.dataset.state = next;
}

function speak(entries, done) {
  change('dialogue');
  lines = entries;
  lineIndex = 0;
  afterDialogue = done;
  dialogue.classList.remove('closing');
  dialogue.hidden = false;
  showLine();
  dialogue.focus({ preventScroll: true });
}

function showLine() {
  const [name, sentence] = lines[lineIndex];
  if (chapterTwo) {
    const showingTail = chapterTwo.sceneFiveTail && focusView.target === chapterTwo.sceneFiveTail;
    chapterTwo.actor.speaking = (name === 'Stegosaurus' || chapterTwo.farewellFacing) && !showingTail && !chapterTwo.sideDialogue;
    if (chapterTwo.sceneNumber === 5) chapterTwo.sceneFiveLine();
    if (chapterTwo.sceneNumber === 8) chapterTwo.sceneEightLine(name);
    if (chapterTwo.sceneNumber === 10) chapterTwo.sceneTenLine(name);
    if (chapterTwo.sceneNumber === 11) chapterTwo.sceneElevenLine(name);
    if (chapterTwo.sceneNumber === 13 && name !== 'Stegosaurus' && !chapterTwo.farewellDeparture) {
      chapterTwo.roamMotion.limit = chapterTwo.actor.x + 1800;
    }
    if (chapterTwo.hipFocus && focusView.target === chapterTwo.hipFocus && name === 'You') {
      chapterTwo.anatomyPulseAt = performance.now();
    }
    chapterTwo.actor.speechStarted = performance.now();
  }
  dialogue.classList.toggle('you', name === 'You' || name === 'You & Colleague');
  dialogue.querySelector('img').src = name === 'Stegosaurus' && chapterTwo?.headshot
    ? chapterTwo.headshot : name === 'Allosaurus (Thinking)' && chapterTwo ? chapterTwo.allosaurusPortrait : name === 'Diplodocus' && chapterTwo ? chapterTwo.diplodocusPortrait : images.portrait.src;
  get('speaker').textContent = name;
  dialogue.setAttribute('aria-label', name + '. ' + sentence + ' Continue');
  get('announcement').textContent = name + '. ' + sentence;
  typedAt = performance.now();
  showingAll = reduced.matches;
  get('line').textContent = showingAll ? sentence : '';
  nextIndicator.classList.toggle('ready', showingAll);
}

for (const button of [dialogue, pickup]) {
  button.addEventListener('keydown', event => {
    if (event.repeat && ['Space', 'Enter'].includes(event.code)) event.preventDefault();
  });
}

let pointerStartedInDialogue = false;
window.addEventListener('keydown', () => game.classList.add('using-keyboard'));
game.addEventListener('pointerdown', () => {
  game.classList.remove('using-keyboard');
  pointerStartedInDialogue = state === 'dialogue';
}, { capture: true });

game.addEventListener('click', event => {
  const fromDialogue = pointerStartedInDialogue;
  pointerStartedInDialogue = false;
  if (state !== 'dialogue' || (event.detail > 0 && !fromDialogue)) return;
  const sentence = lines[lineIndex][1];
  if (get('line').textContent !== sentence) {
    showingAll = true;
    get('line').textContent = sentence;
    nextIndicator.classList.add('ready');
    return;
  }
  if (++lineIndex < lines.length) showLine();
  else {
    if (chapterTwo && !chapterTwo.holdSpeech) chapterTwo.actor.speaking = false;
    change('dialogueClosing');
    dialogue.classList.add('closing');
    setTimeout(() => {
      dialogue.hidden = true;
      afterDialogue();
    }, duration(config.ui.dialogueMs));
  }
});

function allowDig() {
  change('dig');
  dig.hidden = false;
  get('meter').classList.remove('concealed');
  dig.focus({ preventScroll: true });
}

function startDig(kind) {
  if (held !== null || (state !== 'dig' && state !== 'deviceDig')) return;
  if (state === 'deviceDig' && !nearDevice(pointer)) return;
  held = kind;
  previousStamp = { ...pointer };
  dig.classList.add('started');
  lastFrame = performance.now();
  dig.classList.add('active');
}

function stopDig() {
  held = null;
  dig.classList.remove('active');
}

function updatePointer(event) {
  const rect = game.getBoundingClientRect();
  pointer = {
    x: Math.max(0, Math.min(viewport.w, (event.clientX - rect.left) * viewport.w / rect.width)) - viewport.ox,
    y: Math.max(0, Math.min(viewport.h, (event.clientY - rect.top) * viewport.h / rect.height)) - viewport.oy
  };
}
dig.addEventListener('pointermove', event => {
  if (held === event.pointerId) updatePointer(event);
});

dig.addEventListener('pointerdown', event => {
  if (event.button !== 0 || held !== null || document.body.classList.contains('compact')) return;
  event.preventDefault();
  updatePointer(event);
  dig.setPointerCapture(event.pointerId);
  startDig(event.pointerId);
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  dig.addEventListener(event, e => {
    if (held === e.pointerId) stopDig();
  });
}
dig.addEventListener('keydown', event => {
  if (!['Space', 'Enter'].includes(event.code)) return;
  event.preventDefault();
  if (!event.repeat) {
    if (held === null) pointer = state === 'deviceDig' ? deviceCenter() : nextKeyboardSite();
    startDig(event.code);
  }
});
window.addEventListener('keyup', event => {
  if (held === event.code) stopDig();
});
window.addEventListener('blur', stopDig);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopDig();
});

function atCheckpoint() {
  motion = 0;
  const sceneIndex = ++checkpoint;
  dig.hidden = true;
  speak(story[sceneIndex].lines, sceneIndex === 3 ? () => introduceQuiz(4) : allowDig);
}

function introduceQuiz(index) {
  focusView.show(index === 4 ? 'plates' : 'tail');
  speak(story[index].lines, () => ask(index));
}

function ask(index) {
  change('quiz');
  focusView.fit(true);
  hypothesis = index;
  const entry = story[index];
  get('question').textContent = entry.question;
  get('hypothesis-multiple-hint').hidden = !entry.multiple;
  get('options').replaceChildren(...entry.options.map((option, i) => createQuizOption(option, i, 'hypothesis', entry.multiple)));
  confirm.disabled = true;
  quiz.classList.remove('closing');
  quiz.hidden = false;
  quiz.querySelector('input').focus({ preventScroll: true });
}

quiz.addEventListener('change', () => { confirm.disabled = !quiz.querySelector('input:checked'); });
quiz.addEventListener('submit', event => {
  event.preventDefault();
  if (state !== 'quiz') return;
  const entry = story[hypothesis];
  const selection = readQuizSelection(quiz, 'hypothesis', entry.multiple);
  if (!selection?.length) return;
  const key = hypothesis === 4 ? 'plates' : 'tail';
  answers[key] = selection;
  try {
    localStorage.setItem(config.storageKey, JSON.stringify(answers));
  } catch (error) {
    console.warn('Hypotheses could not be saved in this browser.', error);
  }
  const guesses = entry.multiple ? selection.map(letter => entry.guesses['ABCD'.indexOf(letter)]) : [];
  const reply = entry.multiple
    ? 'But my guess is that the plates helped ' + new Intl.ListFormat('en').format(guesses) + '.'
    : entry.replies['ABCD'.indexOf(selection)];
  change('quizClosing');
  quiz.classList.add('closing');
  focusView.hide();
  setTimeout(() => {
    quiz.hidden = true;
    speak([['You', reply]],
      hypothesis === 4 ? () => introduceQuiz(5) : introduceDevice);
  }, duration(config.ui.quizMs));
});

function deviceCenter() {
  const [, x, y, w] = config.assets.device;
  return { x: x + w / 2, y: y + w * images.device.height / images.device.width / 2 };
}

function nearDevice(point) {
  const center = deviceCenter();
  return Math.hypot(point.x - center.x, point.y - center.y) <= deviceSoil.targetRadius;
}

function afterFocus(done) {
  change('focusClosing');
  focusView.hide();
  setTimeout(done, duration(config.focus.durationMs));
}

function introduceDevice() {
  focusView.show('device');
  speak(story[6].lines, () => afterFocus(() => {
    change('deviceDig');
    deviceStartingSoil = protectionRemaining;
    showProgress(0);
    get('meter').classList.remove('concealed');
    dig.hidden = false;
    dig.focus({ preventScroll: true });
  }));
}

function revealDevice() {
  motion = 0;
  dig.hidden = true;
  focusView.show('device');
  speak(story[6].revealed, () => afterFocus(() => {
    change('pickup');
    pickup.hidden = false;
    pickup.focus({ preventScroll: true });
  }));
}

pickup.addEventListener('click', () => {
  if (state !== 'pickup') return;
  change('stow');
  pickup.hidden = true;
  transitionAt = performance.now();
});

function measure() {
  const compact = innerWidth / innerHeight < config.layout.minAspect;
  document.body.classList.toggle('compact', compact);
  if (compact) stopDig();
  else if (state === 'introWaiting') beginOpening();
  const scale = Math.min(innerWidth / width, innerHeight / height);
  const w = innerWidth / scale, h = innerHeight / scale;
  const ratio = Math.min(devicePixelRatio || 1, 2) * scale;
  const ox = (w - width) / 2, oy = (h - height) * config.layout.worldVerticalAnchor;
  viewport = { ratio, w, h, ox, oy, bottom: h - oy };
  Object.assign(game.style, { width: w + 'px', height: h + 'px' });
  game.style.setProperty('--stage-scale', scale);
  for (const canvas of [scene, mask]) {
    canvas.width = Math.ceil(innerWidth * Math.min(devicePixelRatio || 1, 2));
    canvas.height = Math.ceil(innerHeight * Math.min(devicePixelRatio || 1, 2));
  }
  const center = deviceCenter();
  const hitSize = 64;
  Object.assign(pickup.style, {
    left: center.x + ox - hitSize / 2 + 'px', top: center.y + oy - hitSize / 2 + 'px',
    width: hitSize + 'px', height: hitSize + 'px'
  });
  const guideSize = deviceSoil.brushRadius * 1.25;
  Object.assign(get('device-guide').style, {
    left: center.x + ox - guideSize / 2 + 'px', top: center.y + oy - guideSize / 2 + 'px',
    width: guideSize + 'px', height: guideSize + 'px'
  });
  const meter = config.progressBar;
  Object.assign(get('meter').style, { left: meter.x + ox + 'px', top: meter.y + 'px', width: meter.width + 'px' });
  get('track').style.height = meter.trackHeight + 'px';
  // Snout and distal tail tip measured in the 1658 × 682 fossil artwork.
  const fossilLength = config.assets.fossil[3] * Math.hypot(1654 - 3, 410 - 421) / 1658;
  get('fossil-scale').style.width = fossilLength / 5.6 * 2 + 'px';
  if (chapterTwo?.courtFocus && focusView.target === chapterTwo.courtFocus[0]) chapterTwo.positionCourtFocus();
  if (focusView.target) focusView.fit(focusView.inQuiz);
  if (courtPeerFocus.target) courtPeerFocus.fit(false);
  maskDirty = true;
}

function referenceTransform(context) {
  const { ratio, ox, oy } = viewport;
  context.setTransform(ratio, 0, 0, ratio, ox * ratio, oy * ratio);
}

function ground(context) {
  const art = images.soil;
  const scale = Math.max(viewport.w / art.width, viewport.h / art.height);
  const w = art.width * scale, h = art.height * scale;
  referenceTransform(context);
  context.drawImage(art, (viewport.w - w) / 2 - viewport.ox, (viewport.h - h) / 2 - viewport.oy, w, h);
}

function sprite(name, xOffset = 0, yOffset = 0, angle = 0, zoom = 1, glow = 0) {
  const [, x, y, width, rotation] = config.assets[name];
  const art = images[name], height = width * art.height / art.width;
  ctx.save();
  ctx.translate(x + xOffset + width / 2, y + yOffset + height * .65);
  ctx.rotate(rotation + angle);
  ctx.scale(zoom, zoom);
  if (glow) {
    ctx.shadowBlur = glow;
    ctx.shadowColor = '#9eeaff';
  }
  ctx.drawImage(art, -width / 2, -height * .65, width, height);
  ctx.restore();
}

// The same persistent coverage field drives both the visible soil and progress.
function prepareField(art = images.fossil) {
  const cell = excavation.cell;
  fieldContext.save();
  fieldContext.scale(1 / cell, 1 / cell);
  fieldContext.translate(-fieldX, -fieldY);
  const [x, y, w, h] = excavation.bounds;
  fieldContext.beginPath();
  fieldContext.rect(x, y, w, h);
  fieldContext.clip();
  const [, left, top, size, rotation] = config.assets.fossil;
  const tall = size * art.height / art.width;
  fieldContext.translate(left + size / 2, top + tall * .65);
  fieldContext.rotate(rotation);
  fieldContext.drawImage(art, -size / 2, -tall * .65, size, tall);
  fieldContext.restore();
  prepareDeviceSoil();
  const alpha = fieldContext.getImageData(0, 0, columns, rows).data;
  weights = new Float32Array(depth.length);
  stamp(exposure, exposure.radius, 2, false);
  for (let i = 0; i < weights.length; i++) {
    weights[i] = alpha[i * 4 + 3] / 255;
    total += weights[i] * Math.max(0, 1 - protection[i] - depth[i]);
  }
}

function prepareDeviceSoil() {
  const { cell } = excavation;
  const [, x, y, w] = config.assets.device;
  const h = w * images.device.height / images.device.width;
  const { opacity, padding, lip, feather } = deviceSoil;
  for (let row = Math.floor((y - padding - fieldY) / cell); row <= Math.ceil((y + h + padding - fieldY) / cell); row++) {
    for (let col = Math.floor((x - padding - fieldX) / cell); col <= Math.ceil((x + w + padding - fieldX) / cell); col++) {
      const dx = fieldX + (col + .5) * cell - x;
      const dy = fieldY + (row + .5) * cell - y;
      const rim = h * lip + dx * .28 + 4 * Math.sin(dx * .24) + 2 * Math.cos(dx * .51);
      const margin = Math.min(padding + dx, w + padding - dx, padding + dy, rim - dy);
      const alpha = opacity * ease(Math.max(0, Math.min(1, margin / feather)));
      if (alpha === 0) continue;
      const i = row * columns + col;
      protection[i] = alpha;
      protectedCells.push({ i, x: x + dx, y: y + dy });
      protectionRemaining += protection[i];
    }
  }
}

function clearDeviceSoil(dt) {
  if (!nearDevice(pointer)) return false;
  let changed = false;
  for (const { i, x, y } of protectedCells) {
    const distance = Math.hypot(x - pointer.x, y - pointer.y);
    const falloff = ease(Math.max(0, Math.min(1, (1 - distance / deviceSoil.brushRadius) * 2.8)));
    const amount = dt / 1000 * deviceSoil.opacityPerSecond * falloff / deviceSoil.thickness;
    const next = Math.max(0, protection[i] - amount);
    if (next === protection[i]) continue;
    protectionRemaining -= protection[i] - next;
    protection[i] = next;
    changed = true;
  }
  maskDirty ||= changed;
  if (protectionRemaining < .01) {
    for (const { i } of protectedCells) protection[i] = 0;
    protectionRemaining = 0;
    change('deviceComplete');
    dig.hidden = true;
    showProgress(1);
    setTimeout(() => {
      get('meter').classList.add('concealed');
      setTimeout(revealDevice, duration(config.ui.hintMs));
    }, config.progressBar.deviceCompleteHoldMs);
  } else if (changed) {
    showProgress(1 - protectionRemaining / deviceStartingSoil);
  }
  return changed;
}

function stamp(point, radius, amount, count = true) {
  const { cell } = excavation;
  const extent = radius * 1.14;
  let changed = false;
  for (let y = Math.max(0, Math.floor((point.y - extent - fieldY) / cell)); y < Math.min(rows, Math.ceil((point.y + extent - fieldY) / cell)); y++) {
    for (let x = Math.max(0, Math.floor((point.x - extent - fieldX) / cell)); x < Math.min(columns, Math.ceil((point.x + extent - fieldX) / cell)); x++) {
      const i = y * columns + x;
      const available = 1 - protection[i] - depth[i];
      if (available <= .000001) continue;
      const dx = fieldX + (x + .5) * cell - point.x, dy = fieldY + (y + .5) * cell - point.y;
      const angle = Math.atan2(dy, dx);
      const edge = 1 + .075 * Math.sin(angle * 7 + .4) + .04 * Math.cos(angle * 11);
      const soft = Math.max(0, Math.min(1, (edge - Math.hypot(dx, dy) / radius) / .35));
      const delta = Math.min(available, amount * soft * soft * (3 - 2 * soft));
      if (delta <= 0) continue;
      depth[i] += delta;
      if (count) cleared += delta * weights[i];
      changed = true;
    }
  }
  maskDirty ||= changed;
  return changed;
}

function nextKeyboardSite() {
  let best, remaining = -1;
  const stride = Math.ceil(excavation.radius / excavation.cell / 2);
  for (let y = 0; y < rows; y += stride) {
    for (let x = 0; x < columns; x += stride) {
      let score = 0;
      for (let j = Math.max(0, y - stride); j < Math.min(rows, y + stride); j++) {
        for (let k = Math.max(0, x - stride); k < Math.min(columns, x + stride); k++) {
          const i = j * columns + k;
          score += weights[i] * Math.max(0, 1 - protection[i] - depth[i]);
        }
      }
      if (score > remaining) {
        remaining = score;
        best = { x: fieldX + x * excavation.cell, y: fieldY + y * excavation.cell };
      }
    }
  }
  return best;
}

function updateMask() {
  soil.setTransform(1, 0, 0, 1, 0, 0);
  soil.clearRect(0, 0, mask.width, mask.height);
  ground(soil);
  soil.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < depth.length; i++) {
    const remaining = Math.max((1 - depth[i]) * (1 - cleanup), protection[i]);
    pixels.data[i * 4 + 3] = Math.round((1 - remaining) * 255);
  }
  fieldContext.putImageData(pixels, 0, 0);
  soil.drawImage(field, fieldX, fieldY, columns * excavation.cell, rows * excavation.cell);
  soil.globalCompositeOperation = 'source-over';
  maskDirty = false;
}

function showProgress(fraction = progress) {
  const value = Math.min(fraction === 1 ? 100 : 99, Math.floor(fraction * 100 + .00001));
  get('percent').textContent = value + '%';
  get('track').setAttribute('aria-valuenow', value);
  get('fill').style.transform = 'scaleX(' + fraction + ')';
}

function dust(dt) {
  if (disturbed && !reduced.matches && Math.random() < dt / 32) {
    particles.push({ x: pointer.x - 21 + Math.random() * 42, y: pointer.y - 11 + Math.random() * 22,
      vx: -55 + Math.random() * 110, vy: -110 + Math.random() * 65, age: 0, r: 1.5 + Math.random() * 4 });
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= 460) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt / 1000;
    p.y += p.vy * dt / 1000;
    p.vy += dt * .35;
    ctx.globalAlpha = .65 * (1 - p.age / 460);
    ctx.fillStyle = i % 2 ? '#e6bb8a' : '#633b24';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function isModernExcavation() {
  return document.body.classList.contains('modern-era');
}

function render(now, dt, stowFraction, reachFraction, travelFraction) {
  ground(ctx);
  referenceTransform(ctx);
  sprite('fossil');
  if (isModernExcavation()) {
    drawHand('brush', now, 2.7);
    return;
  }
  const glow = state === 'travel' ? 40 + 45 * (1 - travelFraction)
    : state === 'pickup' ? 20 + (reduced.matches ? 0 : 8 * Math.sin(now / 390)) : 0;
  sprite('device', 0, 0, 0, 1, glow);
  if (cleanup < 1 || protectionRemaining > 0) {
    if (maskDirty) updateMask();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(mask, 0, 0);
    referenceTransform(ctx);
  }
  focusView.draw(scene, viewport.ratio);
  dust(dt);
  drawHand('brush', now, 2.7);
  if (state === 'reach' || state === 'travel') {
    const [, sx, , sw] = config.assets.reach;
    const art = images.reach;
    const tall = sw * art.height / art.width;
    const center = deviceCenter();
    const [tipX, tipY] = config.reachTip;
    const f = ease(reachFraction);
    const startY = viewport.bottom + 13;
    const contactScale = Math.max(1, (viewport.bottom + 10 - center.y) /
      ((config.reachSleeveEnd - tipY) * tall));
    const zoom = 1 + (contactScale - 1) * f;
    const x = sx + tipX * sw + f * (center.x - sx - tipX * sw);
    const y = startY + tipY * tall + f * (center.y - startY - tipY * tall);
    ctx.drawImage(art, x - tipX * sw * zoom, y - tipY * tall * zoom, sw * zoom, tall * zoom);
  } else if (state === 'stow') {
    drawHand('shovel', now, 0, ease(stowFraction));
  } else {
    drawHand('shovel', now, 0);
  }
}

function drawHand(name, now, phase, stow = 0) {
  const [, x, y, size, rotation] = config.assets[name];
  const art = images[name];
  const tall = size * art.height / art.width;
  const hand = config.hands[name];
  const tipX = hand.tip[0] * size, tipY = hand.tip[1] * tall;
  const [first, last] = hand.sleeve;
  const rootX = (first[0] + last[0]) * size / 2;
  const rootY = (first[1] + last[1]) * tall / 2;
  const homeX = x + tipX + sharedArmOffsetX, homeY = y + tipY + viewport.bottom - height;
  const beat = now * config.hands.tempo + phase;
  const periodic = reduced.matches ? 0 : Math.sin(beat);
  const sweep = reduced.matches ? 0 : hand.sweep * Math.cos(beat) * motion;
  const [offsetX, offsetY] = hand.targetOffset;
  const dx = Math.max(-hand.lateral, Math.min(hand.lateral, workPoint.x + offsetX - homeX));
  const dy = Math.min(viewport.bottom - 19, workPoint.y + offsetY) - homeY;
  const reach = Math.min(1, hand.maxReach / (Math.hypot(dx, dy) || 1));
  const desiredX = homeX + dx * reach * motion + sweep;
  const desiredY = homeY + dy * reach * motion * (1 + config.hands.stroke * periodic);

  // Both roots translate together, while each sleeve rotates toward its own tool target.
  const shoulderX = x + rootX + (hand.shoulderX - x - rootX) * motion + sharedArmOffsetX;
  const shoulderY = viewport.bottom + config.hands.shoulderDepth;
  const nativeAngle = Math.atan2(tipY - rootY, tipX - rootX);
  const aim = Math.atan2(desiredY - shoulderY, desiredX - shoulderX);
  const difference = aim - nativeAngle;
  const turn = Math.atan2(Math.sin(difference), Math.cos(difference));
  const steer = Math.max(-hand.steering, Math.min(hand.steering, turn));
  const angle = rotation + (steer + hand.angle * periodic) * motion + .05 * stow;
  const extension = Math.max(0, Math.min(1, (homeY - desiredY) / 390));
  const zoom = 1 + (hand.reachScale - 1) * extension - .04 * stow;
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const vertical = (px, py) => ((px - rootX) * sin + (py - rootY) * cos) * zoom;
  const edgeY = Math.min(vertical(first[0] * size, first[1] * tall),
    vertical(last[0] * size, last[1] * tall));
  const baseY = Math.max(desiredY - vertical(tipX, tipY),
    viewport.bottom + config.hands.sleeveClearance - edgeY);
  const shift = stow * (viewport.bottom - homeY + tipY + 40);

  ctx.save();
  ctx.translate(shoulderX + stow * 28, baseY + shift);
  ctx.rotate(angle);
  ctx.scale(zoom, zoom);
  ctx.drawImage(art, -rootX, -rootY, size, tall);
  ctx.restore();
}

let chapterTwo;
let chapterTwoLoading;
function startChapterTwo(sceneNumber = 1) {
  if (chapterTwoLoading) return;
  chapterTwoLoading = true;
  change('chapterTwoLoading');
  intro.hidden = true;
  document.body.classList.remove('opening');
  get('white').style.opacity = 1;
  const next = new ChapterTwo();
  next.load(sceneNumber).then(() => {
    chapterTwo = next;
    if (sceneNumber === 13) return next.runFarewell(true);
    if (sceneNumber === 11) return next.runSceneEleven(true);
    if (sceneNumber === 10) return next.runSceneTen(true);
    if (sceneNumber === 9) return next.runSceneNine(true);
    if (sceneNumber === 8) return next.runSceneEight(true);
    if (sceneNumber === 7) return next.runSceneSeven(true);
    if (sceneNumber === 6) return next.runSceneSix(true);
    if (sceneNumber === 5) return next.runSceneFive(true);
    if (sceneNumber === 4) return next.runSceneFour(true);
    if (sceneNumber === 3) return next.runSceneThree(true);
    return sceneNumber === 2 ? next.runSceneTwo(true) : next.run();
  }).catch(error => {
    console.error(error);
    change('error');
    get('white').style.opacity = 0;
    get('announcement').className = '';
    get('announcement').textContent = 'The prehistoric scene could not be loaded.';
  });
}

function typeDialogue(now) {
  if (state === 'dialogue' && !showingAll) {
    const sentence = lines[lineIndex][1];
    const griefLine = chapterTwo?.sceneNumber === 5 && chapterTwo.sceneFiveMemory && lineIndex === 4;
    const reflectiveLine = (chapterTwo?.sceneNumber === 11 && sentence === 'Oh... I see.') ||
      (chapterTwo?.sceneNumber === 13 && sentence === chapterTwoFarewell.opening.at(-1)[1]);
    const letterMs = griefLine ? 40 : reflectiveLine ? 35 : chapterTwo?.sceneNumber === 8 && sentence === 'WHAT?!' ? 12 : config.letterMs;
    const text = sentence.slice(0, Math.floor((now - typedAt) / letterMs));
    get('line').textContent = text;
    if (text === sentence) {
      showingAll = true;
      nextIndicator.classList.add('ready');
    }
  }
}

function updateFossilScale() {
  const scale = get('fossil-scale');
  const visible = !chapterTwoLoading && progress >= 1 && cleanup >= 1 &&
    !focusView.target && !['quiz', 'quizClosing', 'travel'].includes(state);
  scale.classList.toggle('visible', visible);
  scale.setAttribute('aria-hidden', String(!visible));
}

function applyTravelImpact(layer, impact) {
  get('travel-dim').style.opacity = String(config.travel.dim * impact);
  if (!reduced.matches) {
    layer.style.transform = `scale(${1 + impact * 1.25}) rotate(${impact * 100}deg)`;
    layer.style.filter = `blur(${impact * 13}px)`;
  }
}

function completeReturnToModern() {
  get('future-device').classList.remove('returning');
  get('future-device').classList.add('raised');
  document.body.classList.remove('opening');
  document.body.classList.add('modern-era');
  intro.hidden = true;
  const world = get('travel-world');
  world.style.transform = '';
  world.style.filter = '';
  get('travel-dim').style.opacity = 0;
  chapterTwo = null;
  chapterTwoLoading = false;
  progress = cleanup = 1;
  protectionRemaining = 0;
  transitionAt = performance.now();
  change('modernReveal');
}

get('return-ball').addEventListener('click', () => {
  if (state !== 'chapterTwoReturnReady') return;
  change('chapterTwoReturning');
  get('return-ball').hidden = true;
  get('return-hint').hidden = true;
  chapterTwo.roamMotion = null;
  transitionAt = performance.now();
});

function frame(now) {
  updateFossilScale();
  const dt = Math.min(Math.max(0, now - (lastFrame ?? now)), 45);
  lastFrame = now;
  if (chapterTwoLoading) {
    typeDialogue(now);
    if (state !== 'chapterTwoReturning') chapterTwo?.draw(now);
    if (state === 'chapterTwoReturning') {
      const elapsed = Math.max(0, now - transitionAt);
      const timing = config.travel;
      const impact = 1 - (1 - Math.min(1, elapsed / timing.impactMs)) ** 3;
      applyTravelImpact(get('travel-world'), impact);
      const white = ease(Math.max(0, Math.min(1, (elapsed - timing.impactMs) / timing.whiteMs)));
      get('white').style.opacity = String(white);
      if (white === 1) completeReturnToModern();
    }
    requestAnimationFrame(frame);
    return;
  }
  if (isModernExcavation()) {
    if (document.body.classList.contains('exhibit-mode')) {
      requestAnimationFrame(frame);
      return;
    }
    typeDialogue(now);
    if (state === 'modernReveal') {
      const fraction = Math.max(0, Math.min(1, (now - transitionAt) / Math.max(1, duration(config.opening.revealMs))));
      get('white').style.opacity = String(1 - ease(fraction));
      if (fraction === 1) speak(modernLines, beginJourneyQuiz);
    }
    render(now, dt, 0, 0, 0);
    requestAnimationFrame(frame);
    return;
  }
  disturbed = false;
  if (state === 'dig' && held !== null) {
    const distance = Math.hypot(pointer.x - previousStamp.x, pointer.y - previousStamp.y);
    const steps = Math.max(1, Math.ceil(distance / (excavation.radius * .28)));
    const limit = config.checkpoints[checkpoint];
    for (let i = 1; i <= steps; i++) {
      const fraction = i / steps;
      const point = {
        x: previousStamp.x + (pointer.x - previousStamp.x) * fraction,
        y: previousStamp.y + (pointer.y - previousStamp.y) * fraction
      };
      disturbed = stamp(point, excavation.radius, dt / 1000 * excavation.opacityPerSecond / steps) || disturbed;
      progress = Math.min(limit, cleared / (total * excavation.completionCoverage));
      if (progress === limit) {
        if (limit === 1) {
          change('cleanup');
          dig.hidden = true;
          transitionAt = now;
        } else atCheckpoint();
        break;
      }
    }
    previousStamp = { ...pointer };
    showProgress();
  }
  if (state === 'deviceDig' && held !== null) disturbed = clearDeviceSoil(dt);
  if (state === 'cleanup') {
    maskDirty = true;
    cleanup = Math.min(1, (now - transitionAt) / excavation.cleanupMs);
    if (cleanup === 1) {
      get('meter').classList.add('concealed');
      atCheckpoint();
    }
  }
  const target = held !== null && (state !== 'deviceDig' || nearDevice(pointer)) ? 1 : 0;
  motion += (target - motion) * (1 - Math.exp(-dt / config.hands.settle));
  const follow = 1 - Math.exp(-dt / config.hands.tracking);
  const armOffsetTarget = target * (pointer.x - width / 2) * config.hands.lateralFollow;
  sharedArmOffsetX += (armOffsetTarget - sharedArmOffsetX) * follow;
  workPoint.x += (pointer.x - workPoint.x) * follow;
  workPoint.y += (pointer.y - workPoint.y) * follow;
  typeDialogue(now);
  const stow = state === 'stow' ? Math.min(1, (now - transitionAt) / (reduced.matches ? 160 : config.stowMs)) : 0;
  if (state === 'stow' && stow >= 1) {
    change('reach');
    transitionAt = now;
  }
  const reach = state === 'reach' ? Math.min(1, (now - transitionAt) / (reduced.matches ? 100 : config.reachMs)) : 1;
  if (state === 'reach' && reach >= 1) {
    change('travel');
    transitionAt = now;
  }
  let travel = 0;
  if (state === 'travel') {
    const timing = config.travel;
    const elapsed = now - transitionAt;
    const fadeStart = timing.textDelayMs + timing.textInMs + timing.textHoldMs;
    const whiteStart = fadeStart + timing.textOutMs;
    const unit = value => Math.max(0, Math.min(1, value));
    travel = unit(elapsed / timing.impactMs);
    const impact = 1 - (1 - travel) ** 3;
    const text = ease(unit((elapsed - timing.textDelayMs) / timing.textInMs))
      * (1 - ease(unit((elapsed - fadeStart) / timing.textOutMs)));
    if (elapsed >= timing.textDelayMs && !get('travel-line').textContent) {
      get('travel-line').textContent = travelLine;
    }
    get('travel-line').style.opacity = String(text);
    const white = ease(unit((elapsed - whiteStart) / timing.whiteMs));
    get('white').style.opacity = String(white);
    applyTravelImpact(scene, impact);
    if (white === 1) {
      get('travel-line').textContent = '';
      startChapterTwo();
      requestAnimationFrame(frame);
      return;
    }
  }
  render(now, dt, stow, reach, travel);
  requestAnimationFrame(frame);
}

Promise.all(Object.entries(config.assets).map(([name, [file]]) => {
  const art = new Image();
  art.src = 'assets/' + encodeURIComponent(file);
  images[name] = art;
  return art.decode();
})).then(async () => {
  const params = new URLSearchParams(location.search);
  const directSceneTwo = location.hash === '#scene-2' || (params.get('chapter') === '2' && params.get('scene') === '2');
  const directSceneThree = location.hash === '#scene-3' || (params.get('chapter') === '2' && params.get('scene') === '3');
  const directSceneFour = location.hash === '#scene-4' || (params.get('chapter') === '2' && params.get('scene') === '4');
  const directSceneFive = location.hash === '#scene-5' || (params.get('chapter') === '2' && params.get('scene') === '5');
  const directSceneSix = location.hash === '#scene-6' || (params.get('chapter') === '2' && params.get('scene') === '6');
  const directSceneSeven = location.hash === '#scene-7' || (params.get('chapter') === '2' && params.get('scene') === '7');
  const directSceneEight = location.hash === '#scene-8' || (params.get('chapter') === '2' && params.get('scene') === '8');
  const directSceneNine = location.hash === '#scene-9' || (params.get('chapter') === '2' && params.get('scene') === '9');
  const directFarewell = location.hash === '#scene-13' || (params.get('chapter') === '2' && params.get('scene') === '13');
  const directSceneEleven = location.hash === '#scene-11' || (params.get('chapter') === '2' && params.get('scene') === '11');
  const directSceneTen = location.hash === '#scene-10' || (params.get('chapter') === '2' && params.get('scene') === '10');
  const debugScene = directFarewell || directSceneEleven || directSceneTen || directSceneNine || directSceneEight || directSceneSeven || directSceneSix || directSceneFive || directSceneFour || directSceneThree || directSceneTwo || params.get('chapter') === '2' || location.hash === '#chapter-2';
  const archiveAnchor = location.hash === '#archive' || location.hash.startsWith('#archive-');
  const directModern = archiveAnchor || ['#chapter-3', '#results', '#guide'].includes(location.hash);
  if (!debugScene && !directModern) {
    const mask = location.protocol === 'file:' ? await chapterImage(localFossilAlpha, 'fossil alpha mask') : images.fossil;
    prepareField(mask);
  }
  measure();
  window.addEventListener('resize', measure);
  initializeModernControls();
  if (location.hash === '#chapter-1-quiz') {
    intro.hidden = true;
    document.body.classList.remove('opening');
    cleanup = progress = 1;
    focusView.show('plates');
    ask(4);
  } else if (directModern) {
    get('white').style.opacity = 1;
    completeReturnToModern();
    if (archiveAnchor || ['#results', '#guide'].includes(location.hash)) {
      get('white').style.opacity = 0;
      if (archiveAnchor) {
        showDinosaurArchive();
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      } else if (location.hash === '#guide') showDinosaurGuide();
      else showJourneyResults();
    }
  } else if (debugScene) startChapterTwo(directFarewell ? 13 : directSceneEleven ? 11 : directSceneTen ? 10 : directSceneNine ? 9 : directSceneEight ? 8 : directSceneSeven ? 7 : directSceneSix ? 6 : directSceneFive ? 5 : directSceneFour ? 4 : directSceneThree ? 3 : directSceneTwo ? 2 : 1);
  else if (document.body.classList.contains('compact')) change('introWaiting');
  else beginOpening();
  requestAnimationFrame(frame);
}).catch(error => {
  console.error(error);
  change('error');
  intro.hidden = true;
  document.body.classList.remove('opening');
  get('announcement').className = '';
  get('announcement').textContent = 'The excavation artwork could not be loaded.';
});
