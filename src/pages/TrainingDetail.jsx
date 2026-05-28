import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FileText, Check, Calendar, MapPin, Monitor, Users, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth.jsx'

export default function TrainingDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const [t, setT] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [busy, setBusy] = useState(false)

  async function load() {
    const { data: training } = await supabase
      .from('trainings').select('*').eq('id', id).single()
    setT(training)
    if (profile) {
      const { data: enr } = await supabase
        .from('enrollments').select('*')
        .eq('training_id', id).eq('user_id', profile.id).maybeSingle()
      setEnrollment(enr)
    }
  }

  useEffect(() => { load() }, [id, profile])

  async function enroll() {
    setBusy(true)
    await supabase.from('enrollments').insert({
      training_id: id, user_id: profile.id
    })
    await load()
    setBusy(false)
  }

  async function acknowledge() {
    setBusy(true)
    await supabase.from('enrollments')
      .update({ acknowledged_at: new Date().toISOString() })
      .eq('id', enrollment.id)
    await load()
    setBusy(false)
  }

  async function markAttended() {
    setBusy(true)
    await supabase.from('enrollments')
      .update({ attended_at: new Date().toISOString() })
      .eq('id', enrollment.id)
    await load()
    setBusy(false)
  }

  if (!t) return <div className="text-muted">Loading…</div>

  const steps = [
    { key: 'enrolled', label: 'Enrolled', done: !!enrollment },
    { key: 'acknowledged', label: 'Pre-reading acknowledged', done: !!enrollment?.acknowledged_at },
    { key: 'attended', label: 'Attended', done: !!enrollment?.attended_at },
    { key: 'quiz', label: 'Quiz passed', done: !!enrollment?.quiz_passed_at },
    { key: 'cert', label: 'Certificate issued', done: !!enrollment?.certificate_issued }
  ]

  return (
    <div className="max-w-4xl">
      <Link to="/trainings" className="text-sm text-muted hover:text-accent">← All trainings</Link>

      <header className="mt-6 mb-8">
        <span className="pill bg-accent/10 text-accent mb-3">{t.category || 'General'}</span>
        <h1 className="font-display text-5xl font-extrabold mb-3">{t.title}</h1>
        <p className="text-muted text-lg max-w-2xl">{t.description}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <Calendar size={16} className="text-accent mb-2" />
          <div className="label">Date</div>
          <div className="font-medium mt-1">{new Date(t.scheduled_at).toLocaleString()}</div>
        </div>
        <div className="card">
          {t.mode === 'online' ? <Monitor size={16} className="text-accent mb-2" /> : <MapPin size={16} className="text-accent mb-2" />}
          <div className="label">Mode</div>
          <div className="font-medium mt-1">{t.mode === 'online' ? 'Online' : 'In-person'}</div>
          {t.location && <div className="text-xs text-muted">{t.location}</div>}
        </div>
        <div className="card">
          <Users size={16} className="text-accent mb-2" />
          <div className="label">Capacity</div>
          <div className="font-medium mt-1">{t.max_seats || 'Unlimited'}</div>
        </div>
      </div>

      {/* Progress */}
      <div className="card mb-8">
        <h2 className="font-display text-xl font-bold mb-4">Your progress</h2>
        <div className="space-y-3">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full grid place-items-center text-xs ${
                s.done ? 'bg-accent text-paper' : 'bg-ink/10 text-muted'}`}>
                {s.done ? <Check size={12} /> : i + 1}
              </div>
              <span className={s.done ? 'line-through text-muted' : ''}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pre-reading */}
      {t.pre_reading_url && (
        <div className="card mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText size={20} className="text-accent" />
              <div>
                <div className="font-medium">Pre-reading material</div>
                <div className="text-sm text-muted">Required before the session</div>
              </div>
            </div>
            <a href={t.pre_reading_url} target="_blank" rel="noreferrer" className="btn-ghost">Open</a>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {!enrollment && (
          <button onClick={enroll} disabled={busy} className="btn-primary">Enrol me</button>
        )}
        {enrollment && !enrollment.acknowledged_at && (
          <button onClick={acknowledge} disabled={busy} className="btn-primary">
            I acknowledge pre-reading <Check size={16} />
          </button>
        )}
        {enrollment?.acknowledged_at && !enrollment.attended_at && (
          <button onClick={markAttended} disabled={busy} className="btn-ghost">Mark attended</button>
        )}
        {enrollment?.attended_at && !enrollment.quiz_passed_at && (
          <Link to={`/trainings/${t.id}/quiz`} className="btn-primary">
            Take the quiz <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  )
}
