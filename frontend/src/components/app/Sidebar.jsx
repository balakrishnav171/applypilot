import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Rocket, ListChecks, FileText, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/apply', icon: Rocket, label: 'Apply Now' },
  { to: '/applications', icon: ListChecks, label: 'Applications' },
  { to: '/resume', icon: FileText, label: 'Resume' },
]

export default function Sidebar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="w-64 min-h-screen bg-[#0F2137] flex flex-col border-r border-white/10 flex-shrink-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1D9E75] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">AP</span>
          </div>
          <span className="text-xl font-bold text-[#1D9E75] tracking-tight">ApplyPilot</span>
        </div>
      </div>

      {/* User Info */}
      {user && (
        <div className="px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1D9E75]/20 border border-[#1D9E75]/30 flex items-center justify-center flex-shrink-0">
              <span className="text-[#1D9E75] text-xs font-bold">
                {user.email.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-medium truncate">{user.email}</p>
              <p className="text-gray-500 text-xs">Pro Plan</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[#1D9E75]/20 text-[#1D9E75] border border-[#1D9E75]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
        >
          <LogOut size={18} className="flex-shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  )
}
