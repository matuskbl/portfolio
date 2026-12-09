'use strict';

// Tab switching logic with ARIA, keyboard navigation, and URL hash sync
const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

function activateTab(target, updateHash = true) {
  const targetPanel = document.getElementById(`tab-${target}`);
  if (!targetPanel) return;

  tabButtons.forEach((btn) => {
    const isSelected = btn.getAttribute('data-tab') === target;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));
    btn.tabIndex = isSelected ? 0 : -1;
  });

  tabPanels.forEach((panel) => {
    const isMatch = panel.id === `tab-${target}`;
    panel.classList.toggle('active', isMatch);
    panel.hidden = !isMatch;
  });

  if (updateHash && window.location.hash !== `#${target}`) {
    history.replaceState(null, '', `#${target}`);
  }
}

tabButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    activateTab(btn.getAttribute('data-tab'));
  });

  btn.addEventListener('keydown', (e) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabButtons.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      const nextBtn = tabButtons[nextIndex];
      nextBtn.focus();
      activateTab(nextBtn.getAttribute('data-tab'));
    }
  });
});

// Restore tab from URL hash if valid
const initialHash = window.location.hash.replace('#', '');
if (['about', 'projects', 'essay'].includes(initialHash)) {
  activateTab(initialHash, false);
}

// Expandable essay draft loaded safely from external .txt file (no innerHTML)
const toggleEssayBtn = document.getElementById('toggle-essay-btn');
const essayDraftBox = document.getElementById('essay-draft-box');
const essayContent = document.getElementById('essay-content');
let essayLoaded = false;

async function loadEssayDraft() {
  if (essayLoaded) return;

  try {
    const response = await fetch('./essay-draft.txt');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const rawText = await response.text();
    const paragraphs = rawText
      .split(/\r?\n\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    essayContent.replaceChildren();
    paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      essayContent.appendChild(p);
    });

    essayLoaded = true;
  } catch {
    essayContent.replaceChildren();
    const notice = document.createElement('p');
    notice.className = 'essay-fallback';
    notice.textContent =
      'Text eseje sa nepodarilo načítať (pri otvorení lokálne cez file:// prehliadač blokuje fetch). Na GitHub Pages alebo cez lokálny server sa zobrazí automaticky, prípadne si ho môžeš otvoriť priamo v súbore essay-draft.txt.';
    essayContent.appendChild(notice);
  }
}

toggleEssayBtn.addEventListener('click', async () => {
  const isOpen = essayDraftBox.classList.toggle('open');
  essayDraftBox.hidden = !isOpen;
  toggleEssayBtn.setAttribute('aria-expanded', String(isOpen));
  toggleEssayBtn.textContent = isOpen
    ? 'Skryť aktuálny draft'
    : 'Zobraziť aktuálny draft (December 2026)';

  if (isOpen && !essayLoaded) {
    await loadEssayDraft();
  }
});
