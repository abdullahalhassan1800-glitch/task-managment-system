import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { AuthLayout, AuthLink } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { homeForRole } from '../../lib/navigation'

export function ForgotPasswordPage() {
  const { user, loading, resetPassword } = useAuth()
  const { showToast } = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  if (!loading && user) {
    return <Navigate to={homeForRole(user.role)} replace />
  }

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!email.trim()) {
      setError('Email is required')
      return
    }
    setSubmitting(true)
    try {
      await resetPassword(email)
      setSent(true)
      showToast('Password reset email sent', 'info')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send reset email'
      setError(msg.includes('user-not-found') ? 'No account found with this email' : msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      footer={
        <>
          Remembered it? <AuthLink to="/login">Back to sign in</AuthLink>
        </>
      }
    >
      <h2 className="text-2xl font-bold text-slate-900">Forgot password</h2>
      <p className="mt-1 text-sm text-slate-500">
        {sent ? 'Check your inbox for the reset link.' : 'Enter your email and we will send you a reset link.'}
      </p>

      {sent ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-emerald-500" />
          <p className="mt-3 text-sm font-medium text-emerald-800">
            A password reset link has been sent to <span className="font-bold">{email}</span>
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
          <Input
            type="email"
            label="Email address"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            error={error}
          />
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
