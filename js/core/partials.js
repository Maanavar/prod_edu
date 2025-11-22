// js/core/partials.js
// Handles loading HTML partials (header, footer) via data-include attributes

export async function loadPartialElement(el) {
  const filePath = el.getAttribute('data-include');
  if (!filePath) {
    console.warn('[Partials] data-include is empty on element:', el);
    return false;
  }

  try {
    const res = await fetch(filePath, {
      method: 'GET',
      headers: { Accept: 'text/html' },
      cache: 'force-cache',
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const html = await res.text();
    if (!html || html.trim() === '') {
      throw new Error('Empty response');
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    const children = Array.from(wrapper.children);

    if (!children.length) {
      throw new Error('No root elements in partial');
    }

    el.replaceWith(...children);
    return true;
  } catch (err) {
    console.error('[Partials] Failed to load', filePath, err);

    // Optional dev error UI
    el.outerHTML = `
      <div style="padding: 1rem; background: #fee; border: 1px solid #fcc; border-radius: 0.5rem; margin: 1rem 0;">
        <strong>Error loading ${filePath}</strong><br>
        <small>${err.message}</small>
      </div>
    `;
    return false;
  }
}

export async function loadAllPartials() {
  const includeEls = Array.from(document.querySelectorAll('[data-include]'));
  if (!includeEls.length) {
    console.log('[Partials] No partials found on this page.');
    return;
  }

  console.log(`[Partials] Found ${includeEls.length} partial(s) to load`);

  const results = await Promise.allSettled(includeEls.map(el => loadPartialElement(el)));
  const successCount = results.filter(r => r.status === 'fulfilled' && r.value).length;

  console.log(`[Partials] Loaded ${successCount}/${includeEls.length} partial(s) successfully`);
}
