import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Upload, Wand2, Rocket } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload your resume',
    description: 'Drop your PDF, we parse and store it securely. Our AI extracts your skills, experience, and achievements.',
  },
  {
    number: '02',
    icon: Wand2,
    title: 'AI rewrites per job',
    description: 'Paste a job URL, AI tailors resume + writes cover letter matching exact keywords and requirements.',
  },
  {
    number: '03',
    icon: Rocket,
    title: 'Auto-apply + track',
    description: 'We apply on LinkedIn and track every application, response, and interview in your dashboard.',
  },
]

export default function HowItWorks() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold text-[#0F2137] mb-4"
          >
            How it works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gray-500 text-lg"
          >
            Three steps to autopilot your job search
          </motion.p>
        </div>

        {/* Steps */}
        <div ref={ref} className="relative">
          {/* Dashed connector line on desktop */}
          <div className="hidden lg:block absolute top-16 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] border-t-2 border-dashed border-[#1D9E75]/30 z-0" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 relative z-10">
            {steps.map((step, i) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 40 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  className="flex flex-col items-center text-center"
                >
                  {/* Number + Icon stack */}
                  <div className="relative mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-[#1D9E75]/10 flex items-center justify-center border border-[#1D9E75]/20">
                      <Icon size={28} className="text-[#1D9E75]" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-[#1D9E75] flex items-center justify-center shadow-md">
                      <span className="text-white text-xs font-bold">{i + 1}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#0F2137] mb-3">{step.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm max-w-xs">{step.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
