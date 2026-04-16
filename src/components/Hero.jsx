import { motion } from 'framer-motion'

const mockApplications = [
  { company: 'Stripe', role: 'Senior SRE', status: 'Interview', color: 'bg-green-100 text-green-700' },
  { company: 'Cloudflare', role: 'Platform Eng.', status: 'Viewed', color: 'bg-yellow-100 text-yellow-700' },
  { company: 'Datadog', role: 'DevOps Eng.', status: 'Applied', color: 'bg-gray-200 text-gray-600' },
]

const floatVariants = {
  animate: {
    y: [0, -12, 0],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
}

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' },
  }),
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-16 overflow-hidden"
    >
      {/* Background teal radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(29,158,117,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Content */}
          <div className="flex-1 flex flex-col items-start gap-6 text-left">
            {/* Badge */}
            <motion.div
              custom={0}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="flex items-center gap-2 border border-[#1D9E75] text-[#1D9E75] rounded-full px-4 py-1.5 text-sm font-medium bg-[#1D9E75]/5"
            >
              <span>🚀</span>
              <span>Now in beta — 500+ engineers already using it</span>
            </motion.div>

            {/* H1 */}
            <motion.div
              custom={1}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="relative"
            >
              {/* Teal glow behind text */}
              <div
                className="absolute -inset-4 rounded-3xl pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(29,158,117,0.12) 0%, transparent 70%)',
                  filter: 'blur(20px)',
                }}
              />
              <h1 className="relative text-5xl lg:text-6xl font-bold text-[#0F2137] leading-tight tracking-tight">
                Apply once.<br />
                <span className="text-[#1D9E75]">Land everywhere.</span>
              </h1>
            </motion.div>

            {/* Subtext */}
            <motion.p
              custom={2}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="text-lg text-gray-500 leading-relaxed max-w-lg"
            >
              ApplyPilot rewrites your resume for every job, auto-applies on LinkedIn, and tracks every response — all on autopilot.
            </motion.p>

            {/* Buttons */}
            <motion.div
              custom={3}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap items-center gap-4"
            >
              <a
                href="#waitlist"
                onClick={(e) => {
                  e.preventDefault()
                  document.querySelector('#waitlist')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="bg-[#1D9E75] text-white font-semibold rounded-full px-7 py-3 hover:bg-[#178a65] transition-colors duration-200 shadow-lg shadow-[#1D9E75]/20 text-base"
              >
                Start for free
              </a>
              <a
                href="#dashboard"
                onClick={(e) => {
                  e.preventDefault()
                  document.querySelector('#dashboard')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="border-2 border-[#1D9E75] text-[#1D9E75] font-semibold rounded-full px-7 py-3 hover:bg-[#1D9E75]/5 transition-colors duration-200 text-base"
              >
                Watch demo
              </a>
            </motion.div>

            {/* Small note */}
            <motion.p
              custom={4}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="text-sm text-gray-400"
            >
              No credit card needed. 20 free applications to start.
            </motion.p>
          </div>

          {/* Right: Dashboard Mockup */}
          <div className="flex-1 flex justify-center lg:justify-end w-full">
            <motion.div
              variants={floatVariants}
              animate="animate"
              className="w-full max-w-md"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
                className="bg-[#0F2137] rounded-2xl shadow-2xl p-6 border border-white/10"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider font-medium">Applications Today</p>
                    <p className="text-[#1D9E75] text-4xl font-bold mt-0.5">12</p>
                  </div>
                  <div className="bg-[#1D9E75]/20 rounded-xl p-3">
                    <div className="w-6 h-6 rounded-full bg-[#1D9E75] flex items-center justify-center">
                      <span className="text-white text-xs font-bold">AP</span>
                    </div>
                  </div>
                </div>

                {/* Mini stats row */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[
                    { label: 'Sent', value: '12' },
                    { label: 'Viewed', value: '5' },
                    { label: 'Interview', value: '2' },
                  ].map((s) => (
                    <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center">
                      <p className="text-[#1D9E75] font-bold text-lg">{s.value}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Table */}
                <div className="space-y-2">
                  <div className="grid grid-cols-3 text-gray-500 text-xs uppercase tracking-wider px-2 pb-1 border-b border-white/10">
                    <span>Company</span>
                    <span>Role</span>
                    <span>Status</span>
                  </div>
                  {mockApplications.map((app) => (
                    <div key={app.company} className="grid grid-cols-3 items-center bg-white/5 rounded-lg px-2 py-2.5">
                      <span className="text-white text-sm font-medium">{app.company}</span>
                      <span className="text-gray-300 text-xs">{app.role}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${app.color} w-fit`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom pulse */}
                <div className="mt-5 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1D9E75] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1D9E75]"></span>
                  </span>
                  <span className="text-gray-400 text-xs">Auto-applying in background...</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
