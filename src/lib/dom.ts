import './fonts';
import { createElement, type IconNode } from 'lucide';

/**
 * Helper DOM aman anti-XSS.
 * Prinsip: tidak pernah memakai `innerHTML` untuk konten dinamis dari pengguna atau database.
 * Seluruh teks dimasukkan melalui `textContent` atau `document.createTextNode`.
 */

export type DomChild = Node | string | number | null | undefined | false;

export interface CreateElementOptions {
  className?: string;
  id?: string;
  attrs?: Record<string, string | number | boolean | undefined>;
  text?: string;
  children?: DomChild[];
  on?: Partial<Record<keyof HTMLElementEventMap, (event: Event) => void>>;
}

/**
 * Membuat elemen HTML secara aman dengan atribut, event listener, dan anak-anaknya.
 */
export function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: CreateElementOptions = {},
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);

  if (options.id) {
    el.id = options.id;
  }

  if (options.className) {
    el.className = options.className;
  }

  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      if (value === undefined || value === false) {
        continue;
      }
      if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }

  if (options.text !== undefined) {
    el.textContent = options.text;
  }

  if (options.children) {
    appendChildren(el, options.children);
  }

  if (options.on) {
    for (const [eventName, handler] of Object.entries(options.on)) {
      if (handler) {
        el.addEventListener(eventName, handler);
      }
    }
  }

  return el;
}

/**
 * Menambahkan daftar anak DOM atau string aman ke elemen induk.
 */
export function appendChildren(parent: Element, children: DomChild[]): void {
  for (const child of children) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

/**
 * Mengosongkan isi elemen dan opsional menggantinya dengan anak-anak baru.
 */
export function replaceContent(parent: Element, children: DomChild[] = []): void {
  const nodes: Node[] = [];
  for (const child of children) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    nodes.push(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  parent.replaceChildren(...nodes);
}

/**
 * Membuat ikon SVG Lucide dengan atribut aksesibilitas (`aria-hidden="true"` default untuk ikon dekoratif).
 */
export function createLucideIcon(
  iconNode: IconNode,
  options: { className?: string; size?: number; label?: string } = {},
): SVGElement {
  const size = options.size ?? 18;
  const svg = createElement(iconNode, {
    width: size,
    height: size,
    'stroke-width': 2,
    class: options.className ?? 'shrink-0',
    ...(options.label
      ? { role: 'img', 'aria-label': options.label }
      : { 'aria-hidden': 'true', focusable: 'false' }),
  });
  return svg;
}
