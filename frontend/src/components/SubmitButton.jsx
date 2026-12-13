import { buttonClasses } from '../utils/styles'

export default function SubmitButton({ loading, loadingLabel, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading}
      className={buttonClasses('primary', { block: true })}
    >
      {loading ? loadingLabel : children}
    </button>
  )
}
