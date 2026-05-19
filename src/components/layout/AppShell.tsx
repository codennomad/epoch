import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { PWAPrompt } from '@/components/pwa/PWAPrompt'
import { useVault } from '@/store/vault'

export function AppShell() {
  const vault = useVault((s) => s.vault)
  const lock = useVault((s) => s.lock)
  const touchActivity = useVault((s) => s.touchActivity)
  const lastActivity = useVault((s) => s.lastActivity)
  const cursorRef = useRef<HTMLDivElement>(null)

  const autoLockMinutes = vault?.settings.autoLockMinutes ?? 5

  useEffect(() => {
    const check = setInterval(() => {
      const idle = (Date.now() - lastActivity) / 60_000
      if (idle >= autoLockMinutes) lock()
    }, 30_000)
    return () => clearInterval(check)
  }, [lastActivity, autoLockMinutes, lock])

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove', 'touchstart', 'pointerdown']
    const handler = () => touchActivity()
    events.forEach((e) => document.addEventListener(e, handler, { passive: true }))
    return () => events.forEach((e) => document.removeEventListener(e, handler))
  }, [touchActivity])

  // Custom cursor (desktop only)
  useEffect(() => {
    const el = cursorRef.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      el.style.left = `${e.clientX}px`
      el.style.top = `${e.clientY}px`
    }
    const onEnter = () => el.classList.add('hovered')
    const onLeave = () => el.classList.remove('hovered')
    document.addEventListener('mousemove', onMove)
    document.querySelectorAll('a, button, [role="button"]').forEach((el) => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })
    return () => document.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div className="min-h-screen bg-[#050a14]">
      {/* Fixed ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="liquid-blob animate-float-1 w-[600px] h-[600px] bg-indigo-700 -top-64 -left-64" />
        <div className="liquid-blob animate-float-2 w-[500px] h-[500px] bg-purple-800 -bottom-32 -right-32" />
        <div className="liquid-blob animate-float-3 w-[400px] h-[400px] bg-indigo-900 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute inset-0 bg-grid opacity-100" />
      </div>
      <div className="noise-overlay" />

      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="lg:ml-[220px] min-h-screen relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 pb-24 lg:pb-10">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <BottomNav />

      {/* PWA install / update prompt */}
      <PWAPrompt />

      <div id="cursor" ref={cursorRef} />
    </div>
  )
}
