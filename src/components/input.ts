import { createEl } from '../lib/dom';

export interface InputFieldOptions {
  id: string;
  name: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'password' | 'search';
  value?: string;
  placeholder?: string;
  unit?: string;
  prefix?: string;
  helperText?: string;
  errorText?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number | 'any';
  inputMode?: 'text' | 'numeric' | 'decimal' | 'email' | 'search';
  autocomplete?: string;
  onInput?: (value: string) => void;
}

export interface InputFieldHandle {
  wrapper: HTMLDivElement;
  input: HTMLInputElement;
  setError: (message: string | null) => void;
}

/**
 * Membuat field input form lengkap dengan label terhubung, satuan,
 * dan pesan validasi aksesibel (`aria-describedby` + `aria-invalid`).
 */
export function createInputField(options: InputFieldOptions): InputFieldHandle {
  const helperId = `${options.id}-helper`;
  const errorId = `${options.id}-error`;

  const labelEl = createEl('label', {
    className: 'block text-sm font-semibold text-slate-900',
    attrs: { for: options.id },
    text: options.label,
  });

  const prefixEl = options.prefix
    ? createEl('span', {
        className: 'pl-3.5 text-sm font-bold text-slate-600 select-none',
        text: options.prefix,
      })
    : null;

  const inputEl = createEl('input', {
    id: options.id,
    className:
      'min-h-11 w-full bg-transparent px-3.5 py-2.5 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none tabular-nums',
    attrs: {
      name: options.name,
      type: options.type ?? 'text',
      value: options.value,
      placeholder: options.placeholder,
      required: options.required,
      min: options.min,
      max: options.max,
      step: options.step,
      inputmode: options.inputMode,
      autocomplete: options.autocomplete,
      'aria-invalid': options.errorText ? 'true' : 'false',
    },
  });

  const unitEl = options.unit
    ? createEl('span', {
        className: 'pr-3.5 text-sm font-semibold text-slate-500 select-none',
        text: options.unit,
      })
    : null;

  const boxEl = createEl('div', {
    className:
      'mt-1.5 flex items-center rounded-xl border-[1.5px] bg-white transition-colors focus-within:border-emerald-600 ' +
      (options.errorText ? 'border-red-600' : 'border-slate-300'),
    children: [prefixEl, inputEl, unitEl],
  });

  const helperEl = options.helperText
    ? createEl('p', {
        id: helperId,
        className: 'mt-1 text-xs font-medium text-slate-600',
        text: options.helperText,
      })
    : null;

  const errorEl = createEl('p', {
    id: errorId,
    className: options.errorText ? 'mt-1 text-xs font-semibold text-red-600' : 'hidden',
    attrs: { role: 'alert' },
    text: options.errorText ?? '',
  });

  const describedByIds = [options.helperText ? helperId : '', options.errorText ? errorId : '']
    .filter(Boolean)
    .join(' ');
  if (describedByIds) {
    inputEl.setAttribute('aria-describedby', describedByIds);
  }

  if (options.onInput) {
    inputEl.addEventListener('input', () => options.onInput?.(inputEl.value));
  }

  const wrapper = createEl('div', {
    className: 'w-full',
    children: [labelEl, boxEl, helperEl, errorEl],
  });

  const setError = (message: string | null) => {
    if (message) {
      errorEl.textContent = message;
      errorEl.className = 'mt-1 text-xs font-semibold text-red-600';
      boxEl.classList.remove('border-slate-300');
      boxEl.classList.add('border-red-600');
      inputEl.setAttribute('aria-invalid', 'true');
      inputEl.setAttribute(
        'aria-describedby',
        [options.helperText ? helperId : '', errorId].filter(Boolean).join(' '),
      );
    } else {
      errorEl.textContent = '';
      errorEl.className = 'hidden';
      boxEl.classList.remove('border-red-600');
      boxEl.classList.add('border-slate-300');
      inputEl.setAttribute('aria-invalid', 'false');
      if (options.helperText) {
        inputEl.setAttribute('aria-describedby', helperId);
      } else {
        inputEl.removeAttribute('aria-describedby');
      }
    }
  };

  return { wrapper, input: inputEl, setError };
}
