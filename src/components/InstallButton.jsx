import { useState } from 'react'
import { useInstall } from '../lib/install'

export default function InstallButton() {
  const { canPrompt, iosSteps, install } = useInstall()
  const [help, setHelp] = useState(false)
  if (canPrompt) return <button onClick={install}>Install app</button>
  if (iosSteps) return <><button onClick={() => setHelp((h) => !h)}>Install app</button>{help && <span className="mu small">Tap Share in Safari, then Add to Home Screen.</span>}</>
  return null
}
