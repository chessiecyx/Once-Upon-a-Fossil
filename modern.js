const modernLines = [
  ['You', "We're back... I still can't believe what just happened."],
  ['Colleague', 'We actually spent an entire day with a living Stegosaurus!'],
  ['You', 'And now these bones look completely different to me.'],
  ['Colleague', 'Remember the guesses we made before? I wonder how many of them were right.'],
  ['You', "Let's see what we've learned."]
];

const journeyQuestions = [
  { ...story[4], key: 'plates', topic: 'The Plates', correct: ['B', 'C'],
    explanation: 'Thermoregulation and courtship display are two possible functions of Stegosaurus plates. However, their exact primary function remains uncertain, and scientists continue to investigate these hypotheses.' },
  { ...story[5], key: 'tail', topic: 'The Tail Spikes', correct: 'A',
    explanation: 'Stegosaurus used its spiked tail as a defensive weapon. Fossil evidence suggests that these spikes could inflict serious injuries on predators.' },
  { question: 'What did Stegosaurus mainly eat?',
    options: ['Fish', 'Small dinosaurs', 'Plants such as ferns and horsetails', 'Insects'], correct: 'C',
    explanation: 'Stegosaurus was a herbivore. Its diet likely included low-growing plants such as ferns and horsetails.' },
  { question: 'Did Stegosaurus really have a second brain near its hips?',
    options: ['Yes, it controlled the tail.', 'Yes, it controlled the hind legs.', 'No, the enlarged neural canal did not contain a second brain.', 'Only adult Stegosaurus had one.'], correct: 'C',
    explanation: 'The enlarged space near the hips was once mistaken for evidence of a second brain. Scientists no longer support this interpretation.' },
  { question: 'What were the small bones embedded in the skin around the throat?',
    options: ['Extra teeth', 'Gular ossicles', 'Undeveloped dorsal plates', 'Pieces of swallowed stone'], correct: 'B',
    explanation: 'Gular ossicles were small bony structures embedded in the skin around the throat. They may have provided additional protection to this vulnerable area.' },
  { question: 'Which statement correctly describes the limbs of Stegosaurus?',
    options: ['Its front legs were longer than its hind legs.', 'All four legs were approximately the same length.', 'Its hind legs were longer than its front legs.', 'It normally walked on two legs.'], correct: 'C',
    explanation: 'Stegosaurus had relatively short forelimbs and longer hindlimbs, contributing to its distinctive body shape and posture.' }
];

const journeyStorageKey = 'fossil-excavation.chapter3.answers';
let journeyIndex = 0;
let journeyAnswers = [];
const choices = 'ABCD';
function readQuizSelection(form, name, multiple) {
  const selected = new FormData(form).getAll(name);
  return multiple ? selected.filter(value => choices.split('').includes(value)).sort() : selected[0];
}

function optionText(question, value) {
  if (question.multiple) {
    if (value === 'D' || value === 'Multiple functions' || value === 'A combination of different functions') return 'A combination of different functions (Previous version)';
    if (value === 'A') return 'Protection from predators (Previous version)';
    if (value === 'C') return 'Attracting mates or visual display (Previous version)';
    if (Array.isArray(value)) {
      const labels = [...new Set(value)].sort().map(letter => question.options[choices.split('').indexOf(letter)]);
      return labels.length && labels.every(Boolean) ? labels.join(' · ') : 'Not recorded';
    }
  }
  return question.options[choices.split('').indexOf(value)] ?? 'Not recorded';
}

function isCorrectAnswer(question, value) {
  return question.multiple
    ? Array.isArray(value) && question.correct.length === value.length && question.correct.every(letter => value.includes(letter))
    : value === question.correct;
}

function readJourneyStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

function createQuizOption(option, i, name, multiple) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = multiple ? 'checkbox' : 'radio';
  input.name = name;
  input.value = 'ABCD'[i];
  label.append(input, input.value + '. ' + option);
  return label;
}

