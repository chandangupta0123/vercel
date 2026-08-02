import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import ParallaxBg from './components/ParallaxBg'
import Home from './components/Home'
import Problems from './components/Problems'
import ProblemDetail from './components/ProblemDetail'
import Interview from './components/Interview'

function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [pathname])

  return (
    <div className="min-h-screen">
      <ParallaxBg />
      <div className="content-root">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/problems" element={<Problems />} />
          <Route path="/problems/:id" element={<ProblemDetail />} />
          <Route path="/interview" element={<Interview />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
