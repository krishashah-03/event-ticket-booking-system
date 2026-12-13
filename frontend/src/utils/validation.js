const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCredentials({ email_address, password }) {
  const errors = {}

  if (!EMAIL_PATTERN.test(email_address.trim())) {
    errors.email_address = 'Enter a valid email address'
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
  }

  return errors
}
