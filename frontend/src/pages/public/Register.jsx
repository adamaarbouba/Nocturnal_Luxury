import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, dashboardPathFor } from '../../context/AuthContext'
import Icon from '../../components/Icon'
import { AuthShell, ErrorList, Label, PasswordField, SubmitButton } from './AuthShell'

const roles = [
  ['guest', 'Guest', 'user'],
  ['owner', 'Owner', 'building'],
  ['receptionist', 'Front Desk', 'phone'],
  ['cleaner', 'Cleaner', 'sparkles'],
  ['inspector', 'Inspector', 'clipboard-check'],
]

// Ports auth/register.blade.php
export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    user_type: '', name: '', email: '', password: '', password_confirmation: '',
  })
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors([])
    try {
      const user = await register(form)
      navigate(dashboardPathFor(user))
    } catch (err) {
      const data = err.response?.data
      setErrors(data?.errors ? Object.values(data.errors).flat() : [data?.message ?? 'Registration failed.'])
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Hotel Management" subtitle="Create your account"
      aside={['Book suites or run a property from one place', 'Role-based dashboards for every team member', 'Secure, private and beautifully simple']}>
      <div className="glass-strong hairline rounded-3xl p-6 sm:p-8">
        <ErrorList errors={errors} bullets />

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* User Type Selection (Premium Grid) */}
          <div className="mb-6">
            <Label star>Select Your Purpose</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {roles.map(([value, label, icon]) => (
                <label key={value} className="relative cursor-pointer group">
                  <input type="radio" name="user_type" value={value} className="peer sr-only"
                    checked={form.user_type === value}
                    onChange={() => setForm({ ...form, user_type: value })} required />
                  <div className="px-2 py-4 rounded-xl border border-[#EAD3CD]/12 bg-[#1A1515]/30 text-center transition-all duration-300 group-hover:border-[#b58290]/50 group-hover:-translate-y-0.5 peer-checked:border-[#b58290] peer-checked:bg-[#A0717F]/20 peer-checked:shadow-[0_10px_30px_-12px_rgba(160,113,127,0.8)] peer-focus-visible:ring-2 peer-focus-visible:ring-[#b58290]">
                    <div className="flex justify-center mb-2 text-[#EAD3CD] opacity-50 group-hover:opacity-100 transition-opacity">
                      <Icon name={icon} size="sm" />
                    </div>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-[#CFCBCA]">{label}</span>
                  </div>
                  {form.user_type === value && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full btn-rose flex items-center justify-center animate-scale-in">
                      <Icon name="checkmark" size="xs" />
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <Label htmlFor="name" star>Full Name</Label>
            <input type="text" id="name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="field" placeholder="John Doe" required />
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email" star>Email Address</Label>
            <input type="email" id="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="field" placeholder="you@example.com" required />
          </div>

          {/* Password */}
          <PasswordField id="password" label="Password" optionalStar value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} hint="Minimum 8 characters" />

          {/* Confirm Password */}
          <PasswordField id="password_confirmation" label="Confirm Password" optionalStar value={form.password_confirmation}
            onChange={e => setForm({ ...form, password_confirmation: e.target.value })} />

          {/* Register Button */}
          <SubmitButton submitting={submitting} className="mt-2">Create Account</SubmitButton>
        </form>

        {/* Login Link */}
        <p className="text-center text-[#CFCBCA] text-sm mt-7">
          Already have an account?{' '}
          <Link to="/login" className="link-underline font-semibold text-[#EAD3CD] hover:text-white transition-colors">
            Sign in here
          </Link>
        </p>
      </div>

      {/* Footer */}
      <p className="text-center text-[#CFCBCA]/60 text-xs mt-6">
        © 2026 Hotel Management System. All rights reserved.
      </p>
    </AuthShell>
  )
}
