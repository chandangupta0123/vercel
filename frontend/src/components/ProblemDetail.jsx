import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchProblem, executeCode, getOverview, getSolution, askTutor } from '../api'

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

export default function ProblemDetail() {
  const { id } = useParams()
  const [problem, setProblem] = useState(null)
  const [code, setCode] = useState('')
  const [lang, setLang] = useState('js')
  const [results, setResults] = useState(null)
  const [running, setRunning] = useState(false)
  const [overview, setOverview] = useState('')
  const [ovLoading, setOvLoading] = useState(false)
  const [tutorInput, setTutorInput] = useState('')
  const [tutorLog, setTutorLog] = useState([])

  useEffect(() => {
    fetchProblem(id).then(p => { setProblem(p); setCode(p.starter) })
  }, [id])

  const run = async () => {
    if (!problem) return
    setRunning(true)
    const data = await executeCode(code, problem.tests)
    setResults(data)
    setRunning(false)
  }

  const loadOverview = async () => {
    setOvLoading(true)
    const data = await getOverview(problem.title, problem.statement)
    setOverview(data.text || data.error || 'No response')
    setOvLoading(false)
  }

  const loadSolution = async () => {
    setOvLoading(true)
    const data = await getSolution(problem.title, problem.statement)
    setOverview(data.text || data.error || 'No response')
    setOvLoading(false)
  }

  const sendTutor = async () => {
    if (!tutorInput.trim()) return
    const q = tutorInput.trim()
    setTutorInput('')
    const newLog = [...tutorLog, { role: 'user', content: q }]
    setTutorLog(newLog)
    const data = await askTutor(problem.title, problem.statement, newLog)
    setTutorLog([...newLog, { role: 'assistant', content: data.text || data.error || 'No response' }])
  }

  if (!problem) return <div className="pt-32 text-center text-text-muted font-mono">Loading...</div>

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 md:px-6 pb-24">
      <Link to="/problems" className="font-mono text-xs text-text-muted hover:text-signal mb-4 inline-block">← back to problems</Link>
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="panel rounded-xl p-6 mb-4">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="plat-badge">{problem.platform}</span>
              <span className={`badge diff-${problem.difficulty}`}>{problem.difficulty}</span>
            </div>
            <h2 className="font-display text-2xl font-bold mb-3">{problem.title}</h2>
            <p className="text-text-muted text-sm leading-relaxed whitespace-pre-line mb-4">{problem.statement}</p>
            <div className="space-y-2">
              {problem.examples.map((ex, i) => (
                <div key={i} className="panel-2 rounded-lg p-3 font-mono text-xs">
                  <div className="text-text-muted">Input: <span className="text-text-primary">{ex.in}</span></div>
                  <div className="text-text-muted">Output: <span className="text-signal">{ex.out}</span></div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-xl p-6">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h3 className="font-display font-semibold flex items-center gap-2"><span className="text-volt">✦</span> AI Overview</h3>
              <div className="flex gap-2">
                <button onClick={loadOverview} className="btn-volt font-mono text-xs px-3 py-2 rounded-lg">Explain approach</button>
                <button onClick={loadSolution} className="btn-ghost font-mono text-xs px-3 py-2 rounded-lg">Reveal solution</button>
              </div>
            </div>
            <div className="text-sm text-text-muted leading-relaxed whitespace-pre-line min-h-[40px]">
              {ovLoading ? <span className="spinner text-volt" /> : overview || 'Click "Explain approach" for an AI walkthrough — intuition, pattern, and complexity, no spoilers.'}
            </div>
          </div>

          <div className="panel rounded-xl p-6 mt-4">
            <h3 className="font-display font-semibold mb-3 flex items-center gap-2"><span className="text-signal">◆</span> AI Tutor</h3>
            <div className="space-y-3 max-h-72 overflow-y-auto mb-3 pr-1">
              {tutorLog.map((m, i) => (
                <div key={i} className={`${m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} rounded-lg p-3 text-sm whitespace-pre-line`}>
                  <div className="font-mono text-[10px] text-text-muted mb-1">{m.role === 'user' ? 'You' : 'Tutor'}</div>
                  {m.content}
                </div>
              ))}
            </div>
            <div className="flex gap-2 flex-col sm:flex-row">
              <input value={tutorInput} onChange={e => setTutorInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendTutor()} placeholder="Ask about this problem..." className="flex-1 bg-panel-2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary" />
              <button onClick={sendTutor} className="btn-primary px-4 py-2 rounded-lg font-mono text-xs">Ask</button>
            </div>
          </div>
        </div>

        <div>
          <div className="panel rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-panel-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-hard" />
                <span className="w-2.5 h-2.5 rounded-full bg-medium" />
                <span className="w-2.5 h-2.5 rounded-full bg-easy" />
              </div>
              <select value={lang} onChange={e => setLang(e.target.value)} className="bg-transparent font-mono text-xs text-text-muted">
                <option value="js">JavaScript (live execution)</option>
                <option value="py">Python (preview only)</option>
                <option value="cpp">C++ (preview only)</option>
              </select>
            </div>
            <textarea value={code} onChange={e => setCode(e.target.value)} className="code-editor w-full bg-void text-text-primary p-4 h-72 md:h-80" spellCheck={false} />
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <span className="font-mono text-[11px] text-text-muted hidden sm:inline">Cmd/Ctrl+Enter also runs</span>
              <button onClick={run} disabled={running} className="btn-primary px-5 py-2 rounded-lg font-mono text-sm">
                {running ? <span className="spinner" /> : '▶ Run'}
              </button>
            </div>
          </div>

          {results && (
            <div className="mt-4 space-y-2">
              <div className="font-mono text-xs text-text-muted mb-2">
                {results.error ? <span className="text-hard">{results.error}</span> : `${results.passCount}/${results.total} test cases passed`}
              </div>
              {results.results?.map((r, i) => (
                <div key={i} className="panel rounded-lg p-3 flex items-start justify-between gap-3 flex-wrap">
                  <div className="font-mono text-xs">
                    <div className="text-text-muted">Test {i + 1}</div>
                    <div className="mt-1">Expected: <span className="text-signal">{escapeHtml(JSON.stringify(r.expected))}</span></div>
                    <div>Got: <span className={r.pass ? 'text-easy' : 'text-hard'}>{escapeHtml(JSON.stringify(r.actual))}</span></div>
                  </div>
                  <span className={`badge ${r.pass ? 'diff-Easy' : 'diff-Hard'}`}>{r.pass ? 'PASS' : 'FAIL'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
