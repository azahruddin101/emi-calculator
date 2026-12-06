import { useId, useLayoutEffect, useRef } from 'react';

/** "1000000" -> "10,00,000" (Indian digit grouping). Leaves partial input like "12." alone. */
const groupIN = (raw) => {
  if (!/^\d+(\.\d*)?$/.test(raw)) return raw;
  const [int, dec] = raw.split('.');
  return BigInt(int).toLocaleString('en-IN') + (dec !== undefined ? `.${dec}` : '');
};

const clean = (text) => text.replace(/[^\d.]/g, '');

/**
 * Labelled numeric input with an optional prefix/suffix inside the box and
 * a hint or error below it. With `grouped`, the shown value keeps Indian digit
 * grouping while typing, and the caret stays after the same digit.
 */
export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  addon,
  hint,
  error,
  grouped = false,
  inputMode = 'decimal',
}) {
  const id = useId();
  const messageId = `${id}-message`;
  const inputRef = useRef(null);
  const caretDigits = useRef(null); // digits left of the caret after the last edit

  const shown = grouped ? groupIN(value) : value;

  // After the commas move, put the caret back after the same number of digits.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!grouped || caretDigits.current === null || document.activeElement !== el) return;
    let pos = 0;
    for (let seen = 0; pos < shown.length && seen < caretDigits.current; pos += 1) {
      if (shown[pos] !== ',') seen += 1;
    }
    el.setSelectionRange(pos, pos);
    caretDigits.current = null;
  }, [shown, grouped]);

  const handleChange = (e) => {
    if (grouped) {
      const caret = e.target.selectionStart ?? e.target.value.length;
      caretDigits.current = clean(e.target.value.slice(0, caret)).length;
    }
    onChange(clean(e.target.value));
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block sm:mb-1.5 text-sm font-medium text-fg">
        {label}
      </label>

      <div className="flex gap-2">
        <div className="field flex-1" data-invalid={Boolean(error)}>
          {prefix && <span className="whitespace-nowrap pl-3 text-sm text-muted">{prefix}</span>}
          <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            className="w-full min-w-0 bg-transparent px-3 py-2 text-[15px] sm:py-2.5 font-medium tabular-nums text-fg outline-none"
            value={shown}
            onChange={handleChange}
            aria-invalid={Boolean(error)}
            aria-describedby={messageId}
          />
          {suffix && <span className="whitespace-nowrap pr-3 text-sm text-muted">{suffix}</span>}
        </div>
        {addon}
      </div>

      <p
        id={messageId}
        role={error ? 'alert' : undefined}
        className={`mt-1 text-xs sm:mt-1.5 ${error ? 'text-danger' : 'text-muted'}`}
      >
        {error ?? hint}
      </p>
    </div>
  );
}
