import { useId } from 'react';

/** Label + control + hint/error wrapper. `children` receives the generated id. */
export function Field({ label, required, error, hint, className = '', children }) {
  const id = useId();
  return (
    <div className={`field ${className}`}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label} {required && <span className="req">*</span>}
        </label>
      )}
      {typeof children === 'function' ? children(id) : children}
      {error ? <span className="field__error">{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
    </div>
  );
}

export function TextInput({ label, required, error, hint, className, inputClassName = '', ...props }) {
  return (
    <Field label={label} required={required} error={error} hint={hint} className={className}>
      {(id) => <input id={id} className={`input ${error ? 'has-error' : ''} ${inputClassName}`} {...props} />}
    </Field>
  );
}

export function SelectInput({ label, required, error, hint, className, options, inputClassName = '', ...props }) {
  return (
    <Field label={label} required={required} error={error} hint={hint} className={className}>
      {(id) => (
        <select id={id} className={`select ${error ? 'has-error' : ''} ${inputClassName}`} {...props}>
          {options.map((o) => {
            const option = typeof o === 'string' ? { value: o, label: o } : o;
            return (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            );
          })}
        </select>
      )}
    </Field>
  );
}

export function TextArea({ label, required, error, hint, className, ...props }) {
  return (
    <Field label={label} required={required} error={error} hint={hint} className={className}>
      {(id) => <textarea id={id} className={`textarea ${error ? 'has-error' : ''}`} {...props} />}
    </Field>
  );
}
