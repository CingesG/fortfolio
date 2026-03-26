import { useState } from 'react'
import { userData } from '../data/userData'

// USER EDIT: email + socials in src/data/userData.js
export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Wire to Formspree, Netlify Forms, or your API
  }

  return (
    <section data-section className="min-h-screen flex scroll-snap-align-start flex-col items-center justify-center px-4 py-20">
      <h2 className="font-display text-3xl md:text-4xl text-white mb-8 text-center">Contact</h2>
      <div className="glass rounded-3xl p-8 md:p-10 max-w-md w-full">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-cyan-500/50"
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-cyan-500/50"
          />
          <textarea
            name="message"
            placeholder="Message"
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-cyan-500/50 resize-none"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors font-display"
          >
            Send
          </button>
        </form>
        <div className="mt-6 flex justify-center gap-6">
          {userData.socials.map(({ label, url }) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-cyan-400 text-sm">
              {label}
            </a>
          ))}
        </div>
        <p className="text-white/50 text-xs mt-4 text-center">Or email: {userData.email}</p>
      </div>
    </section>
  )
}
