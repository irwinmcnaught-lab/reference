const STORAGE_KEY = 'reference-studio-references';

function createDemoReferences() {
  const addedAt = new Date().toISOString();
  return [
    {
      id: 'demo-1',
      type: 'Journal article',
      title: 'The architecture of information',
      author: 'Wurman, R. S.',
      year: '1997',
      publisher: 'Graphis Press',
      addedAt
    },
    {
      id: 'demo-2',
      type: 'Book',
      title: 'Designing with type',
      author: 'Lupton, E.',
      year: '2010',
      publisher: 'Princeton Architectural Press',
      addedAt
    },
    {
      id: 'demo-3',
      type: 'Web article',
      title: 'A vocabulary of information architecture',
      author: 'Rosenfeld, L., Morville, P., & Arango, J.',
      year: '2015',
      publisher: "O'Reilly Media",
      addedAt
    }
  ];
}

function readReferences() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    const demoReferences = createDemoReferences();
    writeReferences(demoReferences);
    return demoReferences;
  }

  const references = JSON.parse(stored);
  if (!Array.isArray(references)) {
    throw new Error('Saved reference data is invalid. Use Reset demo to restore it.');
  }
  return references;
}

function writeReferences(references) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(references));
}

function formatCitation(reference) {
  const author = (reference.author || '').trim().replace(/[.\s]+$/, '');
  const year = (reference.year || '').trim() || 'n.d.';
  const title = (reference.title || '').trim().replace(/[.\s]+$/, '');
  const publisher = (reference.publisher || '').trim().replace(/[.\s]+$/, '');
  return `${author}. (${year}). ${title}.${publisher ? ` ${publisher}.` : ''}`;
}

function setStatus(element, message, isError) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('is-error', Boolean(isError));
}

function formatAddedDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Added recently';

  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Added today';
  return `Added ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

function renderReferences(references) {
  const list = document.getElementById('reference-list');
  const count = document.getElementById('saved-count');
  if (!list || !count) return;

  count.textContent = `${references.length} saved ${references.length === 1 ? 'reference' : 'references'}`;
  list.replaceChildren();

  if (references.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-references';
    emptyMessage.textContent = 'No references yet. Add a reference to get started.';
    list.append(emptyMessage);
    return;
  }

  references.forEach((reference) => {
    const card = document.createElement('article');
    card.className = 'reference-card';

    const type = document.createElement('span');
    type.className = 'reference-type';
    type.textContent = reference.type || 'Reference';

    const title = document.createElement('h2');
    title.textContent = reference.title || 'Untitled reference';

    const citation = document.createElement('p');
    citation.textContent = formatCitation(reference);

    const meta = document.createElement('span');
    meta.className = 'reference-meta';
    meta.textContent = formatAddedDate(reference.addedAt);

    card.append(type, title, citation, meta);
    list.append(card);
  });
}

function renderCitationList(references) {
  const output = document.getElementById('citation-output');
  const list = document.getElementById('citation-list');
  if (!output || !list) return;

  list.replaceChildren();
  references.forEach((reference) => {
    const item = document.createElement('li');
    item.textContent = formatCitation(reference);
    list.append(item);
  });
  output.hidden = false;
}

async function copyText(text) {
  let clipboardError;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      clipboardError = error;
    }
  }

  const temporaryInput = document.createElement('textarea');
  temporaryInput.value = text;
  temporaryInput.setAttribute('readonly', '');
  temporaryInput.style.position = 'fixed';
  temporaryInput.style.opacity = '0';
  document.body.append(temporaryInput);
  temporaryInput.select();

  try {
    if (!document.execCommand('copy')) {
      throw clipboardError || new Error('Clipboard access is unavailable.');
    }
  } finally {
    temporaryInput.remove();
  }
}

function initializeBibliography() {
  const list = document.getElementById('reference-list');
  if (!list) return;

  const status = document.getElementById('app-status');
  let references;
  try {
    references = readReferences();
    renderReferences(references);
  } catch (error) {
    renderReferences([]);
    setStatus(status, `Could not load saved references: ${error.message}`, true);
    return;
  }

  document.getElementById('generate-citations').addEventListener('click', () => {
    renderCitationList(references);
    setStatus(status, 'Citations generated in APA 7 format.', false);
  });

  document.getElementById('copy-citations').addEventListener('click', async () => {
    const citationText = references.map(formatCitation).join('\n\n');
    if (!citationText) {
      setStatus(status, 'There are no citations to copy.', true);
      return;
    }

    try {
      await copyText(citationText);
      renderCitationList(references);
      setStatus(status, 'Citations copied to the clipboard.', false);
    } catch (error) {
      renderCitationList(references);
      setStatus(status, `Could not copy citations. Select and copy the generated text instead. ${error.message}`, true);
    }
  });

  document.getElementById('reset-demo').addEventListener('click', () => {
    if (!window.confirm('Reset the bibliography to the original sample references? New references will be removed.')) return;
    try {
      references = createDemoReferences();
      writeReferences(references);
      renderReferences(references);
      document.getElementById('citation-output').hidden = true;
      setStatus(status, 'Demo references restored.', false);
    } catch (error) {
      setStatus(status, `Could not reset the bibliography: ${error.message}`, true);
    }
  });
}

function updateCitationPreview(form) {
  const preview = document.getElementById('citation-preview-text');
  if (!preview) return;

  const author = form.elements.namedItem('author').value.trim();
  const title = form.elements.namedItem('title').value.trim();
  const year = form.elements.namedItem('year').value.trim();
  const publisher = form.elements.namedItem('publisher').value.trim();
  if (!author && !title) {
    preview.textContent = 'Enter a title and author to preview the citation.';
    return;
  }

  preview.textContent = formatCitation({ author: author || '[Author]', title: title || '[Title]', year, publisher });
}

function initializeReferenceForm() {
  const form = document.getElementById('reference-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  form.addEventListener('input', () => updateCitationPreview(form));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const reference = {
      id: `reference-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: 'Reference',
      title: form.elements.namedItem('title').value.trim(),
      author: form.elements.namedItem('author').value.trim(),
      year: form.elements.namedItem('year').value.trim(),
      publisher: form.elements.namedItem('publisher').value.trim(),
      addedAt: new Date().toISOString()
    };

    try {
      const references = readReferences();
      references.push(reference);
      writeReferences(references);
      window.location.href = 'index.html';
    } catch (error) {
      setStatus(status, `Could not save this reference: ${error.message}`, true);
    }
  });
}

initializeBibliography();
initializeReferenceForm();
