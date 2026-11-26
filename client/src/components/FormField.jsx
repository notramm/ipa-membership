export function Field({ label, required, error, hint, children, id }) {
  return (
    <div className="field">
      {label && (
        <label
          className={`field__label${required ? ' field__label--required' : ''}`}
          htmlFor={id}
        >
          {label}
        </label>
      )}
      {children}
      {hint && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error" role="alert">{error}</span>}
    </div>
  );
}

export function Input({ id, error, ...props }) {
  return (
    <input
      id={id}
      className={`field__input${error ? ' field__input--error' : ''}`}
      {...props}
    />
  );
}

export function Select({ id, error, children, ...props }) {
  return (
    <select
      id={id}
      className={`field__select${error ? ' field__select--error' : ''}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ id, error, ...props }) {
  return (
    <textarea
      id={id}
      className={`field__textarea${error ? ' field__textarea--error' : ''}`}
      {...props}
    />
  );
}
