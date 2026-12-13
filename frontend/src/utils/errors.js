// The API returns either `errors` (an array) or `error` (a string).
export function getErrorMessages(error) {
  const data = error?.response?.data

  if (Array.isArray(data?.errors) && data.errors.length > 0) return data.errors
  if (typeof data?.error === 'string' && data.error) return [data.error]
  if (!error?.response) return ['Unable to reach the server. Please try again.']

  return ['Something went wrong. Please try again.']
}
