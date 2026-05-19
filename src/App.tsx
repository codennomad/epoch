import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useVault } from '@/store/vault'
import { vaultExists } from '@/lib/storage'
import { PinScreen } from '@/components/pin/PinScreen'
import { AppShell } from '@/components/layout/AppShell'
import { Home } from '@/pages/Home'
import { Notes } from '@/pages/Notes'
import { Editor } from '@/pages/Editor'
import { Graph } from '@/pages/Graph'
import { Review } from '@/pages/Review'
import { Settings } from '@/pages/Settings'

function Guard() {
  const locked = useVault((s) => s.locked)
  const hasVault = vaultExists()

  if (locked || !hasVault) return <PinScreen />

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/editor/:id" element={<Editor />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/review" element={<Review />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Guard />
    </BrowserRouter>
  )
}
