import React from 'react'
import styles from './Input.module.css'

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'time'
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  size?: 'sm' | 'md' | 'lg'
  icon?: string
}

export default function Input({
  type = 'text',
  value,
  onChange,
  placeholder = '',
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  size = 'md',
  icon
}: InputProps) {
  const inputClass = [
    styles.input,
    styles[size],
    error && styles.error,
    disabled && styles.disabled,
    icon && styles.withIcon,
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={styles.inputWrapper}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={styles.inputContainer}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={inputClass}
        />
      </div>
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  )
}

interface TextAreaProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  rows?: number
}

export function TextArea({
  value,
  onChange,
  placeholder = '',
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  rows = 4
}: TextAreaProps) {
  const textareaClass = [
    styles.textarea,
    error && styles.error,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={styles.inputWrapper}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={textareaClass}
        rows={rows}
      />
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  )
}

interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

export function Select({
  value,
  onChange,
  options,
  placeholder = 'Выберите вариант',
  label,
  error,
  disabled = false,
  required = false,
  className = ''
}: SelectProps) {
  const selectClass = [
    styles.select,
    error && styles.error,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={styles.inputWrapper}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        className={selectClass}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  )
}