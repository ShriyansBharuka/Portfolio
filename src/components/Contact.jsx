import { useState } from 'react'
import { contact } from '../data/route'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  return (
    <section id="contact" className="mb-16 mt-5 scroll-mt-24 rounded-2xl bg-line p-6 text-white sm:p-10">
      <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
        Want to get on at the next stop?
      </h2>
      <p className="mt-3 max-w-xl text-lg text-white/90">{contact.openTo}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={copy}
          className="min-h-[48px] rounded-full bg-white px-5 font-bold text-line hover:bg-paper"
          aria-live="polite"
        >
          {copied ? 'Email copied' : 'Copy my email'}
        </button>
        <a href={`mailto:${contact.email}`} className="flex min-h-[48px] items-center rounded-full border-2 border-white px-5 font-bold">
          Write to me
        </a>
        <a href={contact.linkedin} className="flex min-h-[48px] items-center rounded-full border-2 border-white px-5 font-bold">
          LinkedIn
        </a>
        <a href={contact.github} className="flex min-h-[48px] items-center rounded-full border-2 border-white px-5 font-bold">
          GitHub
        </a>
      </div>
    </section>
  )
}
