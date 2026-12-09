/* VeVuild Technologies: shared navigation, scroll reveals, data renderers, and form handling */
(() => {
  'use strict';

  /* TODO: Set FORM_ENDPOINT to your Formspree / serverless form endpoint before production launch. Never store secrets here. */
  const FORM_ENDPOINT = '';

  const root = document.documentElement;
  root.classList.add('js');

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.top');
  const data = window.VEVUILD_DATA || {};

  const esc = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function syncHeaderHeight() {
    if (!header) return;
    root.style.setProperty('--hh', header.offsetHeight + 'px');
  }
  syncHeaderHeight();
  addEventListener('resize', syncHeaderHeight, { passive: true });

  /* 1. Mobile navigation menu */
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    const setOpen = (open) => {
      nav.setAttribute('data-open', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        menuBtn.focus();
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (header && !header.contains(e.target) && menuBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  /* 2. Smooth page transition + scroll reveals */
  addEventListener('pageshow', () => root.classList.remove('is-leaving'));

  if (!calm) {
    let navTimer = 0;
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      e.preventDefault();
      clearTimeout(navTimer);
      root.classList.add('is-leaving');
      navTimer = setTimeout(() => { location.href = link.href; }, 320);
    });
  }

  let revealIO = null;
  if (!calm && 'IntersectionObserver' in window) {
    revealIO = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
  }

  function observeReveals(scope = document) {
    const items = [...scope.querySelectorAll('.reveal:not(.is-in)')];
    if (!items.length) return;
    items.forEach((el, idx) => {
      if (!el.style.getPropertyValue('--dly')) {
        const parent = el.parentElement;
        const pos = parent ? [...parent.children].filter((c) => c.classList.contains('reveal')).indexOf(el) : idx;
        el.style.setProperty('--dly', `${Math.max(0, pos % 4) * 85}ms`);
      }
      if (revealIO) revealIO.observe(el);
      else el.classList.add('is-in');
    });
  }

  observeReveals(document);

  /* 3. Products renderer (products.html) */
  const productsGrid = document.getElementById('products-grid');
  if (productsGrid && Array.isArray(data.products)) {
    const items = data.products;
    if (!items.length) {
      productsGrid.innerHTML = '<p class="panel">Product details will be published soon.</p>';
    } else {
      productsGrid.innerHTML = items.map((p) => {
        const feats = (p.features || []).map((f) => `<li>${esc(f)}</li>`).join('');
        const linkBtn = p.link
          ? `<a class="card-link" href="${esc(p.link)}">Learn more &rarr;</a>`
          : `<span class="card-status">Learn more: unavailable until confirmed</span>`;
        return `
          <article class="card reveal">
            <div>
              <span class="placeholder-tag">${esc(p.status || 'Placeholder')}</span>
              <h3>${esc(p.name)}</h3>
              <p style="color:var(--text);margin-bottom:10px;font-weight:500">${esc(p.tagline)}</p>
              <p>${esc(p.description)}</p>
              <ul class="feat-list" aria-label="Key features">${feats}</ul>
            </div>
            <div style="border-top:1px solid var(--border);padding-top:16px">${linkBtn}</div>
          </article>
        `;
      }).join('');
      observeReveals(productsGrid);
    }
  }

  /* 4. Industries renderer (industries.html) */
  const industriesGrid = document.getElementById('industries-grid');
  if (industriesGrid && Array.isArray(data.industries)) {
    industriesGrid.innerHTML = data.industries.map((ind) => `
      <article class="card reveal" id="${esc(ind.id)}">
        <div>
          <span class="placeholder-tag">${esc(ind.note || 'Placeholder, to be confirmed')}</span>
          <h2>${esc(ind.name)}</h2>
          <p>${esc(ind.summary)}</p>
        </div>
      </article>
    `).join('');
    observeReveals(industriesGrid);
  }

  /* 5. Careers roles renderer & filter (careers.html) */
  const rolesList = document.getElementById('roles-list');
  const roleSelect = document.getElementById('career-role');
  const rolesData = Array.isArray(data.roles) ? data.roles : [];

  if (roleSelect) {
    roleSelect.innerHTML = '<option value="">Select a role</option>' +
      rolesData.map((r) => `<option value="${esc(r.title)}">${esc(r.title)} (${esc(r.type)})</option>`).join('') +
      '<option value="General application">General application</option>';
  }

  if (rolesList) {
    let activeFilter = 'All';
    const filterBtns = [...document.querySelectorAll('[data-role-filter]')];

    const renderRoles = () => {
      const filtered = activeFilter === 'All'
        ? rolesData
        : rolesData.filter((r) => r.type === activeFilter);

      if (!filtered.length) {
        rolesList.innerHTML = '<p class="panel">No open roles right now. Send us your details and we\'ll keep them on file.</p>';
        return;
      }

      rolesList.innerHTML = filtered.map((r) => `
        <article class="role-card reveal" id="role-${esc(r.id)}">
          <button type="button" class="role-head" aria-expanded="false" aria-controls="desc-${esc(r.id)}">
            <div>
              <span class="placeholder-tag">${esc(r.badge || 'Sample, not a real opening')}</span>
              <h3>${esc(r.title)}</h3>
              <div class="role-meta">
                <span>${esc(r.type)}</span>
                <span>${esc(r.location)}</span>
              </div>
            </div>
            <span class="role-toggle">View details +</span>
          </button>
          <div class="role-body" id="desc-${esc(r.id)}" hidden>
            <h4>About the role</h4>
            <p>${esc(r.summary)}</p>
            <h4>What you will do</h4>
            <ul>${(r.responsibilities || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
            <h4>What we look for</h4>
            <ul>${(r.requirements || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
            <div class="role-actions">
              <button type="button" class="btn line" data-apply-role="${esc(r.title)}">Apply for this role</button>
            </div>
          </div>
        </article>
      `).join('');

      rolesList.querySelectorAll('.role-head').forEach((btn) => {
        btn.addEventListener('click', () => {
          const expanded = btn.getAttribute('aria-expanded') === 'true';
          const body = document.getElementById(btn.getAttribute('aria-controls'));
          btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          btn.querySelector('.role-toggle').textContent = expanded ? 'View details +' : 'Hide details -';
          if (body) body.hidden = expanded;
        });
      });

      rolesList.querySelectorAll('[data-apply-role]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (roleSelect) roleSelect.value = btn.dataset.applyRole;
          const formEl = document.getElementById('apply-form');
          if (formEl) {
            formEl.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
            const firstInput = document.getElementById('career-name');
            if (firstInput) firstInput.focus({ preventScroll: true });
          }
        });
      });
      observeReveals(rolesList);
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.roleFilter;
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        renderRoles();
      });
    });

    renderRoles();
  }

  /* 6. Insights list & article template (insights.html, insight-article.html) */
  const insightsGrid = document.getElementById('insights-grid');
  const articlesData = Array.isArray(data.articles) ? data.articles : [];

  if (insightsGrid) {
    let activeCat = 'All';
    const catBtns = [...document.querySelectorAll('[data-insight-filter]')];

    const renderInsights = () => {
      const filtered = activeCat === 'All'
        ? articlesData
        : articlesData.filter((a) => a.category === activeCat);

      if (!filtered.length) {
        insightsGrid.innerHTML = '<p class="panel">No articles in this category yet.</p>';
        return;
      }

      insightsGrid.innerHTML = filtered.map((a) => `
        <article class="card reveal">
          <div>
            <span class="placeholder-tag">${esc(a.status || 'Draft, not for publication')}</span>
            <p class="card-tag" style="display:block;margin-bottom:8px">${esc(a.category)}</p>
            <h2><a href="insight-article.html?slug=${encodeURIComponent(a.slug)}" style="text-decoration:none">${esc(a.title)}</a></h2>
            <p style="margin-top:12px">${esc(a.excerpt)}</p>
            <p style="margin-top:14px;font-size:13px">${esc(a.date)} &middot; ${esc(a.readTime)}</p>
          </div>
          <a class="card-link" href="insight-article.html?slug=${encodeURIComponent(a.slug)}">Read draft &rarr;</a>
        </article>
      `).join('');
      observeReveals(insightsGrid);
    };

    catBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.insightFilter;
        catBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        renderInsights();
      });
    });

    renderInsights();
  }

  const articleView = document.getElementById('article-view');
  if (articleView && articlesData.length) {
    const params = new URLSearchParams(location.search);
    const slug = params.get('slug');
    const article = articlesData.find((a) => a.slug === slug) || articlesData[0];
    const related = articlesData.filter((a) => a.slug !== article.slug);

    document.title = `${article.title} | VeVuild Technologies`.slice(0, 60);
    const bc = document.getElementById('article-bc');
    const catEl = document.getElementById('article-cat');
    const h1El = document.getElementById('article-title');
    const metaEl = document.getElementById('article-meta');
    const bodyEl = document.getElementById('article-body');
    const relatedEl = document.getElementById('related-articles');

    if (bc) bc.textContent = article.category;
    if (catEl) catEl.textContent = `${article.category} · ${article.status || 'Draft'}`;
    if (h1El) h1El.textContent = article.title;
    if (metaEl) metaEl.innerHTML = `<span>Published: ${esc(article.date)}</span><span>Read time: ${esc(article.readTime)}</span>`;
    if (bodyEl) {
      bodyEl.innerHTML = `<div class="placeholder-box">${esc(article.status || 'Draft, not for publication')}</div>` +
        (article.content || []).map((p) => `<p>${esc(p)}</p>`).join('');
    }
    if (relatedEl) {
      relatedEl.innerHTML = related.map((r) => `
        <article class="card">
          <div>
            <span class="placeholder-tag">${esc(r.status || 'Draft, not for publication')}</span>
            <p class="card-tag" style="display:block;margin-bottom:8px">${esc(r.category)}</p>
            <h3>${esc(r.title)}</h3>
            <p style="margin-top:10px">${esc(r.excerpt)}</p>
          </div>
          <a class="card-link" href="insight-article.html?slug=${encodeURIComponent(r.slug)}">Read draft &rarr;</a>
        </article>
      `).join('');
    }
  }

  /* 7. Legal mobile table of contents dropdown */
  const legalSelect = document.getElementById('legal-toc-select');
  if (legalSelect) {
    legalSelect.addEventListener('change', () => {
      if (!legalSelect.value) return;
      const target = document.getElementById(legalSelect.value);
      if (target) target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    });
  }

  /* 8. Shared accessible form validation & stub submission */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const URL_RE = /^https?:\/\/\S+\.\S+$/i;

  function setupForm({ formId, doneId, summaryId, noteId, submitId, idleLabel, busyLabel, validate, resetExtras }) {
    const form = document.getElementById(formId);
    if (!form) return;

    const done = document.getElementById(doneId);
    const summary = document.getElementById(summaryId);
    const note = document.getElementById(noteId);
    const submitBtn = document.getElementById(submitId);
    const resetBtn = done ? done.querySelector('[data-reset-form]') : null;

    const setFieldError = (input, errId, msg) => {
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = msg;
      if (input) {
        if (msg) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
      return msg ? { input, id: input ? input.id : '', msg } : null;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (note) note.textContent = '';
      if (summary) {
        summary.hidden = true;
        summary.innerHTML = '';
      }

      /* Honeypot check */
      const hp = form.querySelector('input[name="website"]');
      if (hp && hp.value.trim() !== '') {
        form.hidden = true;
        if (done) {
          done.hidden = false;
          done.focus();
        }
        return;
      }

      const errors = validate(setFieldError).filter(Boolean);
      if (errors.length) {
        if (summary) {
          summary.innerHTML = `
            <h3>Please fix ${errors.length} ${errors.length === 1 ? 'item' : 'items'} below:</h3>
            <ul>${errors.map((er) => `<li><a href="#${esc(er.id)}">${esc(er.msg)}</a></li>`).join('')}</ul>
          `;
          summary.hidden = false;
          summary.focus();
        } else if (errors[0].input) {
          errors[0].input.focus();
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = busyLabel;
      }

      try {
        if (FORM_ENDPOINT) {
          const resp = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
          });
          if (!resp.ok) throw new Error('Submission failed');
        } else {
          /* Stub delay when FORM_ENDPOINT is not configured yet */
          await new Promise((resolve) => setTimeout(resolve, 650));
        }

        form.hidden = true;
        if (done) {
          done.hidden = false;
          done.focus();
        }
      } catch (_err) {
        if (note) {
          note.textContent = 'We could not send your submission right now. Please try again or email us directly.';
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = idleLabel;
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
        form.querySelectorAll('.err').forEach((el) => { el.textContent = ''; });
        if (summary) summary.hidden = true;
        if (note) note.textContent = '';
        if (resetExtras) resetExtras();
        if (done) done.hidden = true;
        form.hidden = false;
        const first = form.querySelector('input, select, textarea');
        if (first) first.focus();
      });
    }
  }

  /* Contact form */
  setupForm({
    formId: 'contact-form',
    doneId: 'contact-done',
    summaryId: 'contact-summary',
    noteId: 'contact-note',
    submitId: 'contact-submit',
    idleLabel: 'Send Enquiry',
    busyLabel: 'Sending...',
    validate: (err) => {
      const name = document.getElementById('contact-name');
      const email = document.getElementById('contact-email');
      const type = document.getElementById('contact-type');
      const msg = document.getElementById('contact-message');
      const consent = document.getElementById('contact-consent');
      return [
        err(name, 'e-contact-name', name.value.trim().length > 1 ? '' : 'Enter your name.'),
        err(email, 'e-contact-email', EMAIL_RE.test(email.value.trim()) ? '' : 'Enter a valid work email address.'),
        err(type, 'e-contact-type', type.value ? '' : 'Choose an enquiry type.'),
        err(msg, 'e-contact-message', msg.value.trim().length > 4 ? '' : 'Tell us a little about your enquiry.'),
        err(consent, 'e-contact-consent', consent.checked ? '' : 'Please agree to the Privacy Policy.')
      ];
    }
  });

  /* Careers application form */
  setupForm({
    formId: 'careers-form',
    doneId: 'careers-done',
    summaryId: 'careers-summary',
    noteId: 'careers-note',
    submitId: 'careers-submit',
    idleLabel: 'Submit Application',
    busyLabel: 'Submitting...',
    validate: (err) => {
      const name = document.getElementById('career-name');
      const email = document.getElementById('career-email');
      const role = document.getElementById('career-role');
      const cvUrl = document.getElementById('career-cv-url');
      const cvFile = document.getElementById('career-cv-file');
      const consent = document.getElementById('career-consent');

      const hasUrl = cvUrl.value.trim().length > 0;
      const hasFile = cvFile && cvFile.files && cvFile.files.length > 0;
      let cvMsg = '';
      if (!hasUrl && !hasFile) {
        cvMsg = 'Provide a CV / portfolio link or upload a CV file.';
      } else if (hasUrl && !URL_RE.test(cvUrl.value.trim())) {
        cvMsg = 'Enter a valid link starting with https:// or http://.';
      }

      return [
        err(name, 'e-career-name', name.value.trim().length > 1 ? '' : 'Enter your full name.'),
        err(email, 'e-career-email', EMAIL_RE.test(email.value.trim()) ? '' : 'Enter a valid email address.'),
        err(role, 'e-career-role', role.value ? '' : 'Select the role you are applying for.'),
        err(cvUrl, 'e-career-cv', cvMsg),
        err(consent, 'e-career-consent', consent.checked ? '' : 'Please agree to the Privacy Policy.')
      ];
    }
  });
})();
