// src/components/TextArea.jsx
import FormField from './FormField.jsx';
import { classNames } from '../utils/classNames.js';

const DEFAULT_ROWS = 4;

export default function TextArea({ label, hint, error, required, rows = DEFAULT_ROWS, className, ref, ...rest }) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <textarea
          ref={ref}
          id={id}
          rows={rows}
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