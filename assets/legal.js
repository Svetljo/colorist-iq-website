// Legal pages (privacy, terms): table of contents behaviour.

// Table of contents: highlight the section currently in view
(function () {
  const links = document.querySelectorAll('[data-toc] a[href^="#"]');
  if (!links.length) return;

  const byId = new Map();
  links.forEach(link => {
    const id = decodeURIComponent(link.getAttribute('href').slice(1));
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(link);
  });

  function setActive(id) {
    links.forEach(link => {
      link.classList.remove('toc-active');
      link.removeAttribute('aria-current');
    });
    (byId.get(id) || []).forEach(link => {
      link.classList.add('toc-active');
      link.setAttribute('aria-current', 'location');
    });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-120px 0px -65% 0px', threshold: 0 });

  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });

  // Close the mobile table of contents after choosing a section
  const mobileToc = document.getElementById('mobile-toc');
  if (mobileToc) {
    mobileToc.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileToc.open = false;
    }));
  }
})();
