import { useEffect, useState } from 'react'
import { Plus, UserPlus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Admin() {
  const [trainings, setTrainings] = useState([])
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', category: '', mode: 'face_to_face',
    location: '', scheduled_at: '', max_seats: 20, pre_reading_url: ''
  })
  const [assignTo, setAssignTo] = useState({})

  async function load() {
    const { data: t } = await supabase.from('trainings')
      .select('*, enrollments(id, user_id, profiles:profiles(full_name, email))')
      .order('scheduled_at', { ascending: false })
    setTrainings(t || [])
    const { data: u } = await supabase.from('profiles').select('id, full_name, email, role')
    setUsers(u || [])
  }

  useEffect(() => { load() }, [])

  async function createTraining(e) {
    e.preventDefault()
    await supabase.from('trainings').insert(form)
    setForm({ title: '', description: '', category: '', mode: 'face_to_face',
      location: '', scheduled_at: '', max_seats: 20, pre_reading_url: '' })
    setShowForm(false)
    await load()
  }

  async function addPerson(trainingId) {
    const userId = assignTo[trainingId]
    if (!userId) return
    await supabase.from('enrollments').insert({ training_id: trainingId, user_id: userId })
    setAssignTo(s => ({ ...s, [trainingId]: '' }))
    await load()
  }

  async function deleteTraining(id) {
    if (!confirm('Delete this training and all enrollments?')) return
    await supabase.from('trainings').delete().eq('id', id)
    await load()
  }

  return (
    <div className="max-w-6xl">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <div className="label mb-2">Admin</div>
          <h1 className="font-display text-5xl font-extrabold">Training control</h1>
        </div>
        <button onClick={() => setShowForm(s => !s)} className="btn-primary">
          <Plus size={16} /> New training
        </button>
      </header>

      {showForm && (
        <form onSubmit={createTraining} className="card mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Title</label>
            <input className="input mt-1" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea className="input mt-1" rows={3} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Category</label>
            <input className="input mt-1" value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Safety, Medication, …" />
          </div>
          <div>
            <label className="label">Mode</label>
            <select className="input mt-1" value={form.mode}
              onChange={e => setForm({ ...form, mode: e.target.value })}>
              <option value="face_to_face">Face-to-face</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label className="label">Date & time</label>
            <input type="datetime-local" className="input mt-1" value={form.scheduled_at}
              onChange={e => setForm({ ...form, scheduled_at: e.target.value })} required />
          </div>
          <div>
            <label className="label">Max seats</label>
            <input type="number" className="input mt-1" value={form.max_seats}
              onChange={e => setForm({ ...form, max_seats: +e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Location / meeting link</label>
            <input className="input mt-1" value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Pre-reading URL</label>
            <input className="input mt-1" value={form.pre_reading_url}
              onChange={e => setForm({ ...form, pre_reading_url: e.target.value })} placeholder="https://…" />
          </div>
          <button className="btn-primary md:col-span-2">Create</button>
        </form>
      )}

      <div className="space-y-4">
        {trainings.map(t => (
          <div key={t.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-display text-xl font-bold">{t.title}</h3>
                <div className="text-sm text-muted">
                  {new Date(t.scheduled_at).toLocaleString()} • {t.mode === 'online' ? 'Online' : 'In-person'}
                </div>
              </div>
              <button onClick={() => deleteTraining(t.id)} className="text-muted hover:text-red-500">
                <Trash2 size={16} />
              </button>
            </div>

            <div className="border-t border-ink/10 pt-4">
              <div className="label mb-2">Enrolled ({t.enrollments?.length || 0} / {t.max_seats || '∞'})</div>
              <div className="flex flex-wrap gap-2 mb-3">
                {t.enrollments?.map(e => (
                  <span key={e.id} className="pill bg-ink/5 text-ink">
                    {e.profiles?.full_name || e.profiles?.email || 'User'}
                  </span>
                ))}
                {!t.enrollments?.length && <span className="text-xs text-muted">No one yet.</span>}
              </div>
              <div className="flex gap-2">
                <select className="input flex-1" value={assignTo[t.id] || ''}
                  onChange={e => setAssignTo(s => ({ ...s, [t.id]: e.target.value }))}>
                  <option value="">Add a person…</option>
                  {users
                    .filter(u => !t.enrollments?.some(e => e.user_id === u.id))
                    .map(u => (
                      <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
                    ))}
                </select>
                <button onClick={() => addPerson(t.id)} className="btn-primary">
                  <UserPlus size={14} /> Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
