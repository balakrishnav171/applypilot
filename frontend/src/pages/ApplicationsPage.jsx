import { useState, useEffect, useCallback } from 'react'
import { ListChecks, ExternalLink, Trash2, ChevronDown, Loader2, AlertCircle, Rocket } from 'lucide-react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/app/Sidebar'
import { applicationsApi } from '../api/api'

const STATUS_OPTIONS = ['all', 'applied', 'viewed', 'responded', 'interview', 'rejected']

const STATUS_BADGE_CLASSES = {
  applied: 'bg-gray-700/40 text-gray-300 border border-gray-600/40',
  viewed: 'bg-yellow-900/40 text-yellow-400 border border-yellow-700/40',
  responded: 'bg-blue-900/40 text-blue-400 border border-blue-700/40',
  interview: 'bg-green-900/40 text-green-400 border border-green-700/40',
  rejected: 'bg-red-900/40 text-red-400 border border-red-700/40',
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function StatusDropdown({ currentStatus, applicationId, onUpdate }) {
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState(false)

  const handleSelect = async (status) => {
    if (status === currentStatus) {
      setOpen(false)
      return
    }
    setUpdating(true)
    setOpen(false)
    try {
      await applicationsApi.updateStatus(applicationId, status)
      onUpdate(applicationId, status)
    } catch (err) {
      console.error('Failed to update status:', err)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={updating}
        className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full capitalize transition-opacity ${
          STATUS_BADGE_CLASSES[currentStatus] || STATUS_BADGE_CLASSES.applied
        } ${updating ? 'opacity-50' : 'hover:opacity-80 cursor-pointer'}`}
      >
        {updating ? <Loader2 size={10} className="animate-spin" /> : null}
        {currentStatus}
        <ChevronDown size={10} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-[#0F2137] border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[130px]">
            {STATUS_OPTIONS.filter((s) => s !== 'all').map((status) => (
              <button
                key={status}
                onClick={() => handleSelect(status)}
                className={`w-full text-left px-3 py-2 text-xs font-medium capitalize transition-colors hover:bg-white/5 ${
                  status === currentStatus ? 'text-[#1D9E75]' : 'text-gray-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const loadApplications = useCallback(async (filter) => {
    setLoading(true)
    setError('')
    try {
      const data = await applicationsApi.list(filter)
      setApplications(data.applications || [])
      setTotal(data.total || 0)
    } catch (err) {
      setError('Failed to load applications')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadApplications(statusFilter)
  }, [statusFilter, loadApplications])

  const handleStatusUpdate = (id, newStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    )
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application? This action cannot be undone.')) return
    setDeletingId(id)
    try {
      await applicationsApi.delete(id)
      setApplications((prev) => prev.filter((app) => app.id !== id))
      setTotal((prev) => prev - 1)
    } catch (err) {
      console.error('Failed to delete:', err)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#080f1a]">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="border-b border-white/10 px-8 py-5 bg-[#0a1525]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ListChecks size={20} className="text-[#1D9E75]" />
              <div>
                <h1 className="text-xl font-bold text-white">Applications</h1>
                <p className="text-gray-400 text-sm">{total} total applications</p>
              </div>
            </div>
            <Link
              to="/apply"
              className="flex items-center gap-2 bg-[#1D9E75] text-white font-semibold text-sm rounded-xl px-4 py-2.5 hover:bg-[#178a65] transition-colors duration-200 shadow-lg shadow-[#1D9E75]/20"
            >
              <Rocket size={16} />
              New Application
            </Link>
          </div>
        </div>

        <div className="px-8 py-6">
          {/* Filters */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                  statusFilter === status
                    ? 'bg-[#1D9E75] text-white shadow-sm'
                    : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-5">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Table */}
          <div className="bg-[#0a1525] border border-white/10 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-12 text-gray-500 text-xs uppercase tracking-wider px-6 py-3.5 border-b border-white/10 bg-white/[0.02]">
              <span className="col-span-3">Company</span>
              <span className="col-span-3">Role</span>
              <span className="col-span-2">Date Applied</span>
              <span className="col-span-2">Status</span>
              <span className="col-span-1">Link</span>
              <span className="col-span-1"></span>
            </div>

            {/* Body */}
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <ListChecks size={36} className="text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">
                  {statusFilter === 'all' ? 'No applications yet' : `No ${statusFilter} applications`}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {statusFilter === 'all'
                    ? 'Start applying to jobs using the AI Apply feature'
                    : 'Try a different status filter'}
                </p>
                {statusFilter === 'all' && (
                  <Link
                    to="/apply"
                    className="inline-flex items-center gap-2 mt-4 bg-[#1D9E75] text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:bg-[#178a65] transition-colors"
                  >
                    <Rocket size={16} />
                    Apply Now
                  </Link>
                )}
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="grid grid-cols-12 items-center px-6 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="col-span-3">
                      <p className="text-white font-semibold text-sm">{app.company}</p>
                    </div>
                    <div className="col-span-3">
                      <p className="text-gray-300 text-sm truncate pr-4">{app.role}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-gray-400 text-sm">{formatDate(app.applied_at)}</p>
                    </div>
                    <div className="col-span-2">
                      <StatusDropdown
                        currentStatus={app.status}
                        applicationId={app.id}
                        onUpdate={handleStatusUpdate}
                      />
                    </div>
                    <div className="col-span-1">
                      {app.job_url ? (
                        <a
                          href={app.job_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-500 hover:text-[#1D9E75] transition-colors"
                          title="View job posting"
                        >
                          <ExternalLink size={14} />
                        </a>
                      ) : (
                        <span className="text-gray-700">—</span>
                      )}
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => handleDelete(app.id)}
                        disabled={deletingId === app.id}
                        className="text-gray-600 hover:text-red-400 transition-colors disabled:opacity-50"
                        title="Delete application"
                      >
                        {deletingId === app.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
