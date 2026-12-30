/**
 * Safe DOM helpers — strictly avoids innerHTML / outerHTML / insertAdjacentHTML.
 */

const BLOCKED_ATTRS = new Set(['innerhtml', 'outerhtml', 'srcdoc']);

function appendChildSafe(parent, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) {
    for (const item of child) appendChildSafe(parent, item);
    return;
  }
  if (typeof Node !== 'undefined' && child instanceof Node) {
    parent.appendChild(child);
    return;
  }
  parent.appendChild(document.createTextNode(String(child)));
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  if (attrs && typeof attrs === 'object') {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      const lowerKey = key.toLowerCase();
      if (BLOCKED_ATTRS.has(lowerKey)) continue;

      if (key === 'className' || key === 'class') {
        node.className = String(value);
      } else if (key === 'text' || key === 'textContent') {
        node.textContent = String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dataKey, dataVal] of Object.entries(value)) {
          if (dataVal !== null && dataVal !== undefined && dataVal !== false) {
            node.dataset[dataKey] = String(dataVal);
          }
        }
      } else if (lowerKey.startsWith('on') && typeof value === 'function') {
        node.addEventListener(lowerKey.slice(2), value);
      } else if (value === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  appendChildSafe(node, children);
  return node;
}

export function clear(node) {
  if (!node) return;
  if (typeof node.replaceChildren === 'function') {
    node.replaceChildren();
    return;
  }
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function announce(message) {
  if (typeof document === 'undefined') return;
  const region = document.getElementById('live-announcer') || document.querySelector('[role="status"]');
  if (!region) return;
  const text = message == null ? '' : String(message);
  region.textContent = '';
  const update = () => { region.textContent = text; };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(update);
  else setTimeout(update, 0);
}
