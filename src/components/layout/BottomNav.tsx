import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FileText, GitFork, RefreshCw, Settings } from 'lucide-react'
import { useVault } from '@/store/vault'
import { needsReview } from '@/lib/confidence'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/notes', icon: FileText, label: 'Notes' },
  { to: '/graph', icon: GitFork, label: 'Graph' },
  { to: '/review', icon: RefreshCw, label: 'Review' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function BottomNav() {
  const vault = useVault((s) => s.vault)
  const reviewCount = vault?.notes.filter(needsReview).length ?? 0

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="glass-panel-static border-t border-white/5 flex items-center justify-around px-2 py-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive ? 'text-indigo-400' : 'text-slate-600 active:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-all duration-200 ${isActive ? 'bg-indigo-500/10' : ''}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[9px] font-medium uppercase tracking-widest">{label}</span>
                {label === 'Review' && reviewCount > 0 && (
                  <span className="absolute top-1 right-2 w-4 h-4 text-[9px] bg-red-500 text-white rounded-full flex items-center justify-center font-bold">
                    {reviewCount > 9 ? '9+' : reviewCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
