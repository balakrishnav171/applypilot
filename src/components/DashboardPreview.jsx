import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const statCards = [
  { label: 'Total Applied', value: '142' },
  { label: 'Responses', value: '18' },
  { label: 'Interviews', value: '4' },
  { label: 'Response Rate', value: '12.6%' },
]

const tableRows = [
  { company: 'Stripe', role: 'Senior SRE', date: 'Apr 12', status: 'Interview', badgeClass: 'bg-green-900/40 text-green-400 border border-green-700/40' },
  { company: 'Cloudflare', role: 'Platform Engineer', date: 'Apr 11', status: 'Responded', badgeClass: 'bg-blue-900/40 text-blue-400 border border-blue-700/40' },
  { company: 'Datadog', role: 'DevOps Engineer', date: 'Apr 10', status: 'Viewed', badgeClass: 'bg-yellow-900/40 text-yellow-400 border border-yellow-700/40' },
  { company: 'HashiCorp', role: 'Cloud Engineer', date: 'Apr 09', status: 'Applied', badgeClass: 'bg-gray-700/40 text-gray-400 border border-gray-600/40' },
  { company: 'Anthropic', role: 'Agentic AI Engineer', date: 'Apr 08', status: 'Applied', badgeClass: 'bg-gray-700/40 text-gray-400 border border-gray-600/40' },
  { company: 'Vercel', role: 'SRE', date: 'Apr 07', status: 'Applied', badgeClass: 'bg-gray-700/40 text-gray-400 border border-gray-600/40' },
]

export default function DashboardPreview() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="dashboard" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-[#1D9E75] font-semibold text-sm uppercase tracking-widest mb-3"
          >
            Live Dashboard
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl font-bold text-[#0F2137] mb-4"
          >
            Your command center
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gray-500 text-lg max-w-lg mx-auto"
          >
            Every application, response, and interview tracked in one place.
          </motion.p>
        </div>

        {/* Dashboard Card */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="bg-[#0F2137] rounded-3xl shadow-2xl overflow-hidden border border-white/10"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#1D9E75] flex items-center justify-center">
                <span className="text-white text-xs font-bold">AP</span>
              </div>
              <span className="text-white font-bold text-sm">ApplyPilot</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gray-400 text-xs">bala@applypilot.ai</span>
              <div className="w-8 h-8 rounded-full bg-[#1D9E75]/30 border border-[#1D9E75]/40 flex items-center justify-center">
                <span className="text-[#1D9E75] text-xs font-bold">BV</span>
              </div>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6">
            {statCards.map((s) => (
              <div key={s.label} className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{s.label}</p>
                <p className="text-[#1D9E75] text-3xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="px-6 pb-6">
            <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-4 text-gray-400 text-xs uppercase tracking-wider px-4 py-3 border-b border-white/10 bg-white/5">
                <span>Company</span>
                <span>Role</span>
                <span className="hidden sm:block">Date</span>
                <span>Status</span>
              </div>
              {/* Table Rows */}
              <div className="divide-y divide-white/5">
                {tableRows.map((row, i) => (
                  <motion.div
                    key={row.company + row.role}
                    initial={{ opacity: 0, x: -10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
                    className="grid grid-cols-4 items-center px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <span className="text-white text-sm font-semibold">{row.company}</span>
                    <span className="text-gray-300 text-sm truncate pr-2">{row.role}</span>
                    <span className="hidden sm:block text-gray-400 text-sm">{row.date}</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${row.badgeClass}`}>
                      {row.status}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
