import { useState } from 'react'
import { supabase } from '../lib/supabase'

function PasswordBox({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} />
      <button type="button" className="pw-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
    </div>
  )
}

// mode: "login" | "signup" | "forgot" | "recovery"
export default function Login({ recovery = false, onRecovered }) {
  const [mode, setMode] = useState(recovery ? 'recovery' : 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [intent, setIntent] = useState('plan')
  const [msg, setMsg] = useState({ text: '', bad: false })
  const [busy, setBusy] = useState(false)
  const say = (text, bad = false) => setMsg({ text, bad })

  async function submit(e) {
    e.preventDefault()
    setBusy(true); say('')
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
        if (error) say('Wrong email or password.', true)
      } else if (mode === 'signup') {
        if (!name.trim()) return say('Please enter your name.', true)
        if (pw.length < 8) return say('Use a password with at least 8 characters.', true)
        try { localStorage.setItem('jashn-intent', intent) } catch { /* storage may be blocked */ }
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: pw, options: { data: { name: name.trim() } } })
        if (error) say(error.message, true)
        else if (!data.session) say('Almost there. Check your email and tap the link to confirm your account.')
      } else if (mode === 'forgot') {
        if (!email.trim()) return say('Enter your email first.', true)
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
        say(error ? error.message : 'If that email has an account, a reset link is on its way.', !!error)
      } else {
        if (pw.length < 8) return say('Use a password with at least 8 characters.', true)
        const { error } = await supabase.auth.updateUser({ password: pw })
        if (error) say(error.message, true); else onRecovered()
      }
    } finally { setBusy(false) }
  }

  const titles = { login: 'Welcome back', signup: 'Create your account', forgot: 'Reset password', recovery: 'Choose a new password' }
  return (
    <div className="auth">
      <form className="card auth-card" onSubmit={submit}>
        <div className="brand"><span className="logo">✦</span><b>Jashn</b></div>
        <h1>{titles[mode]}</h1>
        <p className="mu">{mode === 'login' ? 'Find vendors, design invitations and track RSVPs.' : mode === 'signup' ? 'Plan an event or list your business. It is free.' : mode === 'forgot' ? 'We will email you a link to set a new password.' : 'Use at least 8 characters.'}</p>
        {mode === 'signup' && <label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>}
        {mode !== 'recovery' && <label>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
        {mode !== 'forgot' && <label>{mode === 'recovery' ? 'New password' : 'Password'}<PasswordBox id="pw" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>}
        {mode === 'signup' && (
          <div className="seg2" role="radiogroup" aria-label="I want to">
            <button type="button" role="radio" aria-checked={intent === 'plan'} className={intent === 'plan' ? 'on' : ''} onClick={() => setIntent('plan')}>Plan an event</button>
            <button type="button" role="radio" aria-checked={intent === 'vendor'} className={intent === 'vendor' ? 'on' : ''} onClick={() => setIntent('vendor')}>List my business</button>
          </div>
        )}
        <button className="grad big" disabled={busy}>{mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Save password'}</button>
        {msg.text && <div className={msg.bad ? 'err' : 'ok'}>{msg.text}</div>}
        {mode === 'login' && <><button type="button" className="link" onClick={() => { setMode('signup'); say('') }}>New here? Create an account</button><button type="button" className="link" onClick={() => { setMode('forgot'); say('') }}>Forgot password?</button></>}
        {mode !== 'login' && mode !== 'recovery' && <button type="button" className="link" onClick={() => { setMode('login'); say('') }}>Back to log in</button>}
      </form>
    </div>
  )
}
