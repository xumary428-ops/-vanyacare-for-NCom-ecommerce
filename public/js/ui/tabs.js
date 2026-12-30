/**
 * Accessible service tabs controller (click + ArrowLeft/ArrowRight/Home/End).
 */
import { announce } from '../utils/dom.js';
import { t } from '../i18n/i18n.js';

export function initTabs() {
  const tablist = document.querySelector('[role="tablist"]');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  const activate = (targetTab, { shouldFocus = false, shouldAnnounce = true } = {}) => {
    for (const tab of tabs) {
      const isSelected = tab === targetTab;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !isSelected;
    }
    if (shouldFocus) targetTab.focus();
    if (shouldAnnounce) {
      const label = targetTab.textContent?.trim() || '';
      if (label) announce(t('a11y.tabChanged', { label }));
    }
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => activate(tab, { shouldFocus: false, shouldAnnounce: true }));
    tab.addEventListener('keydown', (event) => {
      const idx = tabs.indexOf(tab);
      if (idx === -1) return;
      let nextIdx = null;
      if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx !== null) {
        event.preventDefault();
        activate(tabs[nextIdx], { shouldFocus: true, shouldAnnounce: true });
      }
    });
  }
}