function beginJourneyQuiz() {
  journeyIndex = 0;
  journeyAnswers = [];
  showJourneyQuestion();
}

function showJourneyQuestion() {
  const question = journeyQuestions[journeyIndex];
  change('journeyQuiz');
  get('journey-quiz').hidden = false;
  get('journey-progress').textContent = 'Question ' + (journeyIndex + 1) + ' of ' + journeyQuestions.length;
  get('journey-question').textContent = question.question;
  get('journey-multiple-hint').hidden = !question.multiple;
  get('journey-options').disabled = false;
  get('journey-options').replaceChildren(...question.options.map((option, i) => createQuizOption(option, i, 'journey-answer', question.multiple)));
  get('journey-feedback').hidden = true;
  get('journey-check').disabled = true;
  get('journey-check').hidden = false;
  get('journey-next').hidden = true;
  get('journey-question').focus({ preventScroll: true });
}

function checkJourneyAnswer(event) {
  event.preventDefault();
  if (state !== 'journeyQuiz') return;
  const question = journeyQuestions[journeyIndex];
  const selected = readQuizSelection(event.currentTarget, 'journey-answer', question.multiple);
  if (optionText(question, selected) === 'Not recorded') return;
  change('journeyFeedback');
  journeyAnswers[journeyIndex] = selected;
  try { localStorage.setItem(journeyStorageKey, JSON.stringify(journeyAnswers)); }
  catch { /* The current results remain available in memory. */ }
  const correct = isCorrectAnswer(question, selected);
  const best = [question.correct].flat();
  const picked = [selected].flat();
  for (const input of get('journey-options').querySelectorAll('input')) {
    input.parentElement.classList.toggle('correct', best.includes(input.value));
    input.parentElement.classList.toggle('incorrect', picked.includes(input.value) && !best.includes(input.value));
  }
  get('journey-options').disabled = true;
  get('journey-verdict').textContent = question.key === 'plates'
    ? (correct ? 'Best-supported interpretation' : picked.length === 1 && best.includes(picked[0]) ? 'Partially correct' : 'Not quite!')
    : (correct ? 'Correct!' : 'Not quite!');
  get('journey-explanation').textContent = question.explanation;
  const comparison = get('journey-comparison');
  const original = question.key ? readJourneyStorage(config.storageKey)?.[question.key] : null;
  comparison.classList.toggle('revised', optionText(question, original) !== 'Not recorded' && optionText(question, original) !== optionText(question, selected));
  comparison.hidden = !question.key;
  if (question.key) {
    get('journey-original').textContent = optionText(question, original);
    get('journey-current').textContent = optionText(question, selected);
  }
  get('journey-feedback').hidden = false;
  get('journey-check').hidden = true;
  const next = get('journey-next');
  next.hidden = false;
  next.textContent = journeyIndex === journeyQuestions.length - 1 ? 'See Results' : 'Next Question';
  get('journey-verdict').focus({ preventScroll: true });
}

