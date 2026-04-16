import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Waitlist() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <section id="waitlist" className="relative py-24 bg-[#0F2137] overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(29,158,117,0.12) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute -top-20 -left-20 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: 'rgba(29,158,117,0.08)', filter: 'blur(60px)' }}
      />
      <div
        className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'rgba(29,158,117,0.08)', filter: 'blur(60px)' }}
      />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-[#1D9E75] font-semibold text-sm uppercase tracking-widest mb-4"
        >
          Get started today
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
        >
          Stop applying manually.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-gray-300 text-lg mb-10"
        >
          Join 500+ engineers already on autopilot.
        </motion.p>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="inline-flex items-center gap-3 bg-[#1D9E75]/20 border border-[#1D9E75]/40 rounded-full px-8 py-4">
              <span className="text-2xl">🎉</span>
              <span className="text-[#1D9E75] font-semibold text-lg">You&apos;re in! We&apos;ll reach out soon.</span>
            </div>
            <Link
              to="/register"
              className="mt-4 bg-[#1D9E75] text-white font-semibold rounded-full px-7 py-3 hover:bg-[#178a65] transition-colors duration-200 shadow-lg"
            >
              Create your account now
            </Link>
          </motion.div>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              placeholder="Enter your email address"
              className="flex-1 bg-white text-[#0F2137] rounded-full px-6 py-3.5 text-base outline-none border-2 border-transparent focus:border-[#1D9E75] placeholder-gray-400 transition-colors"
              required
            />
            <button
              type="submit"
              className="bg-[#1D9E75] text-white font-semibold rounded-full px-7 py-3.5 hover:bg-[#178a65] transition-colors duration-200 shadow-lg shadow-[#1D9E75]/25 whitespace-nowrap"
            >
              Join waitlist
            </button>
          </motion.form>
        )}

        {error && (
          <p className="text-red-400 text-sm mt-3">{error}</p>
        )}

        {!submitted && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-gray-500 text-sm mt-4"
          >
            No spam. No credit card. Just early access.
          </motion.p>
        )}
      </div>
    </section>
  )
}
