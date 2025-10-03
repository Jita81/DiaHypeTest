import './FormField.css';

/**
 * Reusable form field component with accessibility support
 */
function FormField({
  label,
  type = 'text',
  value,
  onChange,
  error,
  helpText,
  required = false,
  options = [],
  ...props
}) {
  const id = `field-${label.toLowerCase().replace(/\s+/g, '-')}`;

  const handleChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="required-mark" aria-label="required">*</span>}
      </label>

      {type === 'textarea' ? (
        <textarea
          id={id}
          value={value}
          onChange={handleChange}
          className="form-input"
          aria-describedby={helpText ? `${id}-help` : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-required={required}
          {...props}
        />
      ) : type === 'select' ? (
        <select
          id={id}
          value={value}
          onChange={handleChange}
          className="form-input"
          aria-describedby={helpText ? `${id}-help` : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-required={required}
          {...props}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={handleChange}
          className="form-input"
          aria-describedby={helpText ? `${id}-help` : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-required={required}
          {...props}
        />
      )}

      {helpText && (
        <p id={`${id}-help`} className="form-help-text">
          {helpText}
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
