/**
 * Applies Bionic Reading formatting to text nodes by bolding the initial 40-50% of letters.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatBionicWord(word: string): string {
  if (word.length <= 2) return escapeHtml(word);

  let boldLen = 1;
  if (word.length === 3) boldLen = 1;
  else if (word.length <= 5) boldLen = 2;
  else if (word.length <= 8) boldLen = 3;
  else boldLen = Math.ceil(word.length * 0.45);

  const prefix = escapeHtml(word.slice(0, boldLen));
  const suffix = escapeHtml(word.slice(boldLen));

  return `<strong class="bionic-bold">${prefix}</strong>${suffix}`;
}

export function applyBionicReading(html: string): string {
  if (typeof window === 'undefined') return html;

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const walk = (node: Node) => {
    // Skip code blocks, pre tags, and math
    if (
      node.nodeName === 'PRE' ||
      node.nodeName === 'CODE' ||
      node.nodeName === 'STYLE' ||
      node.nodeName === 'SCRIPT'
    ) {
      return;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (!text.trim()) return;

      const replaced = text
        .split(/([a-zA-Z0-9À-ž]+)/g)
        .map((part) => {
          if (/^[a-zA-Z0-9À-ž]+$/.test(part)) {
            return formatBionicWord(part);
          }
          return escapeHtml(part);
        })
        .join('');

      if (replaced !== escapeHtml(text)) {
        const span = doc.createElement('span');
        span.innerHTML = replaced;
        node.parentNode?.replaceChild(span, node);
      }
    } else {
      const children = Array.from(node.childNodes);
      children.forEach((child) => walk(child));
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}
