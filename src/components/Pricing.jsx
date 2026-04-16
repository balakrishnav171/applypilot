import { useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'

const plans = [
  {
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    description: 'Get started with the basics',
    features: [
      '20 applications/month',
      'AI Resume rewriting',
      'Basic dashboard',
      'ATS score check',
    ],
    cta: 'Get started',
    ctaStyle: 'border-2 border-[#1D9E75] text-[#1D9E75] hover:bg-[#1D9E75]/5',
    highlight: false,
  },
  {
    name: 'Pro',
    monthlyPrice: 10,
    annualPrice: 8,
    description: 'Unlimited power for serious job seekers',
    features: [
      'Unlimited applications',
      'AI cover letters',
      'LinkedIn auto-apply',
      'Full application tracker',
      'Priority ATS optimizer',
      'Email support',
    ],
    cta: 'Start Pro',
    ctaStyle: 'bg-[#1D9E75] text-white hover:bg-[#178a65] shadow-lg shadow-[#1D9E75]/25',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Teams',
    monthlyPrice: 30,
    annualPrice: 24,
    description: 'For teams and recruiting agencies',
    features: [
      'Up to 5 users',
      'Custom templates',
      'Analytics & reports',
      'Priority support',
      'Dedicated account manager',
      'Custom integrations',
    ],
    cta: 'Contact us',
    ctaStyle: 'border-2 border-[#1D9E75] text-[#1D9E75] hover:bg-[#1D9E75]/5',
    highlight: false,
  },
]

const faqs = [
  {
    q: 'Does it work for non-LinkedIn applications?',
    a: 'Currently, auto-apply focuses on LinkedIn Easy Apply. We are actively building support for Greenhouse, Lever, and Workday. Resume rewriting and cover letter generation work for any platform.',
  },
  {
    q: 'Is my resume data safe?',
    a: 'Yes. Your resume and personal data are encrypted at rest and in transit. We never share your data with third parties, and you can delete your account and all associated data at any time.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Absolutely. No long-term contracts. Cancel anytime from your account settings and you will not be charged again. You keep access until the end of your billing period.',
  },
]

function FAQItem({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4 text-left text-[#0F2137] font-semibold hover:bg-gray-50 transition-colors"
      >
        <span>{item.q}</span>
        {open ? <ChevronUp size={18} className="text-[#1D9E75] flex-shrink-0" /> : <ChevronDown size={18} className="text-gray-400 flex-shrink-0" />}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="px-6 pb-4 text-gray-500 text-sm leading-relaxed"
        >
          {item.a}
        </motion.div>
      )}
    </div>
  )
}

export default function Pricing() {
  const [annual, setAnnual] = useState(false)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-[#1D9E75] font-semibold text-sm uppercase tracking-widest mb-3"
          >
            Pricing
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl font-bold text-[#0F2137] mb-4"
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gray-500 text-lg mb-8"
          >
            Start free. Scale when you are ready.
          </motion.p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3">
            <span className={`text-sm font-medium ${!annual ? 'text-[#0F2137]' : 'text-gray-400'}`}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${annual ? 'bg-[#1D9E75]' : 'bg-gray-200'}`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300 ${annual ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
            <span className={`text-sm font-medium ${annual ? 'text-[#0F2137]' : 'text-gray-400'}`}>
              Annual
              <span className="ml-2 bg-[#1D9E75]/10 text-[#1D9E75] text-xs font-semibold px-2 py-0.5 rounded-full">-20%</span>
            </span>
          </div>
        </div>

        {/* Cards */}
        <div ref={ref} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-2xl p-7 flex flex-col gap-5 transition-all duration-200 ${
                plan.highlight
                  ? 'border-2 border-[#1D9E75] scale-105 shadow-2xl shadow-[#1D9E75]/15 bg-white'
                  : 'border border-gray-200 bg-white hover:border-[#1D9E75]/40 hover:shadow-lg'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-[#1D9E75] text-white text-xs font-bold px-4 py-1 rounded-full shadow">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                <p className="text-[#0F2137] font-bold text-lg">{plan.name}</p>
                <p className="text-gray-400 text-sm mt-1">{plan.description}</p>
              </div>

              <div className="flex items-end gap-1">
                <span className="text-5xl font-bold text-[#0F2137]">
                  ${annual ? plan.annualPrice : plan.monthlyPrice}
                </span>
                <span className="text-gray-400 text-sm mb-1.5">/mo</span>
                {annual && plan.monthlyPrice > 0 && (
                  <span className="ml-2 text-gray-400 text-sm mb-1.5 line-through">${plan.monthlyPrice}</span>
                )}
              </div>

              <ul className="space-y-3 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-gray-600 text-sm">
                    <Check size={16} className="text-[#1D9E75] flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href="#waitlist"
                onClick={(e) => {
                  e.preventDefault()
                  document.querySelector('#waitlist')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className={`block text-center font-semibold rounded-full py-3 transition-colors duration-200 ${plan.ctaStyle}`}
              >
                {plan.cta}
              </a>
            </motion.div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-[#0F2137] text-center mb-8">Frequently asked questions</h3>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} item={faq} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
