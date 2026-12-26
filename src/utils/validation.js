/**
 * Tiny declarative validator.
 *   validate(values, { email: [required(), email()], age: [number({ min: 10 })] })
 * returns { field: 'message' } for every failing field (empty object = valid).
 */
const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

export const required = (message = 'Bu alan zorunludur') => (v) => (isEmpty(v) ? message : null);

export const minLength = (n, message) => (v) =>
  !isEmpty(v) && String(v).trim().length < n ? message || `En az ${n} karakter olmalı` : null;

export const maxLength = (n, message) => (v) =>
  !isEmpty(v) && String(v).trim().length > n ? message || `En fazla ${n} karakter olmalı` : null;

export const email = (message = 'Geçerli bir e-posta adresi girin') => (v) =>
  !isEmpty(v) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? message : null;

export const number = ({ min, max, integer = false } = {}, message) => (v) => {
  if (isEmpty(v)) return null;
  const n = Number(v);
  if (Number.isNaN(n)) return message || 'Sayı olmalı';
  if (integer && !Number.isInteger(n)) return message || 'Tam sayı olmalı';
  if (min !== undefined && n < min) return message || `En az ${min} olmalı`;
  if (max !== undefined && n > max) return message || `En fazla ${max} olmalı`;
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
