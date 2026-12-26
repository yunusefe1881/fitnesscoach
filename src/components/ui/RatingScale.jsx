import { useId } from 'react';

/** One answer out of a short list of labelled options. `value` is the 1-based position. */
export function RatingScale({ label, options, value, onChange }) {
  const name = useId();
  return (
    <fieldset className="rating">
      <legend>{label}</legend>
      <div className="rating__options">
        {options.map((option, i) => (
          <label key={option} className="rating__option">
            <input type="radio" name={name} checked={value === i + 1} onChange={() => onChange(i + 1)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
