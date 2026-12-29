// src/components/Input.jsx
import FormField from './FormField.jsx';
import { classNames } from '../utils/classNames.js';

const DEFAULT_TYPE = 'text';

export default function Input({ label, hint, error, required, type = DEFAULT_TYPE, className, ref, ...rest }) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          ref={ref}
          id={id}
          type={type}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={classNames('field__control', invalid && 'is-invalid')}
          {...rest}
        />
      )}
    </FormField>
  );
}