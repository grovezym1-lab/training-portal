import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, BookOpen, Clock, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth.jsx'

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({ assigned: 0, completed: 0, certificates: 0, upcoming: [] })

  useEffect(() => {
    async function load() {
      if (!profile) return
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('*, training:trainings(*)')
        .eq('user_id', profile.id)

      const upcoming = (enrollments || [])
        .filter(e => e.training && new Date(e.training.scheduled_at) > new Date())
        .sort((a, b) => new Date(a.training.scheduled_at) - new Date(b.training.scheduled_at))
        .slice(0, 5)

      setStats({
        assigned: enrollments?.length || 0,
        completed: enrollments?.filter(e => e.completed_at).length || 0,
        certificates: enrollments?.filter(e => e.certificate_issued).length || 0,
        upcoming
      })
    }
    load()
  }, [profile])

  const cards = [
    { label: 'Assigned', value: stats.assigned, icon: BookOpen },
    { label: 'Completed', value: stats.completed, icon: Award },
    { label: 'Certificates', value: stats.certificates, icon: Users },
    { label: 'Upcoming', value: stats.upcoming.length, icon: Clock }
  ]

  return (
    <div className="max-w-6xl">
      <header className="mb-10">
        <div className="label mb-2">Dashboard</div>
        <h1 className="font-display text-5xl font-extrabold">
          Welcome back, <span className="italic text-accent">{profile?.full_name?.split(' ')[0] || 'friend'}</span>
        </h1>
        <p className="text-muted mt-2">Here's where your learning stands today.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {cards.map(c => (
          <div key={c.label} className="card">
            <c.icon size={20} className="text-accent mb-3" />
            <div className="text-3xl font-display font-bold">{c.value}</div>
            <div className="label mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      <section>
        <h2 className="font-display text-2xl font-bold mb-4">Coming up</h2>
        {stats.upcoming.length === 0 ? (
          <div className="card text-muted">No upcoming sessions. Browse <Link to="/trainings" className="text-accent underline">trainings</Link>.</div>
        ) : (
          <div className="space-y-3">
            {stats.upcoming.map(e => (
              <Link key={e.id} to={`/trainings/${e.training.id}`}
                className="card flex items-center justify-between hover:border-accent transition-colors">
                <div>
                  <div className="font-medium">{e.training.title}</div>
                  <div className="text-sm text-muted mt-0.5">
                    {new Date(e.training.scheduled_at).toLocaleString()} • {e.training.mode}
                  </div>
                </div>
                <span className="pill bg-ink/5 text-ink">{e.training.mode === 'online' ? 'Online' : 'In-person'}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
