(() => {
  const track = (name, details) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, details);
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-store]');
    if (link) track('game_store_click', {game: link.dataset.game, platform: link.dataset.store, placement: link.dataset.placement});
  });

  const filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    const cards = [...document.querySelectorAll('[data-genre]')];
    const update = () => {
      let count = 0;
      for (const card of cards) {
        const genre = filters.elements.genre.value;
        const platform = filters.elements.platform.value;
        card.hidden = (genre && card.dataset.genre !== genre) || (platform && !card.dataset.platforms.split(' ').includes(platform));
        if (!card.hidden) count++;
      }
      filters.querySelector('[role=status]').textContent = count ? count + (count === 1 ? ' game' : ' games') : 'No games match these filters.';
    };
    filters.addEventListener('change', update);
    update();
  }

  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const slides = [...gallery.querySelectorAll('figure')];
    const controls = gallery.querySelector('.gallery-controls');
    let index = 0;
    const show = () => {
      slides.forEach((slide, i) => { slide.hidden = i !== index; });
      controls.querySelector('span').textContent = (index + 1) + ' of ' + slides.length;
    };
    controls.hidden = slides.length < 2;
    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-dir]');
      if (!button) return;
      index = (index + Number(button.dataset.dir) + slides.length) % slides.length;
      show();
    });
    show();
  }

  const clue = document.querySelector('[data-crossword]');
  if (clue) {
    clue.hidden = false;
    const input = clue.querySelector('input');
    input.addEventListener('input', () => track('game_sample_start', {game:'crossworddaily'}), {once:true});
    clue.addEventListener('submit', event => {
      event.preventDefault();
      const solved = input.value.trim().toUpperCase() === 'SUN';
      clue.querySelector('[data-feedback]').textContent = solved ? 'You got it! SUN shares its U with 2 Down.' : 'Try again. It rises in the east.';
      if (!solved) { input.select(); return; }
      if (!input.readOnly) track('game_sample_complete', {game:'crossworddaily'});
      input.readOnly = true;
      clue.querySelector('button').hidden = true;
      clue.querySelector('[data-crossing]').hidden = false;
      clue.querySelector('[data-solved]').hidden = false;
    });
  }

  const demo = document.querySelector('[data-books]');
  if (demo) {
    demo.hidden = false;
    const shelves = [...demo.querySelectorAll('[data-shelf]')];
    const status = demo.querySelector('[role=status]');
    const reward = demo.querySelector('[data-reward]');
    const spare = demo.querySelector('[data-spare]');
    const rows = [...demo.querySelectorAll('.book-row')];
    let selected = false;
    let started = false;
    const selectShelf = index => {
      if (!started) { track('game_sample_start', {game:'booksort'}); started = true; }
      if (index === 0) {
        selected = !selected;
        shelves[0].setAttribute('aria-pressed', selected);
        status.textContent = selected ? 'Star book selected. Choose its shelf.' : 'Selection cleared.';
      } else if (!selected) {
        status.textContent = 'Pick up the spare star book on Shelf A first.';
      } else {
        const from = spare.getBoundingClientRect();
        rows[1].append(spare);
        const to = spare.getBoundingClientRect();
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && spare.animate) {
          spare.animate([{transform: 'translate(' + (from.x - to.x) + 'px,' + (from.y - to.y) + 'px)'}, {transform:'none'}], {duration:300, easing:'ease-out'});
        }
        shelves.forEach(button => { button.disabled = true; });
        shelves[0].setAttribute('aria-pressed', 'false');
        status.textContent = 'Shelf complete! Three star books together.';
        reward.hidden = false;
        track('game_sample_complete', {game:'booksort'});
      }
    };
    shelves.forEach((shelf, index) => shelf.addEventListener('click', () => selectShelf(index)));
    demo.querySelector('.reset').addEventListener('click', () => {
      selected = started = false;
      rows[0].append(spare);
      shelves.forEach(button => { button.disabled = false; });
      reward.hidden = true;
      status.textContent = '';
      shelves[0].focus();
    });
  }
})();
