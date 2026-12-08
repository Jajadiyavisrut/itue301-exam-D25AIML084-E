export const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export function passwordChecks(password) {
  return {
    longEnough: [...password].length >= 8,
    withinLimit: new TextEncoder().encode(password).length <= 72,
  }
}

export function passwordError(password) {
  const { longEnough, withinLimit } = passwordChecks(password)
  if (!longEnough) return 'Enter at least 8 characters.'
  if (!withinLimit) return 'Use a password of 72 UTF-8 bytes or fewer.'
  return ''
}
