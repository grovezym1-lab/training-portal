import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Monitor, MapPin, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Trainings() {
  const [trainings, setTrainings] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('trainings')
        .select('*, enrollments(count)')
        .order('scheduled_at', { ascending: true })
      setTrainings(data || [])
    }
    load()
  }, [])

  const filtered = trainings.filter(t => filter === 'all' || t.mode === filter)

  return (
    <div className="max-w-6xl">
      <header className="mb-8">
        <div className="label mb-2">Catalogue</div>
        <h1 className="font-display text-5xl font-extrabold">All trainings</h1>
      </header>

      <div className="flex gap-2 mb-6">
        {['all', 'face_to_face', 'online'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`pill ${filter === f ? 'bg-ink text-paper' : 'bg-ink/5 text-ink hover:bg-ink/10'}`}>
            {f === 'all' ? 'All' : f === 'face_to_face' ? 'Face-to-face' : 'Online'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-muted">No trainings scheduled yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(t => (
            <Link key={t.id} to={`/trainings/${t.id}`}
              className="card hover:border-accent transition-all hover:-translate-y-0.5">
              <div className="flex items-start justify-between mb-3">
                <span className="pill bg-accent/10 text-accent">{t.category || 'General'}</span>
                <span className="pill bg-ink/5 text-ink flex items-center gap-1">
                  {t.mode === 'online' ? <Monitor size={11} /> : <MapPin size={11} />}
                  {t.mode === 'online' ? 'Online' : 'In-person'}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold mb-2">{t.title}</h3>
              <p className="text-sm text-muted line-clamp-2 mb-4">{t.description}</p>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{new Date(t.scheduled_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <span className="flex items-center gap-1">
                  <Users size={11} /> {t.enrollments?.[0]?.count || 0} / {t.max_seats || '∞'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
