import { useState } from 'react'
import { Confirm } from './Sheet.jsx'
import InstallButton from './InstallButton.jsx'
import { useToast } from './Toast.jsx'
import { supabase } from '../lib/supabase'
import { deleteMyAccount, saveProfileName } from '../lib/data'
import { initials } from '../lib/format'

export default function Profile({ user, name, setName, theme, toggleTheme }) {
  const toast = useToast()
  const [n, setN] = useState(name)
  const [busy, setBusy] = useState(false)
  const [del, setDel] = useState(false)
  async function save() {
    if (!n.trim()) return toast('Enter your name', true)
    setBusy(true)
    try { await saveProfileName(user.id, n.trim()); setName(n.trim()); toast('Saved') } catch (e) { toast(e.message, true) } finally { setBusy(false) }
  }
  return (
    <div className="page narrow">
      <h1>Me</h1>
      <div className="card"><div className="row"><span className="avatar">{initials(name || user.email)}</span><div><b>{name || 'Your name'}</b><div className="mu">{user.email}</div></div></div></div>
      <div className="card"><label>Your name<input value={n} onChange={(e) => setN(e.target.value)} maxLength={80} /></label><button className="grad" disabled={busy} onClick={save}>Save name</button></div>
      <div className="card row between"><span>Appearance</span><button onClick={toggleTheme}>{theme === 'dark' ? 'Switch to light' : 'Switch to dark'}</button></div>
      <div className="card row between"><span>Add Jashn to your home screen</span><InstallButton /></div>
      <button className="big" onClick={() => supabase.auth.signOut()}>Log out</button>
      <div className="card"><h2>Legal and account</h2>
        <div className="row"><a href="/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a> · <a href="/terms.html" target="_blank" rel="noopener noreferrer">Terms of Use</a></div>
        <p className="mu small">Deleting your account permanently removes your listings, events, guest lists and replies.</p>
        <button className="bad-o big" onClick={() => setDel(true)}>Delete my account</button></div>
      {del && <Confirm title="Delete your account?" message="This cannot be undone. Your events, guest lists, vendor listings and messages are removed." okLabel="Delete everything" danger onClose={() => setDel(false)}
        onOk={async () => { try { await deleteMyAccount(); await supabase.auth.signOut() } catch (e) { toast(e.message, true) } }} />}
    </div>
  )
}
