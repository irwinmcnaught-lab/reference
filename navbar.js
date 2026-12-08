// Renders the shared navigation and marks the current page for screen readers.
function renderNav() {
  const container = document.getElementById('site-nav');
  if (!container) return;

  // Keep the shared header markup in one place so all pages use the same links.
  container.innerHTML = `
    <header class="site-header">
      <a class="brand" href="index.html" aria-label="Reference Studio home">
        <span class="brand-mark" aria-hidden="true">R</span>
        <span class="brand-name">Reference<small>STUDIO</small></span>
      </a>
    </header>
    <nav class="section-nav" aria-label="Main navigation">
      <div class="section-links">
        <a href="index.html">Design thesis</a>
        <span class="nav-divider" aria-hidden="true">/</span>
        <a href="references.html">Add reference</a>
      </div>
      <span class="avatar" aria-label="Account: AM">AM</span>
    </nav>
  `;

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  container.querySelectorAll('.section-links a').forEach((link) => {
    if (link.getAttribute('href') === currentPage) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

renderNav();
