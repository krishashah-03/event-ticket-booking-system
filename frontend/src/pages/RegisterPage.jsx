import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import SubmitButton from '../components/SubmitButton'
import useAuth from '../context/useAuth'
import { getErrorMessages } from '../utils/errors'
import { validateCredentials } from '../utils/validation'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email_address: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [apiErrors, setApiErrors] = useState([])
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setApiErrors([])

    const errors = validateCredentials(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setLoading(true)
    try {
      await register({ email_address: form.email_address.trim(), password: form.password })
      toast.success('Account created successfully. Please log in.')
      navigate('/login')
    } catch (error) {
      setApiErrors(getErrorMessages(error))
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Sign up to browse and book events."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert messages={apiErrors} />
        <FormField
          id="email_address"
          name="email_address"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email_address}
          onChange={handleChange}
          error={fieldErrors.email_address}
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <SubmitButton loading={loading} loadingLabel="Creating account…">
          Create account
        </SubmitButton>
      </form>
    </AuthLayout>
  )
}
