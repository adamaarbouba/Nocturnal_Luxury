import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, dashboardPathFor } from '../../context/AuthContext'
import { AuthShell, ErrorList, Label, PasswordField, SubmitButton } from './AuthShell'

// Ports auth/login.blade.php
export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors([])
    try {
      const user = await login(form)
      navigate(dashboardPathFor(user))
    } catch (err) {
      const data = err.response?.data
      setErrors(data?.errors ? Object.values(data.errors).flat() : [data?.message ?? 'Login failed.'])
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Hotel Management" subtitle="Sign in to your account">
      <div className="glass-strong hairline rounded-3xl p-6 sm:p-8">
        <ErrorList errors={errors} />

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <Label htmlFor="email">Email Address</Label>
            <input type="email" id="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="field" placeholder="you@example.com" required />
          </div>

          {/* Password */}
          <PasswordField id="password" label="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />

          {/* Remember Me */}
          <div className="flex items-center">
            <input type="checkbox" id="remember" checked={form.remember}
              onChange={e => setForm({ ...form, remember: e.target.checked })}
              className="h-4 w-4 rounded" style={{ accentColor: '#A0717F' }} />
            <label htmlFor="remember" className="ml-2.5 block text-sm text-[#CFCBCA]">
              Remember me
            </label>
          </div>

          {/* Login Button */}
          <SubmitButton submitting={submitting}>Sign In</SubmitButton>
        </form>

        {/* Register Link */}
        <p className="text-center text-[#CFCBCA] text-sm mt-7">
          Don't have an account?{' '}
          <Link to="/register" className="link-underline font-semibold text-[#EAD3CD] hover:text-white transition-colors">
            Register here
          </Link>
        </p>
      </div>

      <div className="text-[#CFCBCA] text-[10px] mt-6 text-center p-4 rounded-2xl border border-dashed border-[#EAD3CD]/15 bg-[#1A1515]/25">
        <p className="mb-2 font-bold uppercase tracking-widest text-[#b58290]">Quick Access (Test Mode)</p>
        <div className="space-y-1 opacity-80">
          <p>Owner: <span className="text-[#EAD3CD]">owner@test.com</span></p>
          <p>Receptionist: <span className="text-[#EAD3CD]">receptionist@test.com</span></p>
          <p>Cleaner: <span className="text-[#EAD3CD]">cleaner@test.com</span></p>
          <p>Inspector: <span className="text-[#EAD3CD]">inspector@test.com</span></p>
          <p>Guest: <span className="text-[#EAD3CD]">guest@test.com</span></p>
          <p className="mt-2 pt-2 border-t border-[#EAD3CD]/10">Password: <span className="text-[#EAD3CD]">password123</span></p>
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-[#CFCBCA]/60 text-xs mt-6">
        © 2026 Hotel Management System. All rights reserved.
      </p>
    </AuthShell>
  )
}
