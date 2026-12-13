import client from './client'

export async function register(credentials) {
  const { data } = await client.post('/api/auth/register', credentials)
  return data
}

export async function login(credentials) {
  const { data } = await client.post('/api/auth/login', credentials)
  return data
}

export async function me() {
  const { data } = await client.get('/api/auth/me')
  return data.user ?? data
}
