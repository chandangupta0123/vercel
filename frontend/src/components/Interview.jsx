import { useState } from 'react'
import { interviewChat, getReview } from '../api'

const TOPICS = [
  { key: 'dsa', label: 'DSA', icon: '⌘' },
  { key: 'webdev', label: 'Web Dev', icon: '◱' },
  { key: 'data-analytics', label: 'Data Analytics', icon: '▤' },
  { key: 'cpp', label: 'C++', icon: '{ }' },
  { key: 'python', label: 'Python', icon: '◈' },
  { key: 'ml', label: 'Machine Learning', icon: '✦' },
]
const DIFFS = ['Easy', 'Medium', 'Hard']
const MAX_Q = 4

function scoreColor(v) { return v >= 75 ? 'var(--easy)' : v >= 50 ? 'var(--medium)' : 'var(--hard)' }

export default function Interview() {
  const [phase, setPhase] = useState('setup')
  const [topic, setTopic] = useState(null)
  const [diff, setDiff] = useState(null)
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [review, setReview] = useState(null)

  const start = async () => {
    setPhase('room')
    setHistory([])
    setLoading(true)
    const data = await interviewChat(TOPICS.find(t => t.key === topic).label, diff, [], MAX_Q)
    setHistory([{ role: 'assistant', content: data.text || data.error || 'Error starting interview.' }])
    setLoading(false)
  }

  const send = async () => {
    if (!input.trim()) return
    const ans = input.trim()
    setInput('')
    const newHist = [...history, { role: 'user', content: ans }]
    setHistory(newHist)
    setLoading(true)
    const data = await interviewChat(TOPICS.find(t => t.key === topic).label, diff, newHist, MAX_Q)
    const text = data.text || data.error || 'Error.'
    setHistory([...newHist, { role: 'assistant', content: text }])
    setLoading(false)
    if (text.includes('INTERVIEW_COMPLETE')) {
      setTimeout(generateReview, 600)
    }
  }

  const generateReview = async () => {
    setPhase('review')
    const transcript = history.map(m => `${m.role === 'assistant' ? 'INTERVIEWER' : 'CANDIDATE'}: ${m.content}`).join('\n\n')
    const data = await getReview(transcript, TOPICS.find(t => t.key === topic).label, diff)
    setReview(data)
  }

  const reset = () => {
    setPhase('setup')
    setTopic(null)
    setDiff(null)
    setHistory([])
    setReview(null)
  }

  return (
    <div className="pt-24 md:pt-28 max-w-5xl mx-auto px-4 md:px-6 pb-24">
      {phase === 'setup' && (
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-2">AI Mock Interview</h2>
          <p className="text-text-muted text-sm mb-8">Pick a track and a difficulty. The AI interviewer asks one question at a time — answer like you would in a real interview.</p>

          <div className="mb-6">
            <div className="font-mono text-xs text-text-muted mb-3">TRACK</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {TOPICS.map(t => (
                <div key={t.key} onClick={() => setTopic(t.key)} className={`panel rounded-xl p-4 cursor-pointer transition-all ${topic === t.key ? 'border-volt bg-[rgba(167,139,250,.08)]' : 'border-border'}`}>
                  <div className="text-volt font-mono text-lg mb-1">{t.icon}</div>
                  <div className="font-display font-semibold text-sm">{t.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <div className="font-mono text-xs text-text-muted mb-3">DIFFICULTY</div>
            <div className="flex flex-wrap gap-3">
              {DIFFS.map(d => (
                <div key={d} onClick={() => setDiff(d)} className={`diff-pick badge diff-${d} px-4 py-2 cursor-pointer text-sm ${diff === d ? 'ring-2 ring-signal ring-offset-2 ring-offset-void' : ''}`}>{d}</div>
              ))}
            </div>
          </div>

          <button onClick={start} disabled={!topic || !diff} className="btn-volt px-6 py-3 rounded-lg font-mono text-sm w-full sm:w-auto disabled:opacity-40">
            {topic && diff ? `Start ${TOPICS.find(t => t.key === topic).label} interview (${diff}) →` : 'Select a track and difficulty →'}
          </button>
        </div>
      )}

      {phase === 'room' && (
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="plat-badge">{TOPICS.find(t => t.key === topic)?.label}</span>
              <span className={`badge diff-${diff}`}>{diff}</span>
              <span className="font-mono text-xs text-text-muted">
                {history.filter(h => h.role === 'assistant').length >= MAX_Q ? 'interview complete' : `question ${Math.min(history.filter(h => h.role === 'assistant').length, MAX_Q)} of ${MAX_Q}`}
              </span>
            </div>
            <button onClick={generateReview} className="font-mono text-xs text-text-muted hover:text-hard">End & review</button>
          </div>

          <div className="panel rounded-xl p-5 space-y-4 max-h-[440px] overflow-y-auto mb-4">
            {history.map((m, i) => (
              <div key={i} className={`${m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} rounded-lg p-3 text-sm`}>
                <div className="font-mono text-[10px] text-text-muted mb-1">{m.role === 'user' ? 'You' : 'Interviewer'}</div>
                <div className="whitespace-pre-line">{m.content.replace('INTERVIEW_COMPLETE', '').trim()}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-bubble-ai rounded-lg p-3 text-sm"><span className="spinner text-volt" /> thinking...</div>
            )}
          </div>

          <div className="flex gap-2 flex-col sm:flex-row">
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={2} placeholder="Type your answer..." className="flex-1 bg-panel-2 border border-border rounded-lg px-3 py-2 text-sm code-editor text-text-primary" />
            <button onClick={send} disabled={loading} className="btn-primary px-5 py-2 rounded-lg font-mono text-xs">Send</button>
          </div>
        </div>
      )}

      {phase === 'review' && review && (
        <div>
          <div className="mb-6">
            <div className="font-mono text-xs text-signal mb-1">{TOPICS.find(t => t.key === topic)?.label} · {diff}</div>
            <h2 className="font-display text-3xl font-bold">Interview review</h2>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="panel rounded-xl p-5 text-center">
              <div className="font-display text-4xl font-bold" style={{ color: scoreColor(review.overallScore) }}>{review.overallScore}</div>
              <div className="font-mono text-[10px] text-text-muted mt-1">OVERALL</div>
            </div>
            {['communication', 'problemSolving', 'technicalDepth'].map(k => (
              <div key={k} className="panel rounded-xl p-5">
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-text-muted">{k === 'problemSolving' ? 'Problem Solving' : k === 'technicalDepth' ? 'Technical Depth' : 'Communication'}</span>
                  <span>{review[k]}</span>
                </div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${review[k]}%`, background: scoreColor(review[k]) }} /></div>
              </div>
            ))}
          </div>

          <div className="panel rounded-xl p-6 mb-4">
            <p className="text-sm text-text-muted leading-relaxed">{review.summary}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="panel rounded-xl p-5">
              <div className="font-mono text-xs text-easy mb-3">✓ STRENGTHS</div>
              <ul className="space-y-2 text-sm text-text-muted">
                {review.strengths?.map((s, i) => <li key={i}>• {s}</li>)}
              </ul>
            </div>
            <div className="panel rounded-xl p-5">
              <div className="font-mono text-xs text-hard mb-3">✕ WEAK SPOTS</div>
              <ul className="space-y-2 text-sm text-text-muted">
                {review.weaknesses?.map((s, i) => <li key={i}>• {s}</li>)}
              </ul>
            </div>
            <div className="panel rounded-xl p-5">
              <div className="font-mono text-xs text-volt mb-3">→ FOCUS NEXT</div>
              <ul className="space-y-2 text-sm text-text-muted">
                {review.focusAreas?.map((s, i) => <li key={i}>• {s}</li>)}
              </ul>
            </div>
          </div>

          <button onClick={reset} className="btn-primary px-6 py-3 rounded-lg font-mono text-sm mt-6">Take another interview →</button>
        </div>
      )}

      {phase === 'review' && !review && (
        <div className="panel rounded-xl p-8 text-center font-mono text-sm text-text-muted">
          <span className="spinner text-volt mr-2" /> generating your interview review...
        </div>
      )}
    </div>
  )
}
