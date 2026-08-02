import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const StatCube = ({ value, label, color, duration }) => (
  <div className="text-center">
    <div className="cube-scene">
      <div className="cube" style={{ animationDuration: duration }}>
        <div className="cube-face cf-front font-display text-2xl font-bold" style={{ color }}>{value}</div>
        <div className="cube-face cf-back font-mono text-[10px] text-text-muted">{label}</div>
        <div className="cube-face cf-right font-display text-2xl font-bold" style={{ color }}>{value}</div>
        <div className="cube-face cf-left font-mono text-[10px] text-text-muted">{label}</div>
        <div className="cube-face cf-top font-display text-2xl font-bold" style={{ color }}>{value}</div>
        <div className="cube-face cf-bottom font-mono text-[10px] text-text-muted">{label}</div>
      </div>
    </div>
    <div className="font-mono text-xs text-text-muted mt-3">{label}</div>
  </div>
)

export default function Home() {
  const heroRef = useRef(null)

  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`
    }
    const onLeave = () => { el.style.transform = '' }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  const cards = [
    { plat: 'LEETCODE', code: 'function twoSum(nums, target) {\n  // your code\n}', diff: 'Easy', rz: '-10deg', left: -20, top: 40, delay: '0s', z: 0 },
    { plat: 'CODEFORCES', code: '# div2 · graphs\nvisited = set()\ndfs(0)', diff: 'Medium', rz: '6deg', left: 60, top: -10, delay: '1s', z: 40 },
    { plat: 'HACKERRANK', code: 'SELECT * FROM city\nWHERE population > 1e6', diff: 'Easy', rz: '-2deg', left: 10, top: 110, delay: '2s', z: 80 },
    { plat: 'CODECHEF', code: 'int dp[n+1];\n  dp[0] = 1;', diff: 'Hard', rz: '14deg', left: 100, top: 150, delay: '.5s', z: 20 },
  ]

  return (
    <div className="pt-24 md:pt-28">
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="font-mono text-[11px] text-signal mb-4">4 SOURCE PLATFORMS · 35 PROBLEMS · 6 AI INTERVIEW TRACKS</div>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] mb-6">
              Practice problems.<br /><span className="text-signal">Talk to an AI</span> that actually teaches.
            </h1>
            <p className="text-text-muted text-base md:text-lg mb-8 max-w-lg">
              35 problems spanning arrays, graphs, DP, trees and backtracking, rewritten from LeetCode, Codeforces, HackerRank and CodeChef. Live JS execution, an AI overview and tutor for every question, and mock interviews across six tracks with a real breakdown of where you're weak.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/problems" className="btn-primary px-6 py-3 rounded-lg font-mono text-sm inline-block">Browse problems →</Link>
              <Link to="/interview" className="btn-ghost px-6 py-3 rounded-lg font-mono text-sm inline-block">Start AI interview</Link>
            </div>
            <div className="flex flex-wrap gap-6 mt-10 font-mono text-xs text-text-muted">
              <div><span className="text-text-primary text-lg font-bold block">35</span>problems</div>
              <div><span className="text-text-primary text-lg font-bold block">6</span>interview tracks</div>
              <div><span className="text-text-primary text-lg font-bold block">4</span>platforms</div>
              <div><span className="text-text-primary text-lg font-bold block">∞</span>AI hints</div>
            </div>
          </div>

          <div ref={heroRef} className="relative h-[380px] md:h-[420px] flex items-center justify-center" style={{ perspective: '1400px' }}>
            {cards.map((c, i) => (
              <div key={i} className="float absolute" style={{ '--rz': c.rz, animationDelay: c.delay, transform: `rotateZ(${c.rz}) translateZ(${c.z}px)`, left: c.left, top: c.top }}>
                <div className="panel-2 w-56 md:w-64 h-36 md:h-40 rounded-xl p-4 shadow-2xl">
                  <div className="plat-badge inline-block mb-3">{c.plat}</div>
                  <div className="font-mono text-xs text-text-muted whitespace-pre-line">{c.code}</div>
                  <div className={`badge diff-${c.diff} mt-3 inline-block`}>{c.diff}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
          <StatCube value="35" label="Total Problems" color="var(--signal)" duration="14s" />
          <StatCube value="6" label="Interview Tracks" color="var(--volt)" duration="17s" />
          <StatCube value="4" label="Source Platforms" color="var(--medium)" duration="20s" />
          <StatCube value="3" label="Difficulty Tiers" color="var(--easy)" duration="12s" />
        </div>
      </div>

      <div className="border-t border-[#1c1f2b]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-16 grid md:grid-cols-3 gap-6">
          <div className="panel rounded-xl p-6 card-hover">
            <div className="w-9 h-9 rounded-lg bg-[rgba(94,234,212,.1)] flex items-center justify-center text-signal mb-4 font-mono">AI</div>
            <h3 className="font-display font-semibold text-lg mb-2">AI Overview per problem</h3>
            <p className="text-text-muted text-sm">Get the intuition, pattern, and complexity for any question before you write a line — without being handed the full solution upfront.</p>
          </div>
          <div className="panel rounded-xl p-6 card-hover">
            <div className="w-9 h-9 rounded-lg bg-[rgba(167,139,250,.1)] flex items-center justify-center text-volt mb-4 font-mono">&gt;_</div>
            <h3 className="font-display font-semibold text-lg mb-2">Live in-browser execution</h3>
            <p className="text-text-muted text-sm">Write JavaScript, run it against real test cases instantly, and see pass/fail per case — right here, no backend round-trip.</p>
          </div>
          <div className="panel rounded-xl p-6 card-hover">
            <div className="w-9 h-9 rounded-lg bg-[rgba(251,191,36,.1)] flex items-center justify-center text-medium mb-4 font-mono">◎</div>
            <h3 className="font-display font-semibold text-lg mb-2">AI mock interviews</h3>
            <p className="text-text-muted text-sm">DSA, Web Dev, Data Analytics, C++, Python, ML — pick a track and difficulty, get interviewed live, and get a real breakdown after.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
