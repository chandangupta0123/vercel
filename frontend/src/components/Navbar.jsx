import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

export default function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const navLink = (path, label) => (
    <Link key={path} to={path} onClick={() => setOpen(false)}
      className={`relative cursor-pointer transition-colors duration-150 font-mono text-[13px] ${pathname === path ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}`}>
      {label}
      {pathname === path && <span className="absolute left-0 right-0 -bottom-2 h-0.5 bg-signal rounded-full" />}
    </Link>
  )

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-void/85 border-b border-[#1c1f2b]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-signal to-volt flex items-center justify-center font-mono text-[11px] font-bold text-[#0A0B10]">CG</div>
          <span className="font-mono text-sm tracking-tight">chandangupta00112code</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          {navLink('/', 'Home')}
          {navLink('/problems', 'Problems')}
          {navLink('/interview', 'AI Interview')}
        </div>
        <div className="hidden md:flex font-mono text-[11px] text-text-muted items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-easy animate-pulse" /> live preview
        </div>
        <button className="md:hidden font-mono text-xs btn-ghost px-3 py-2 rounded-lg" onClick={() => setOpen(!open)}>Menu</button>
      </div>
      {open && (
        <div className="md:hidden flex flex-col border-t border-[#1c1f2b] bg-[#0A0B10] px-4 py-3 gap-3 font-mono text-sm">
          {navLink('/', 'Home')}
          {navLink('/problems', 'Problems')}
          {navLink('/interview', 'AI Interview')}
        </div>
      )}
    </nav>
  )
}
