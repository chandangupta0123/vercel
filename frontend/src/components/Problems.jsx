import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProblems } from '../api'

const DIFFS = ['all', 'Easy', 'Medium', 'Hard']
const PLATS = ['all', 'LeetCode', 'Codeforces', 'HackerRank', 'CodeChef']

export default function Problems() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [diff, setDiff] = useState('all')
  const [plat, setPlat] = useState('all')

  useEffect(() => {
    fetchProblems().then(data => { setProblems(data); setLoading(false) })
  }, [])

  const filtered = problems.filter(p => {
    if (diff !== 'all' && p.difficulty !== diff) return false
    if (plat !== 'all' && p.platform !== plat) return false
    if (q && !(p.title.toLowerCase().includes(q.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(q.toLowerCase())))) return false
    return true
  })

  return (
    <div className="pt-24 md:pt-28 max-w-7xl mx-auto px-4 md:px-6 pb-24">
      <div className="flex items-end justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">Problem set</h2>
          <p className="text-text-muted text-sm mt-1">35 problems sourced from LeetCode, Codeforces, HackerRank & CodeChef — rewritten for this platform.</p>
        </div>
      </div>

      <div className="panel rounded-xl p-4 mb-6">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by title or tag..." className="w-full bg-panel-2 border border-border rounded-lg px-3 py-2 text-sm mb-3 text-text-primary" />
        <div className="flex flex-wrap gap-2 items-center">
          <span className="font-mono text-[10px] text-text-muted mr-1">DIFFICULTY</span>
          {DIFFS.map(d => (
            <span key={d} onClick={() => setDiff(d)} className={`chip ${diff === d ? 'active' : ''}`}>{d === 'all' ? 'All' : d}</span>
          ))}
          <span className="font-mono text-[10px] text-text-muted ml-3 mr-1">PLATFORM</span>
          {PLATS.map(p => (
            <span key={p} onClick={() => setPlat(p)} className={`chip ${plat === p ? 'active' : ''}`}>{p === 'all' ? 'All' : p}</span>
          ))}
        </div>
      </div>

      <div className="font-mono text-xs text-text-muted mb-3">{filtered.length} of {problems.length} problems</div>
      {loading ? (
        <div className="text-center py-20 text-text-muted font-mono text-sm"><span className="spinner text-volt mr-2" />Loading problems...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(p => (
            <Link key={p.id} to={`/problems/${p.id}`} className="flip-outer cursor-pointer block">
              <div className="flip-inner">
                <div className="flip-face panel card-hover p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="plat-badge">{p.platform}</span>
                    <span className={`badge diff-${p.difficulty}`}>{p.difficulty}</span>
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">{p.title}</h3>
                  <div className="flex gap-2 flex-wrap">
                    {p.tags.map(t => <span key={t} className="font-mono text-[10px] text-text-muted border border-border rounded px-2 py-0.5">{t}</span>)}
                  </div>
                </div>
                <div className="flip-face flip-back panel-2 p-5 items-center text-center">
                  <div className="font-mono text-[10px] text-signal mb-2">#{String(p.id).padStart(2, '0')}</div>
                  <div className="font-display font-semibold mb-2">{p.title}</div>
                  <div className="font-mono text-[11px] text-text-muted mb-1">{p.tests.length} test case{p.tests.length > 1 ? 's' : ''}</div>
                  <div className="font-mono text-[11px] text-volt mt-2">Click to open →</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
