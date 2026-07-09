"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { signUpWithProfile } from "@/app/login/actions"
import { Label } from "@/components/ui/label"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [countryCode, setCountryCode] = useState("")
  const [loadingSignIn, setLoadingSignIn] = useState(false)
  const [loadingSignUp, setLoadingSignUp] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function validatePassword(pwd: string) {
    if (pwd.length < 6) return "Password must be at least 6 characters"
    return null
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    setLoadingSignIn(true)
    setError(null)
    const { error: signInError } = await createClient().auth.signInWithPassword({ email, password })
    if (signInError) { setError(signInError.message); setLoadingSignIn(false); return }
    window.location.href = "/"
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setLoadingSignUp(true)
    setError(null)
    const pwdError = validatePassword(password)
    if (pwdError) { setError(pwdError); setLoadingSignUp(false); return }
    const fullPhone = countryCode ? `${countryCode} ${phone}` : phone || undefined
    const result = await signUpWithProfile(email, password, fullPhone)
    if (result.error) { setError(result.error); setLoadingSignUp(false); return }
    const { error: signInError } = await createClient().auth.signInWithPassword({ email, password })
    if (signInError) { setError(`Account created but sign in failed: ${signInError.message}`); setLoadingSignUp(false); return }
    window.location.href = "/"
  }

  return (
    <div className="hb-card-static p-6 space-y-5">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-[#f5f5f5]">Welcome</h2>
        <p className="text-sm text-[#666] mt-1">Sign in or create an account</p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSignIn} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[#b4b4b4]">Email</Label>
          <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="hb-input w-full" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-[#b4b4b4]">Phone (for contact)</Label>
          <div className="flex gap-2">
            <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="hb-input w-[105px]" style={{ background: "rgba(20,20,20,0.7)", appearance: "auto" }}>
              <option value="">Select</option>
              <option value="+91">IN +91</option>
              <option value="+1">US +1</option>
              <option value="+44">UK +44</option>
              <option value="+61">AU +61</option>
              <option value="+86">CN +86</option>
              <option value="+81">JP +81</option>
              <option value="+82">KR +82</option>
              <option value="+65">SG +65</option>
              <option value="+60">MY +60</option>
              <option value="+62">ID +62</option>
              <option value="+63">PH +63</option>
              <option value="+66">TH +66</option>
              <option value="+84">VN +84</option>
              <option value="+880">BD +880</option>
              <option value="+94">LK +94</option>
              <option value="+92">PK +92</option>
              <option value="+977">NP +977</option>
              <option value="+971">AE +971</option>
              <option value="+966">SA +966</option>
              <option value="+49">DE +49</option>
              <option value="+33">FR +33</option>
              <option value="+39">IT +39</option>
              <option value="+34">ES +34</option>
              <option value="+55">BR +55</option>
              <option value="+52">MX +52</option>
              <option value="+31">NL +31</option>
              <option value="+46">SE +46</option>
              <option value="+41">CH +41</option>
            </select>
            <input id="phone" type="tel" placeholder="555 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} className="hb-input flex-1" />
          </div>
          <p className="text-xs text-[#666]">Optional — we may reach out for feedback</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-[#b4b4b4]">Password</Label>
          <input id="password" type="password" placeholder="••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="hb-input w-full" />
          <p className="text-xs text-[#666]">Min 6 characters</p>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={loadingSignIn || loadingSignUp} className="hb-btn hb-btn-primary flex-1">
            Sign in
          </button>
          <button type="button" onClick={handleSignUp} disabled={loadingSignIn || loadingSignUp} className="hb-btn hb-btn-secondary">
            Sign up
          </button>
        </div>
      </form>
    </div>
  )
}