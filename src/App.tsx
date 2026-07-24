import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router'
import { PlayerProvider } from '@/store/player'
import Layout from '@/components/Layout'

const Home = lazy(() => import('@/pages/Home'))
const Stations = lazy(() => import('@/pages/Stations'))
const Favorites = lazy(() => import('@/pages/Favorites'))
const About = lazy(() => import('@/pages/About'))

function PageFallback() {
  return (
    <div className="flex h-[40vh] items-center justify-center">
      <div className="skeleton-pulse h-8 w-40 rounded-full" style={{ background: 'var(--bg-elevated)' }} />
    </div>
  )
}

export default function App() {
  return (
    <PlayerProvider>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="stations" element={<Stations />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="about" element={<About />} />
          </Route>
        </Routes>
      </Suspense>
    </PlayerProvider>
  )
}
