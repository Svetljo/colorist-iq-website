// Landing page: scroll animations, FAQ accordion, newsletter form.

// Scroll animations
(function () {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
})();

// FAQ accordion: one item open at a time
(function () {
  const items = document.querySelectorAll('.faq-item');

  function setOpen(item, open) {
    item.classList.toggle('faq-open', open);
    item.querySelector('.faq-answer').classList.toggle('open', open);
    item.querySelector('.faq-btn').setAttribute('aria-expanded', String(open));
  }

  items.forEach(item => {
    item.querySelector('.faq-btn').addEventListener('click', () => {
      const wasOpen = item.classList.contains('faq-open');
      items.forEach(i => setOpen(i, false));
      if (!wasOpen) setOpen(item, true);
    });
  });
})();

// Newsletter form (Loops)
(function () {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  const success = document.getElementById('newsletter-success');
  const error = document.getElementById('newsletter-error');
  const submitButton = document.getElementById('newsletter-submit');
  const submitLabel = submitButton.querySelector('[data-submit-label]');
  const submitLoading = submitButton.querySelector('[data-submit-loading]');
  const nameInput = document.getElementById('nl-name');
  const emailInput = document.getElementById('nl-email');
  const loopsEndpoint = form.dataset.loopsEndpoint.trim();
  const mailingListId = form.dataset.mailingListId.trim();
  // Translated messages are rendered into data attributes by the page template.
  const messages = {
    unconfigured: form.dataset.msgUnconfigured,
    failed: form.dataset.msgFailed,
  };
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Toggle the checkmark on the pill cards
  form.querySelectorAll('.nl-pill input[type="checkbox"]').forEach(cb => {
    const check = cb.closest('.nl-pill').querySelector('.nl-pill-check');
    cb.addEventListener('change', () => {
      check.classList.toggle('opacity-0', !cb.checked);
    });
  });

  function showError(input, show) {
    const msg = form.querySelector('[data-error-for="' + input.id + '"]');
    if (msg) msg.classList.toggle('hidden', !show);
    input.classList.toggle('border-orange', show);
    input.classList.toggle('border-brown/15', !show);
  }

  // Clear error as the user types
  [nameInput, emailInput].forEach(input => {
    input.addEventListener('input', () => showError(input, false));
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    error.classList.add('hidden');

    const nameOk = nameInput.value.trim().length > 0;
    const emailOk = emailRe.test(emailInput.value.trim());
    showError(nameInput, !nameOk);
    showError(emailInput, !emailOk);
    if (!nameOk) { nameInput.focus(); return; }
    if (!emailOk) { emailInput.focus(); return; }

    if (!loopsEndpoint) {
      console.error('Newsletter form is missing its Loops form endpoint.');
      error.textContent = messages.unconfigured;
      error.classList.remove('hidden');
      return;
    }

    const selectedSegments = [...form.querySelectorAll('input[name="segment"]:checked')]
      .map(checkbox => checkbox.value);
    const body = new URLSearchParams({
      email: emailInput.value.trim(),
      firstName: nameInput.value.trim(),
      source: 'ColoristIQ website',
      userGroup: selectedSegments.join(', '),
    });

    if (mailingListId) body.set('mailingLists', mailingListId);

    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    submitLabel.classList.add('hidden');
    submitLoading.classList.remove('hidden');

    try {
      const response = await fetch(loopsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });

      if (!response.ok) throw new Error('Loops form submission failed');

      form.classList.add('hidden');
      success.classList.remove('hidden');
    } catch (submissionError) {
      console.error('Newsletter submission failed:', submissionError);
      error.textContent = messages.failed;
      error.classList.remove('hidden');
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitLabel.classList.remove('hidden');
      submitLoading.classList.add('hidden');
    }
  });
})();
