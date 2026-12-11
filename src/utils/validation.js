/**
 * Tiny declarative validator.
 *   validate(values, { email: [required(), email()], age: [number({ min: 10 })] })
 * returns { field: 'message' } for every failing field (empty object = valid).
 */
const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

export const required = (message = 'This field is required') => (v) => (isEmpty(v) ? message : null);

export const minLength = (n, message) => (v) =>
  !isEmpty(v) && String(v).trim().length < n ? message || `Must be at least ${n} characters` : null;

export const maxLength = (n, message) => (v) =>
  !isEmpty(v) && String(v).trim().length > n ? message || `Must be at most ${n} characters` : null;

export const email = (message = 'Enter a valid email address') => (v) =>
  !isEmpty(v) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? message : null;

export const number = ({ min, max, integer = false } = {}, message) => (v) => {
  if (isEmpty(v)) return null;
  const n = Number(v);
  if (Number.isNaN(n)) return message || 'Must be a number';
  if (integer && !Number.isInteger(n)) return message || 'Must be a whole number';
  if (min !== undefined && n < min) return message || `Must be at least ${min}`;
  if (max !== undefined && n > max) return message || `Must be at most ${max}`;
  return null;
};

export function validate(values, schema) {
  const errors = {};
  Object.entries(schema).forEach(([field, rules]) => {
    for (const rule of rules) {
      const error = rule(values[field], values);
      if (error) {
        errors[field] = error;
        break;
      }
    }
  });
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;

/** Converts '' to null and numeric strings to numbers. */
export function toNumberOrNull(value) {
  if (isEmpty(value)) return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}
