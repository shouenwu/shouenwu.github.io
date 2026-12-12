(() => {
  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const progress = document.querySelector('.progress');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Native anchors preserve browser history, keyboard focus, and no-JS navigation.
  // CSS scroll margins handle the sticky header on desktop and mobile.
  let framePending = false;
  const updateScrollState = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    if (progress) progress.style.width = `${ratio * 100}%`;
    const navBottom = document.querySelector('nav')?.getBoundingClientRect().bottom ?? 0;
    let current = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= navBottom + 120) current = section.id;
    }
    if (ratio >= 0.995 && maxScroll > 0) current = sections.at(-1)?.id ?? current;
    for (const link of navLinks) {
      if (link.getAttribute('href') === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    framePending = false;
  };
  const requestScrollUpdate = () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateScrollState);
  };
  addEventListener('scroll', requestScrollUpdate, { passive: true });
  addEventListener('resize', requestScrollUpdate);
  addEventListener('load', requestScrollUpdate);

  const cards = [...document.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const controls = document.querySelector('.project-controls');
  const count = document.getElementById('project-count');
  if (controls && cards.length) {
    controls.hidden = false;
    for (const button of filters) {
      const category = button.dataset.filter;
      const matching = cards.filter(card => category === 'all' || card.dataset.category === category);
      const label = button.querySelector('span');
      if (label) label.textContent = String(matching.length);
      button.addEventListener('click', () => {
        for (const card of cards) card.hidden = category !== 'all' && card.dataset.category !== category;
        for (const filter of filters) {
          const active = filter === button;
          filter.classList.toggle('active', active);
          filter.setAttribute('aria-pressed', String(active));
        }
        if (count) count.textContent = category === 'all'
          ? `Showing all ${matching.length} projects`
          : `Showing ${matching.length} ${category} projects`;
        requestScrollUpdate();
      });
    }
  }
  const printButton = document.querySelector('[data-print]');
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', () => window.print());
  }
  const details = [...document.querySelectorAll('details')];
  let detailStates = [];
  addEventListener('beforeprint', () => {
    detailStates = details.map(detail => detail.open);
    for (const detail of details) detail.open = true;
  });
  addEventListener('afterprint', () => {
    details.forEach((detail, index) => { detail.open = detailStates[index] ?? false; });
  });
  for (const detail of details) detail.addEventListener('toggle', requestScrollUpdate);
  updateScrollState();
})();