function setExhibitPage(page) {
  document.body.classList.toggle('exhibit-mode', Boolean(page));
  get('archive-page').hidden = page !== 'archive';
  get('future-guide').hidden = page !== 'guide';
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function showJourneyResults() {
  history.replaceState(null, '', '#results');
  setExhibitPage(null);
  const stored = readJourneyStorage(journeyStorageKey);
  const selections = journeyAnswers.length ? journeyAnswers : Array.isArray(stored) ? stored : [];
  const original = readJourneyStorage(config.storageKey);
  const total = journeyQuestions.length;
  const completed = journeyQuestions.every((question, i) => optionText(question, selections[i]) !== 'Not recorded');
  const score = journeyQuestions.filter((question, i) => isCorrectAnswer(question, selections[i])).length;
  get('journey-score').textContent = completed ? score + ' / ' + total : 'No completed quiz';
  get('journey-results-comparison').replaceChildren(...journeyQuestions.slice(0, 2).map((question, i) => {
    const row = document.createElement('tr');
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = question.topic;
    row.append(name);
    const before = optionText(question, original?.[question.key]);
    const after = optionText(question, selections[i]);
    for (const answer of [before, after]) {
      const cell = document.createElement('td');
      cell.textContent = answer;
      row.append(cell);
    }
    if (before !== 'Not recorded' && after !== 'Not recorded' && before !== after) row.lastElementChild.classList.add('revised');
    return row;
  }));
  get('journey-quiz').hidden = true;
  get('journey-results').hidden = false;
  change('journeyResults');
  get('journey-results-title').focus({ preventScroll: true });
}

function specimenFigure({ src, alt, caption, label }) {
  const name = label ? `<mark>${label}</mark> ` : '';
  return `<figure class="exhibit-figure"><div><img src="${src}" alt="${alt}" loading="lazy"></div><figcaption>${name}${caption}</figcaption></figure>`;
}

function specimenAnatomy(specimen) {
  return `<div class="anatomy-board">
    <div class="anatomy-plate"><img src="${specimen.hero}" alt="${specimen.name} in side view" loading="lazy">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    ${specimen.anatomy.map(([, x, y, , dx = 0, dy = 0]) => `<path d="M ${x + dx} ${y + dy} Q ${x + dx * .72 + 1.2} ${y + dy * .26} ${x} ${y}" vector-effect="non-scaling-stroke"/>`).join('')}
    </svg>
    ${specimen.anatomy.map(([name, x, y, , dx = 0, dy = 0], i) => `<a href="#archive-note-${i}" data-note="${i}" aria-label="${i + 1}. ${name}" style="left:${x + dx}%;top:${y + dy}%">${i + 1}</a>`).join('')}</div>
    <ol>${specimen.anatomy.map(([name, , , detail], i) => `<li id="archive-note-${i}" tabindex="-1"><strong>${name}</strong><p>${detail}</p></li>`).join('')}</ol>
  </div>`;
}

function renderArchive(specimen) {
  const sectionContent = section => {
    if (section.kind === 'anatomy') return specimenAnatomy(specimen);
    if (section.kind === 'references') return `<ol class="archive-refs">${specimen.references.map(([name, url], i) => `<li id="archive-source-${i}"><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ol>`;
    if (section.pairs) return `<dl class="archive-myths">${section.pairs.map(([myth, reality]) => `<div><dt><mark>Myth</mark> ${myth}</dt><dd><mark>Reality</mark> ${reality}</dd></div>`).join('')}</dl>`;
    if (section.cards) return `<dl class="archive-evidence">${section.cards.map(([name, detail]) => `<div><dt>${name}</dt><dd>${detail}</dd></div>`).join('')}</dl>`;
    if (section.layout === 'paired') return `<div class="exhibit-studies">${section.figures.map((figure, i) =>
      `<div class="exhibit-study">${specimenFigure(figure)}<div class="exhibit-copy"><p>${section.paragraphs[i]}</p></div></div>`
    ).join('')}</div>`;
    return `<div class="exhibit-copy">${(section.paragraphs || []).map(p => `<p>${p}</p>`).join('')}</div>
      ${section.figures ? `<div class="exhibit-figures">${section.figures.map(specimenFigure).join('')}</div>` : ''}`;
  };
  get('archive-page').innerHTML = `
    <nav class="archive-nav" aria-label="Archive sections"><strong>${specimen.name} Archive</strong><div>
    ${specimen.sections.filter(section => section.nav).map(section => `<a href="#archive-${section.id}">${section.nav}</a>`).join('')}</div></nav>
    <header class="archive-hero"><div class="archive-masthead"><h1 id="archive-heading" tabindex="-1">${specimen.name}</h1><p>${specimen.subtitle}</p></div>
    <div class="archive-specimen"><img src="${specimen.hero}" alt="${specimen.name} in side view">
    <dl class="archive-facts">${specimen.facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl></div></header>
    <div class="archive-sections">${specimen.sections.map(section => `<section id="archive-${section.id}" class="exhibit-section"><h2>${section.title}</h2>${sectionContent(section)}
      ${section.sources ? `<p class="exhibit-sources">Sources ${section.sources.map(i => `<a href="#archive-source-${i}" aria-label="Reference ${i + 1}">${i + 1}</a>`).join(' ')}</p>` : ''}</section>`).join('')}</div>
    <footer class="archive-actions"><button type="button" data-page="guide">Explore More Dinosaurs</button><button type="button" data-page="results">Back to Quiz Results</button></footer>`;
}

function showDinosaurArchive(id = 'stegosaurus') {
  const specimen = dinosaurArchives[id];
  if (!specimen) return;
  if (!location.hash.startsWith('#archive-')) history.replaceState(null, '', '#archive');
  renderArchive(specimen);
  setExhibitPage('archive');
  change('dinosaurArchive');
  get('archive-heading').focus({ preventScroll: true });
}

function showDinosaurGuide() {
  history.replaceState(null, '', '#guide');
  populateDinosaurCollection();
  setExhibitPage('guide');
  change('dinosaurGuide');
  get('guide-heading').focus({ preventScroll: true });
}

function populateDinosaurCollection() {
  const list = get('collection-cards');
  if (list.children.length) return;
  const preview = get('collection-preview');
  for (const dinosaur of dinosaurGuide) {
    const row = document.createElement('li');
    const card = document.createElement('button');
    card.className = 'collection-card';
    card.type = 'button';
    const image = document.createElement('img');
    image.src = encodeURI(dinosaur.image);
    image.width = 4;
    image.height = 3;
    image.alt = '';
    image.loading = 'lazy';
    const copy = document.createElement('span');
    copy.className = 'collection-card-copy';
    const name = document.createElement('strong');
    name.textContent = dinosaur.name;
    const quote = document.createElement('span');
    quote.textContent = '“' + dinosaur.quote + '”';
    copy.append(name, quote);
    if (dinosaur.available) {
      const status = document.createElement('mark');
      status.textContent = 'Field Notes Available';
      copy.append(status);
    } else {
      card.setAttribute('aria-haspopup', 'dialog');
    }
    card.append(image, copy);
    card.addEventListener('click', () => {
      if (dinosaur.available && dinosaurArchives[dinosaur.detailPage]) {
        showDinosaurArchive(dinosaur.detailPage);
        return;
      }
      preview.querySelector('img').src = image.src;
      get('collection-preview-name').textContent = dinosaur.name;
      preview.showModal();
    });
    row.append(card);
    list.append(row);
  }
  preview.addEventListener('click', event => {
    if (event.target !== preview) return;
    const bounds = preview.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) preview.close();
  });
}

function initializeModernControls() {
  get('journey-quiz').addEventListener('submit', checkJourneyAnswer);
  get('journey-options').addEventListener('change', () => { get('journey-check').disabled = !get('journey-options').querySelector('input:checked'); });
  get('journey-next').addEventListener('click', () => {
    if (state !== 'journeyFeedback') return;
    if (++journeyIndex === journeyQuestions.length) showJourneyResults();
    else showJourneyQuestion();
  });
  get('explore-stegosaurus').addEventListener('click', () => showDinosaurArchive());
  get('archive-page').addEventListener('click', event => {
    const link = event.target.closest('a[data-note]');
    if (link) get('archive-note-' + link.dataset.note).focus({ preventScroll: true });
    const page = event.target.closest('button')?.dataset.page;
    if (page === 'results') showJourneyResults();
    if (page === 'guide') {
      showDinosaurGuide();
    }
  });
  get('back-to-stegosaurus').addEventListener('click', () => showDinosaurArchive());
}
