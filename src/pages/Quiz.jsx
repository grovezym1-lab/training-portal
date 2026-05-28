import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Award } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth.jsx'
import { generateCertificate } from '../lib/certificate'

const PASS_THRESHOLD = 70

export default function Quiz() {
  const { id } = useParams()
  const { profile } = useAuth()
  const nav = useNavigate()
  const [questions, setQuestions] = useState([])
  const [training, setTraining] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    async function load() {
      const [{ data: qs }, { data: tr }] = await Promise.all([
        supabase.from('quiz_questions').select('*').eq('training_id', id).order('position'),
        supabase.from('trainings').select('*').eq('id', id).single()
      ])
      setQuestions(qs || [])
      setTraining(tr)
      if (profile) {
        const { data: enr } = await supabase.from('enrollments')
          .select('*').eq('training_id', id).eq('user_id', profile.id).maybeSingle()
        setEnrollment(enr)
      }
    }
    load()
  }, [id, profile])

  async function submit() {
    setSubmitting(true)
    let correct = 0
    questions.forEach(q => {
      if (answers[q.id] === q.correct_index) correct++
    })
    const score = Math.round((correct / questions.length) * 100)
    const passed = score >= PASS_THRESHOLD

    const updates = { quiz_score: score }
    if (passed) {
      updates.quiz_passed_at = new Date().toISOString()
      updates.certificate_issued = true
      updates.completed_at = new Date().toISOString()
    }

    await supabase.from('enrollments').update(updates).eq('id', enrollment.id)
    setResult({ score, passed })

    if (passed) {
      generateCertificate({
        traineeName: profile.full_name || profile.email,
        trainingTitle: training.title,
        completedAt: new Date().toISOString(),
        score
      })
    }
    setSubmitting(false)
  }

  if (!questions.length) return <div className="text-muted">No questions configured for this training yet.</div>

  if (result) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <Award size={64} className={`mx-auto mb-6 ${result.passed ? 'text-accent' : 'text-muted'}`} />
        <h1 className="font-display text-5xl font-extrabold mb-4">
          {result.passed ? 'You passed!' : 'Not quite.'}
        </h1>
        <p className="text-muted text-lg mb-2">Your score: <span className="font-bold text-ink">{result.score}%</span></p>
        <p className="text-sm text-muted mb-8">
          {result.passed ? 'Your certificate is downloading.' : `You need ${PASS_THRESHOLD}% to pass. Try again later.`}
        </p>
        <button onClick={() => nav(`/trainings/${id}`)} className="btn-primary">Back to training</button>
      </div>
    )
  }

  const allAnswered = questions.every(q => answers[q.id] !== undefined)

  return (
    <div className="max-w-3xl">
      <header className="mb-8">
        <div className="label mb-2">Assessment</div>
        <h1 className="font-display text-4xl font-extrabold">{training?.title} — Quiz</h1>
        <p className="text-muted mt-2">Pass mark: {PASS_THRESHOLD}%. {questions.length} questions.</p>
      </header>

      <div className="space-y-6">
        {questions.map((q, i) => (
          <div key={q.id} className="card">
            <div className="label mb-2">Question {i + 1}</div>
            <h3 className="font-medium text-lg mb-4">{q.prompt}</h3>
            <div className="space-y-2">
              {q.options.map((opt, idx) => (
                <label key={idx} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  answers[q.id] === idx ? 'border-accent bg-accent/5' : 'border-ink/10 hover:border-ink/30'
                }`}>
                  <input type="radio" name={q.id} className="accent-accent"
                    checked={answers[q.id] === idx}
                    onChange={() => setAnswers(a => ({ ...a, [q.id]: idx }))} />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button disabled={!allAnswered || submitting} onClick={submit}
        className="btn-primary mt-8 disabled:opacity-40">
        {submitting ? 'Submitting…' : 'Submit answers'}
      </button>
    </div>
  )
}
