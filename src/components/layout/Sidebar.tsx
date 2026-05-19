import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FileText, GitFork, RefreshCw, Settings, Lock } from 'lucide-react'
import { useVault } from '@/store/vault'
import { needsReview } from '@/lib/confidence'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/notes', icon: FileText, label: 'Notes' },
  { to: '/graph', icon: GitFork, label: 'Graph' },
  { to: '/review', icon: RefreshCw, label: 'Review' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const vault = useVault((s) => s.vault)
  const lock = useVault((s) => s.lock)
  const reviewCount = vault?.notes.filter(needsReview).length ?? 0

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-[220px] glass-panel-static border-r border-white/5 flex-col z-40">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl border-gradient glass-panel-static flex items-center justify-center flex-shrink-0">
            <span className="text-base font-bold gradient-text" style={{ fontFamily: 'Montserrat' }}>ε</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight" style={{ fontFamily: 'Montserrat' }}>Epoch</h1>
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">Knowledge</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium uppercase tracking-widest transition-all duration-200 cursor-none ${
                isActive
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={14} />
            <span>{label}</span>
            {label === 'Review' && reviewCount > 0 && (
              <span className="ml-auto text-[10px] bg-red-500/20 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded-full">
                {reviewCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Stats */}
      {vault && (
        <div className="px-4 py-3 mx-3 mb-3 rounded-xl bg-white/2 border border-white/5">
          <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Vault</p>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">{vault.notes.length} notes</span>
            <span className="text-red-400">{reviewCount} critical</span>
          </div>
        </div>
      )}

      {/* Lock */}
      <button
        onClick={lock}
        className="mx-3 mb-5 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium uppercase tracking-widest text-slate-600 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200 cursor-none border border-transparent hover:border-red-500/10"
      >
        <Lock size={14} />
        Lock vault
      </button>
    </aside>
  )
}
