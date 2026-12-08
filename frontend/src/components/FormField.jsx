import { useState } from 'react'
import { passwordChecks } from '../validation.js'

const requirementsList = {
  longEnough: 'At least 8 characters',
  uppercase: 'One uppercase letter',
  lowercase: 'One lowercase letter',
  number: 'One number',
  special: 'One special character',
  withinLimit: 'No more than 72 UTF-8 bytes',
}

export default function FormField({ id, label, error, type = 'text', requirements, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const checks = requirements ? passwordChecks(inputProps.value) : null
  const descriptions = [error && id + '-error', checks && id + '-requirements'].filter(Boolean).join(' ')

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={password ? 'password-control' : undefined}>
        <input {...inputProps} id={id} required type={password && visible ? 'text' : type}
          aria-invalid={error ? true : undefined} aria-describedby={descriptions || undefined} />
        {password && (
          <button type="button" className="password-toggle" aria-controls={id}
            aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
            onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</button>
        )}
      </div>
      {checks && (
        <ul className="password-rules" id={id + '-requirements'}>
          {Object.entries(requirementsList).map(([rule, label]) => (
            <li key={rule} data-met={checks[rule]}>{checks[rule] ? 'Met' : 'Required'} · {label}</li>
          ))}
        </ul>
      )}
      {error && <p className="field-error" id={id + '-error'}>{error}</p>}
    </div>
  )
}
