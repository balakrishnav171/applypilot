import { useState, useEffect, useRef } from 'react'
import { FileText, Upload, RefreshCw, Loader2, Check, AlertCircle } from 'lucide-react'
import Sidebar from '../components/app/Sidebar'
import { resumeApi } from '../api/api'

export default function ResumePage() {
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const loadResume = async () => {
      try {
        const data = await resumeApi.get()
        setResume(data)
      } catch {
        setResume(null)
      } finally {
        setLoading(false)
      }
    }
    loadResume()
  }, [])

  const handleUpload = async (file) => {
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are accepted')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be under 10 MB')
      return
    }

    setError('')
    setSuccess('')
    setUploading(true)

    try {
      const data = await resumeApi.upload(file)
      setResume(data)
      setSuccess('Resume uploaded successfully!')
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to upload resume. Please try again.'
      setError(msg)
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleUpload(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const wordCount = resume?.content
    ? resume.content.trim().split(/\s+/).filter(Boolean).length
    : 0

  return (
    <div className="flex min-h-screen bg-[#080f1a]">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="border-b border-white/10 px-8 py-5 bg-[#0a1525]">
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-[#1D9E75]" />
            <div>
              <h1 className="text-xl font-bold text-white">Resume</h1>
              <p className="text-gray-400 text-sm">Upload your base resume for AI rewriting</p>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 max-w-4xl space-y-6">
          {/* Success / Error alerts */}
          {success && (
            <div className="flex items-center gap-3 bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-xl px-4 py-3">
              <Check size={18} className="text-[#1D9E75] flex-shrink-0" />
              <p className="text-[#1D9E75] text-sm font-medium">{success}</p>
            </div>
          )}
          {error && (
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Upload zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 cursor-pointer ${
              dragging
                ? 'border-[#1D9E75] bg-[#1D9E75]/10'
                : uploading
                ? 'border-white/10 bg-white/5 cursor-not-allowed'
                : 'border-white/20 bg-[#0a1525] hover:border-[#1D9E75]/50 hover:bg-[#1D9E75]/5'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 size={40} className="text-[#1D9E75] animate-spin" />
                <p className="text-white font-medium">Uploading and parsing your resume...</p>
                <p className="text-gray-400 text-sm">This may take a moment</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${dragging ? 'bg-[#1D9E75]/20' : 'bg-white/5'}`}>
                  <Upload size={28} className={dragging ? 'text-[#1D9E75]' : 'text-gray-400'} />
                </div>
                <div>
                  <p className="text-white font-semibold text-lg">
                    {resume ? 'Replace resume' : 'Upload your resume'}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Drag & drop a PDF here, or click to browse
                  </p>
                </div>
                <p className="text-gray-600 text-xs">PDF only · Max 10 MB</p>
              </div>
            )}
          </div>

          {/* Current resume */}
          {loading ? (
            <div className="bg-[#0a1525] border border-white/10 rounded-2xl p-6">
              <div className="space-y-3">
                <div className="h-6 bg-white/5 rounded animate-pulse w-1/3" />
                <div className="h-48 bg-white/5 rounded animate-pulse" />
              </div>
            </div>
          ) : resume ? (
            <div className="bg-[#0a1525] border border-white/10 rounded-2xl overflow-hidden">
              {/* Card header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center">
                    <FileText size={18} className="text-[#1D9E75]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{resume.filename}</p>
                    <p className="text-gray-400 text-xs">
                      Uploaded {formatDate(resume.created_at)} · {wordCount.toLocaleString()} words
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#1D9E75] transition-colors font-medium disabled:opacity-50"
                >
                  <RefreshCw size={14} />
                  Replace
                </button>
              </div>

              {/* Resume text */}
              <div className="p-6">
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-3 font-medium">Extracted Text</p>
                <textarea
                  readOnly
                  value={resume.content}
                  rows={24}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 text-xs font-mono leading-relaxed outline-none resize-none dark-scrollbar"
                />
              </div>
            </div>
          ) : (
            <div className="bg-[#0a1525] border border-white/10 rounded-2xl px-6 py-12 text-center">
              <FileText size={36} className="text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No resume uploaded yet</p>
              <p className="text-gray-500 text-sm mt-1">
                Upload your PDF resume above to start using AI-powered application features
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
