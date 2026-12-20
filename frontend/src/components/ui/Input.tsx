import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import styles from './Input.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function Input({ label, error, id, className = '', ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={`form__field ${styles.field}`}>
      <label htmlFor={inputId}>{label}</label>
      <input {...props} id={inputId} className={`${error ? styles.invalid : ''} ${className}`}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : undefined} />
      {error && <span id={`${inputId}-error`} className={styles.error}>{error}</span>}
    </div>
  );
}
