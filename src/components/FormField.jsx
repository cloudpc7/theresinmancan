// src/components/FormField.jsx (shared by Input and TextArea)
import { useId } from 'react';
import { classNames } from '../utils/classNames.js';

export default function FormField({ label, hint, error, required, className, children }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const control = children({ id, describedBy, invalid: Boolean(error) });

  return (
    <div className={classNames('field', error && 'field--error', className)}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && <p id={hintId} className="field__hint">{hint}</p>}
      {control}
      {error && <p id={errorId} className="field__error" role="alert">{error}</p>}
    </div>
  );
}