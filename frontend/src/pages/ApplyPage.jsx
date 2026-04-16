import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Rocket, Copy, Check, Loader2, AlertCircle, BarChart2, FileText, PenTool } from 'lucide-react'
import Sidebar from '../components/app/Sidebar'
import { applicationsApi, jobsApi } from '../api/api'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-[#1D9E75] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#1D9E75]/10"
    >
      {copied ? <Check size={14} className="text-[#1D9E75]" /> : <Copy size={14} />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

function ATSScoreRing({ score }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? '#1D9E75' : score >= 50 ? '#f59e0b' : '#ef4444'

  return (
    <div className="flex items-center justify-center">
      <svg width="140" height="140" className="-rotate-90">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-white" style={{ color }}>{score}</span>
        <span className="text-gray-400 text-xs">/ 100</span>
      </div>
    </div>
  )
}

const TABS = [
  { id: 'resume', label: 'Rewritten Resume', icon: FileText },
  { id: 'cover', label: 'Cover Letter', icon: PenTool },
  { id: 'ats', label: 'ATS Score', icon: BarChart2 },
]

export default function ApplyPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jobUrl, setJobUrl] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('resume')
  const [prefilling, setPrefilling] = useState(false)

  // Prefill form when arriving from the Dashboard jobs panel
  useEffect(() => {
    const jobId = searchParams.get('jobId')
    if (!jobId) return
    let cancelled = false
    setPrefilling(true)
    jobsApi
      .get(jobId)
      .then((job) => {
        if (cancelled) return
        setCompany(job.company || '')
        setRole(job.role || '')
        setJobUrl(job.job_url || '')
        setJobDescription(job.job_description || '')
      })
      .catch(() => {
        /* Silent fail — user can still fill manually */
      })
      .finally(() => {
        if (!cancelled) setPrefilling(false)
      })
    return () => {
      cancelled = true
    }
  }, [searchParams])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!company.trim() || !role.trim() || !jobDescription.trim()) {
      setError('Please fill in company, role, and job description')
      return
    }

    setError('')
    setLoading(true)
    setResult(null)

    try {
      const data = await applicationsApi.create({
        company: company.trim(),
        role: role.trim(),
        job_url: jobUrl.trim() || null,
        job_description: jobDescription.trim(),
      })
      setResult(data)
      setActiveTab('resume')
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to process application. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const getMissingKeywords = () => {
    if (!result?.ats_missing_keywords) return []
    try {
      return JSON.parse(result.ats_missing_keywords)
    } catch {
      return []
    }
  }

  return (
    <div className="flex min-h-screen bg-[#080f1a]">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="border-b border-white/10 px-8 py-5 bg-[#0a1525]">
          <div className="flex items-center gap-3">
            <Rocket size={20} className="text-[#1D9E75]" />
            <div>
              <h1 className="text-xl font-bold text-white">Apply with AI</h1>
              <p className="text-gray-400 text-sm">Paste a job description and get a tailored resume + cover letter in seconds</p>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 max-w-5xl">
          {/* Prefill hint */}
          {!result && prefilling && (
            <div className="mb-4 flex items-center gap-2 bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-xl px-4 py-2.5">
              <Loader2 size={14} className="text-[#1D9E75] animate-spin" />
              <p className="text-[#1D9E75] text-sm">Loading job details…</p>
            </div>
          )}

          {/* Application Form */}
          {!result && (
            <form onSubmit={handleSubmit} className="bg-[#0a1525] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Company */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-300">Company name *</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Stripe, Cloudflare, Datadog"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 transition-all"
                  />
                </div>

                {/* Role */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-300">Role / Title *</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Senior SRE, Platform Engineer"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 transition-all"
                  />
                </div>
              </div>

              {/* Job URL */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-300">Job URL <span className="text-gray-500">(optional)</span></label>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://jobs.stripe.com/..."
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 transition-all"
                />
              </div>

              {/* Job Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-300">
                  Job Description * <span className="text-gray-500 font-normal">(paste the full JD)</span>
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here. The more detail, the better the AI can tailor your resume and cover letter..."
                  rows={12}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 transition-all resize-none font-mono text-xs leading-relaxed"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                  <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#1D9E75] text-white font-semibold rounded-xl py-3.5 hover:bg-[#178a65] transition-colors duration-200 shadow-lg shadow-[#1D9E75]/20 disabled:opacity-60 disabled:cursor-not-allowed text-base"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    AI is processing your application...
                  </>
                ) : (
                  <>
                    <Rocket size={20} />
                    Apply with AI
                  </>
                )}
              </button>

              {loading && (
                <p className="text-center text-gray-400 text-sm">
                  This may take 1–2 minutes — AI is scoring your resume, weaving in missing keywords, writing a cover letter, and re-scoring the tailored resume.
                </p>
              )}
            </form>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-5">
              {/* Success banner */}
              <div className="bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1D9E75]/20 flex items-center justify-center">
                    <Check size={16} className="text-[#1D9E75]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Application saved: {result.company} — {result.role}</p>
                    <p className="text-gray-400 text-xs">Your tailored resume and cover letter are ready</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setResult(null)
                    setCompany('')
                    setRole('')
                    setJobUrl('')
                    setJobDescription('')
                    setError('')
                    setSearchParams({})
                  }}
                  className="text-[#1D9E75] text-sm font-medium hover:text-[#22c592] transition-colors"
                >
                  Apply to another
                </button>
              </div>

              {/* Tabs */}
              <div className="bg-[#0a1525] border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex border-b border-white/10">
                  {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id)}
                      className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors border-b-2 ${
                        activeTab === id
                          ? 'border-[#1D9E75] text-[#1D9E75] bg-[#1D9E75]/5'
                          : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="p-6">
                  {activeTab === 'resume' && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold">AI-Rewritten Resume</h3>
                        <CopyButton text={result.rewritten_resume || ''} />
                      </div>
                      <textarea
                        readOnly
                        value={result.rewritten_resume || 'No resume uploaded. Please upload your resume first.'}
                        rows={20}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 text-xs font-mono leading-relaxed outline-none resize-none dark-scrollbar"
                      />
                    </div>
                  )}

                  {activeTab === 'cover' && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold">Cover Letter</h3>
                        <CopyButton text={result.cover_letter || ''} />
                      </div>
                      <textarea
                        readOnly
                        value={result.cover_letter || 'No resume uploaded. Please upload your resume first.'}
                        rows={20}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 text-sm leading-relaxed outline-none resize-none dark-scrollbar"
                      />
                    </div>
                  )}

                  {activeTab === 'ats' && (
                    <div className="flex flex-col items-center gap-8">
                      {/* Score ring */}
                      <div className="relative">
                        <ATSScoreRing score={result.ats_score ?? 0} />
                      </div>

                      <div className="text-center">
                        <h3 className="text-white font-semibold text-lg">
                          {(result.ats_score ?? 0) >= 70
                            ? 'Strong ATS Match'
                            : (result.ats_score ?? 0) >= 50
                            ? 'Moderate Match'
                            : 'Needs Improvement'}
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">
                          {(result.ats_score ?? 0) >= 70
                            ? 'Your resume is well-optimized for this role'
                            : 'Consider adding more keywords from the job description'}
                        </p>
                      </div>

                      {/* Missing keywords */}
                      {getMissingKeywords().length > 0 ? (
                        <div className="w-full bg-white/5 border border-white/10 rounded-xl p-5">
                          <p className="text-gray-300 font-semibold text-sm mb-1">Still Missing</p>
                          <p className="text-gray-500 text-xs mb-3">
                            Keywords the AI could not truthfully add to your rewritten resume — consider editing manually if they reflect real experience.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {getMissingKeywords().map((kw) => (
                              <span
                                key={kw}
                                className="bg-red-900/30 border border-red-700/40 text-red-400 text-xs font-medium px-2.5 py-1 rounded-lg"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (result.ats_score ?? 0) > 0 ? (
                        <div className="w-full bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-xl p-5 flex items-start gap-3">
                          <Check size={18} className="text-[#1D9E75] flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#1D9E75] font-semibold text-sm">All keywords covered</p>
                            <p className="text-gray-400 text-xs mt-1">
                              Your rewritten resume incorporates every keyword the ATS is looking for in this job description.
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {!result.ats_score && (
                        <p className="text-gray-500 text-sm text-center">
                          ATS scoring is unavailable — check that the backend AI provider (OpenRouter) is configured in backend/.env.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
