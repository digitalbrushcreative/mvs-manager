import { cloneElement, forwardRef, isValidElement, useId } from 'react';
import clsx from 'clsx';
import styles from './Form.module.css';

export function FormField({ label, hint, required, error, children, className, fullWidth }) {
  const autoId = useId();
  const msgId = useId();
  // Tie the label and message to the field when the child is one of our inputs.
  const control = isValidElement(children) && FIELD_TYPES.has(children.type) ? children : null;
  const fieldId = control ? (control.props.id ?? autoId) : undefined;
  const field = control
    ? cloneElement(control, {
        id: fieldId,
        'aria-invalid': error ? true : control.props['aria-invalid'],
        'aria-describedby':
          [control.props['aria-describedby'], error || hint ? msgId : null].filter(Boolean).join(' ') || undefined,
      })
    : children;
  return (
    <div className={clsx(styles.field, fullWidth && styles.fullWidth, className)}>
      {label ? (
        <label className={styles.label} htmlFor={fieldId}>
          {label}
          {required ? <span className={styles.required}>*</span> : null}
        </label>
      ) : null}
      {field}
      {error ? (
        <div className={styles.error} id={msgId}>
          {error}
        </div>
      ) : hint ? (
        <div className={styles.hint} id={msgId}>
          {hint}
        </div>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={clsx(styles.input, className)} {...rest} />;
});

export const Textarea = forwardRef(function Textarea({ className, rows = 3, ...rest }, ref) {
  return <textarea ref={ref} rows={rows} className={clsx(styles.input, styles.textarea, className)} {...rest} />;
});

export const Select = forwardRef(function Select({ className, children, ...rest }, ref) {
  return (
    <select ref={ref} className={clsx(styles.input, styles.select, className)} {...rest}>
      {children}
    </select>
  );
});

export function FormGrid({ columns = 2, children, className }) {
  return (
    <div className={clsx(styles.grid, className)} style={{ '--cols': columns }}>
      {children}
    </div>
  );
}

const FIELD_TYPES = new Set([Input, Textarea, Select, 'input', 'textarea', 'select']);
