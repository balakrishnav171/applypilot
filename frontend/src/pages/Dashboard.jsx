import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Rocket,
  Upload,
  TrendingUp,
  Users,
  MessageSquare,
  BarChart2,
  ArrowRight,
  ExternalLink,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
} from 'lucide-react'
import Sidebar from '../components/app/Sidebar'
import { statsApi, applicationsApi, resumeApi, jobsApi } from '../api/api'
import { useAuth } from '../context/AuthContext'

const statusBadge = (status) => {
  const map = {
    applied: 'bg-gray-700/40 text-gray-300 border border-gray-600/40',
    viewed: 'bg-yellow-900/40 text-yellow-400 border border-yellow-700/40',
    responded: 'bg-blue-900/40 text-blue-400 border border-blue-700/40',
    interview: 'bg-green-900/40 text-green-400 border border-green-700/40',
    rejected: 'bg-red-900/40 text-red-400 border border-red-700/40',
  }
  return map[status] || map.applied
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState([])
  const [jobs, setJobs] = useState([])
  const [hasResume, setHasResume] = useState(true)
  const [loading, setLoading] = useState(true)
  const [jobsLoading, setJobsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, appsData] = await Promise.all([
          statsApi.get(),
          applicationsApi.list(),
        ])
        setStats(statsData)
        setApplications(appsData.applications?.slice(0, 5) || [])
      } catch (err) {
        console.error('Failed to load dashboard data:', err)
      }

      try {
        await resumeApi.get()
        setHasResume(true)
      } catch {
        setHasResume(false)
      }

      setLoading(false)
    }
    loadData()
  }, [])

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const data = await jobsApi.list()
        setJobs(data.jobs || [])
      } catch (err) {
        console.error('Failed to load jobs:', err)
      } finally {
        setJobsLoading(false)
      }
    }
    loadJobs()
  }, [])

  const applyToJob = (job) => {
    navigate(`/apply?jobId=${encodeURIComponent(job.id)}`)
  }

  const statCards = [
    {
      label: 'Total Applied',
      value: stats?.total_applied ?? 0,
      icon: Rocket,
      color: 'text-[#1D9E75]',
      bg: 'bg-[#1D9E75]/10',
    },
    {
      label: 'Responses',
      value: stats?.responses ?? 0,
      icon: MessageSquare,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      label: 'Interviews',
      value: stats?.interviews ?? 0,
      icon: Users,
      color: 'text-green-400',
      bg: 'bg-green-400/10',
    },
    {
      label: 'Response Rate',
      value: `${stats?.response_rate ?? 0}%`,
      icon: TrendingUp,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
    },
  ]

  return (
    <div className="flex min-h-screen bg-[#080f1a]">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="border-b border-white/10 px-8 py-5 bg-[#0a1525]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">
                Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}!
              </h1>
              <p className="text-gray-400 text-sm mt-0.5">Here&apos;s your job search overview</p>
            </div>
            <Link
              to="/apply"
              className="flex items-center gap-2 bg-[#1D9E75] text-white font-semibold text-sm rounded-xl px-4 py-2.5 hover:bg-[#178a65] transition-colors duration-200 shadow-lg shadow-[#1D9E75]/20"
            >
              <Rocket size={16} />
              Apply to new job
            </Link>
          </div>
        </div>

        {/* Two-column layout: main content + right jobs panel */}
        <div className="px-8 py-6 grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
          {/* ── Main column ──────────────────────────────────────────── */}
          <div className="space-y-6 min-w-0">
            {/* Resume banner */}
            {!loading && !hasResume && (
              <div className="bg-amber-900/20 border border-amber-700/40 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Upload size={20} className="text-amber-400 flex-shrink-0" />
                  <div>
                    <p className="text-amber-300 font-semibold text-sm">No resume uploaded yet</p>
                    <p className="text-amber-400/70 text-xs">Upload your resume to get AI-tailored applications</p>
                  </div>
                </div>
                <Link
                  to="/resume"
                  className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-sm font-medium rounded-lg px-3 py-1.5 hover:bg-amber-500/30 transition-colors"
                >
                  Upload now <ArrowRight size={14} />
                </Link>
              </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map(({ label, value, icon: Icon, color, bg }) => (
                <div
                  key={label}
                  className="bg-[#0a1525] border border-white/10 rounded-2xl p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">{label}</p>
                      <p className={`text-3xl font-bold ${color}`}>
                        {loading ? (
                          <span className="inline-block w-12 h-8 bg-white/5 rounded animate-pulse" />
                        ) : (
                          value
                        )}
                      </p>
                    </div>
                    <div className={`${bg} p-2.5 rounded-xl`}>
                      <Icon size={20} className={color} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Applications */}
            <div className="bg-[#0a1525] border border-white/10 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <BarChart2 size={18} className="text-[#1D9E75]" />
                  <h2 className="text-white font-semibold">Recent Applications</h2>
                </div>
                <Link
                  to="/applications"
                  className="text-[#1D9E75] text-sm font-medium hover:text-[#22c592] transition-colors flex items-center gap-1"
                >
                  View all <ArrowRight size={14} />
                </Link>
              </div>

              {loading ? (
                <div className="p-6 space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Rocket size={32} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 font-medium">No applications yet</p>
                  <p className="text-gray-500 text-sm mt-1">Start by applying to your first job</p>
                  <Link
                    to="/apply"
                    className="inline-flex items-center gap-2 mt-4 bg-[#1D9E75] text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:bg-[#178a65] transition-colors"
                  >
                    <Rocket size={16} />
                    Apply Now
                  </Link>
                </div>
              ) : (
                <>
                  {/* Table header */}
                  <div className="grid grid-cols-5 text-gray-500 text-xs uppercase tracking-wider px-6 py-3 border-b border-white/5 bg-white/[0.02]">
                    <span className="col-span-2">Company / Role</span>
                    <span>Date</span>
                    <span>Status</span>
                    <span></span>
                  </div>

                  <div className="divide-y divide-white/5">
                    {applications.map((app) => (
                      <div key={app.id} className="grid grid-cols-5 items-center px-6 py-4 hover:bg-white/[0.02] transition-colors">
                        <div className="col-span-2">
                          <p className="text-white font-semibold text-sm">{app.company}</p>
                          <p className="text-gray-400 text-xs mt-0.5">{app.role}</p>
                        </div>
                        <span className="text-gray-400 text-sm">{formatDate(app.applied_at)}</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full w-fit capitalize ${statusBadge(app.status)}`}>
                          {app.status}
                        </span>
                        <div className="flex justify-end">
                          {app.job_url && (
                            <a
                              href={app.job_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-500 hover:text-[#1D9E75] transition-colors"
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                to="/apply"
                className="bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-2xl p-5 hover:bg-[#1D9E75]/20 transition-colors group"
              >
                <Rocket size={24} className="text-[#1D9E75] mb-3" />
                <p className="text-white font-semibold">Apply with AI</p>
                <p className="text-gray-400 text-sm mt-1">Paste a job description, get a tailored resume + cover letter</p>
                <div className="flex items-center gap-1 text-[#1D9E75] text-sm font-medium mt-3 group-hover:gap-2 transition-all">
                  Get started <ArrowRight size={14} />
                </div>
              </Link>

              <Link
                to="/applications"
                className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/[0.08] transition-colors group"
              >
                <BarChart2 size={24} className="text-blue-400 mb-3" />
                <p className="text-white font-semibold">Track Applications</p>
                <p className="text-gray-400 text-sm mt-1">View all your applications, update statuses, filter by stage</p>
                <div className="flex items-center gap-1 text-blue-400 text-sm font-medium mt-3 group-hover:gap-2 transition-all">
                  View all <ArrowRight size={14} />
                </div>
              </Link>

              <Link
                to="/resume"
                className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/[0.08] transition-colors group"
              >
                <Upload size={24} className="text-purple-400 mb-3" />
                <p className="text-white font-semibold">Manage Resume</p>
                <p className="text-gray-400 text-sm mt-1">Upload or update your base resume for AI rewriting</p>
                <div className="flex items-center gap-1 text-purple-400 text-sm font-medium mt-3 group-hover:gap-2 transition-all">
                  Manage <ArrowRight size={14} />
                </div>
              </Link>
            </div>
          </div>

          {/* ── Right column: Jobs for you ───────────────────────────── */}
          <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
            <div className="bg-[#0a1525] border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase size={18} className="text-[#1D9E75]" />
                  <h2 className="text-white font-semibold">Jobs for you</h2>
                </div>
                <span className="text-gray-500 text-xs">{jobs.length} open</span>
              </div>

              <div className="max-h-[75vh] overflow-y-auto dark-scrollbar divide-y divide-white/5">
                {jobsLoading ? (
                  <div className="p-5 space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-28 bg-white/5 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="px-5 py-10 text-center">
                    <Briefcase size={28} className="text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm font-medium">No jobs available</p>
                    <p className="text-gray-500 text-xs mt-1">Check back soon for new listings</p>
                  </div>
                ) : (
                  jobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-5 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="min-w-0">
                          <p className="text-white font-semibold text-sm truncate">
                            {job.company}
                          </p>
                          <p className="text-gray-300 text-sm mt-0.5 leading-snug">
                            {job.role}
                          </p>
                        </div>
                        {job.job_url && (
                          <a
                            href={job.job_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 text-gray-500 hover:text-[#1D9E75] transition-colors"
                            title="View original listing"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-500 text-xs mb-3">
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={11} />
                            {job.location}
                          </span>
                        )}
                        {job.salary && (
                          <span className="flex items-center gap-1">
                            <DollarSign size={11} />
                            {job.salary}
                          </span>
                        )}
                        {typeof job.posted_days_ago === 'number' && (
                          <span className="flex items-center gap-1">
                            <Clock size={11} />
                            {job.posted_days_ago === 0
                              ? 'Today'
                              : `${job.posted_days_ago}d ago`}
                          </span>
                        )}
                      </div>

                      {job.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {job.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="bg-white/5 border border-white/10 text-gray-300 text-[11px] font-medium px-2 py-0.5 rounded-md"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => applyToJob(job)}
                        className="w-full flex items-center justify-center gap-1.5 bg-[#1D9E75]/10 border border-[#1D9E75]/30 text-[#1D9E75] text-xs font-semibold rounded-lg py-2 hover:bg-[#1D9E75]/20 transition-colors"
                      >
                        <Rocket size={12} />
                        Apply with AI
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
