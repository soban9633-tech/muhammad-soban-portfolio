(() => {
  const root = document.documentElement;
  const main = document.getElementById('main');
  const header = document.getElementById('header');
  const sections = [...main.querySelectorAll(':scope > section[id]')];
  const links = [...header.querySelectorAll('#links a')];
  const linksBySection = new Map(links.map(link => [link.hash.slice(1), link]));
  let frame = 0;
  let activeLink = null;
  let navbarHeight = header.offsetHeight;
  let sectionStarts = [];
  let layoutChanged = true;

  function updateLayout() {
    navbarHeight = header.offsetHeight;
    const cssHeight = parseFloat(getComputedStyle(root).getPropertyValue('--navbar-height'));
    const override = cssHeight === navbarHeight ? '' : navbarHeight + 'px';
    if (root.style.getPropertyValue('--active-navbar-height') !== override) {
      root.style.setProperty('--active-navbar-height', override);
    }
    sectionStarts = sections.map(section => main.offsetTop + section.offsetTop);
    layoutChanged = false;
  }

  function updateNavigation() {
    frame = 0;
    if (layoutChanged) updateLayout();
    const scroll = window.scrollY;
    header.classList.toggle('scrolled', scroll > 12);
    let index = 0;
    while (index + 1 < sectionStarts.length && sectionStarts[index + 1] <= scroll + navbarHeight + 2) index++;
    const link = linksBySection.get(sections[index].id);

    if (link !== activeLink) {
      for (const item of links) {
        item.classList.toggle('active', item === link);
        if (item === link) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      }
      activeLink = link;
    }
  }

  function scheduleNavigation() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }

  function scheduleLayout() {
    layoutChanged = true;
    scheduleNavigation();
  }

  addEventListener('hashchange', scheduleNavigation);
  addEventListener('scroll', scheduleNavigation, { passive: true });
  addEventListener('resize', scheduleLayout, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(header);
    observer.observe(main);
    for (const section of sections) observer.observe(section);
  }

  const hero = sections[0];
  function startLighting() {
    if (hero.dataset.lighting !== 'pending') return;
    delete hero.dataset.lighting;
    setTimeout(() => { delete header.dataset.lighting; }, 320);
    removeEventListener('pointerdown', startLighting);
    removeEventListener('keydown', startLighting);
  }

  addEventListener('pointerdown', startLighting, { once: true, passive: true });
  addEventListener('keydown', startLighting, { once: true });
  addEventListener('load', () => {
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(startLighting, { timeout: 1000 });
      else startLighting();
    }, 900);
  }, { once: true });
  updateNavigation();
})();
