import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Star } from 'lucide-react'

const testimonials = [
  {
    quote: 'Applied to 80 jobs in 2 days. Got 6 callbacks. This is insane.',
    name: 'Priya M.',
    role: 'SRE at Fintech Startup',
    initials: 'PM',
    direction: -60,
  },
  {
    quote: "The AI resume rewriter actually knows Terraform and Kubernetes keywords. It's scary good.",
    name: 'James K.',
    role: 'DevOps Engineer',
    initials: 'JK',
    direction: 0,
  },
  {
    quote: 'Landed my $180K remote job through ApplyPilot. Worth every penny.',
    name: 'Ravi S.',
    role: 'Platform Engineer',
    initials: 'RS',
    direction: 60,
  },
]

export default function Testimonials() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="testimonials" className="py-24 bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-[#1D9E75] font-semibold text-sm uppercase tracking-widest mb-3"
          >
            Real results
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl font-bold text-[#0F2137]"
          >
            Engineers love it
          </motion.h2>
        </div>

        {/* Cards */}
        <div ref={ref} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, x: t.direction, y: 20 }}
              animate={inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: t.direction, y: 20 }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}
              className="bg-white rounded-2xl shadow-lg p-7 flex flex-col gap-4 border border-gray-100 hover:shadow-xl transition-shadow duration-300"
            >
              {/* Stars */}
              <div className="flex gap-1">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-gray-600 leading-relaxed text-base flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                <div className="w-10 h-10 rounded-full bg-[#1D9E75] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-white text-sm font-bold">{t.initials}</span>
                </div>
                <div>
                  <p className="text-[#0F2137] font-bold text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
