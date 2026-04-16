import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { FileText, PenTool, Zap, BarChart2, CheckCircle, Layers } from 'lucide-react'

const features = [
  {
    icon: FileText,
    title: 'AI Resume Rewriter',
    description: 'Tailors resume to match job keywords automatically, boosting your ATS score before every application.',
  },
  {
    icon: PenTool,
    title: 'Cover Letter Generator',
    description: 'One-click AI cover letter per job, personalized to match the company tone and requirements.',
  },
  {
    icon: Zap,
    title: 'LinkedIn Auto-Apply',
    description: 'Playwright automation applies while you sleep — across hundreds of roles per day without lifting a finger.',
  },
  {
    icon: BarChart2,
    title: 'Application Tracker',
    description: 'Full dashboard with status, response rate, timeline, and insights to optimize your strategy.',
  },
  {
    icon: CheckCircle,
    title: 'ATS Optimizer',
    description: 'Scores resume against job description before applying — ensures you always pass the first filter.',
  },
  {
    icon: Layers,
    title: 'Role Templates',
    description: 'Pre-built templates: SRE, DevOps, Platform, Cloud, Agentic AI, FinOps — tailored per discipline.',
  },
]

export default function Features() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="features" className="py-24 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-[#1D9E75] font-semibold text-sm uppercase tracking-widest mb-3"
          >
            Powered by AI
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl font-bold text-[#0F2137] mb-4"
          >
            Everything you need to land faster
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gray-500 text-lg max-w-xl mx-auto"
          >
            ApplyPilot handles every step of the application process so you can focus on preparing for interviews.
          </motion.p>
        </div>

        {/* Grid */}
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{
                  scale: 1.03,
                  boxShadow: '0 0 0 2px #1D9E75, 0 20px 40px rgba(29,158,117,0.12)',
                }}
                className="glass rounded-2xl p-6 cursor-default transition-all duration-200 hover:border-[#1D9E75]/40"
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(29,158,117,0.15)',
                }}
              >
                {/* Icon circle */}
                <div className="w-12 h-12 rounded-xl bg-[#1D9E75]/10 flex items-center justify-center mb-4 border border-[#1D9E75]/20">
                  <Icon size={22} className="text-[#1D9E75]" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2137] mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
