import { useId } from "react";

export default function Field({ label, error, className = "", ...props }) {
  const id = useId();
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`field-input${error ? " has-error" : ""} ${className}`}
        {...props}
      />
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
