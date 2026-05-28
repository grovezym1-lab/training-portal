import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameMonth, isSameDay, addMonths, subMonths
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Calendar() {
  const [month, setMonth] = useState(new Date())
  const [trainings, setTrainings] = useState([])

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('trainings')
        .select('id, title, scheduled_at, mode')
        .order('scheduled_at')
      setTrainings(data || [])
    }
    load()
  }, [])

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month))
  })

  return (
    <div className="max-w-6xl">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <div className="label mb-2">Schedule</div>
          <h1 className="font-display text-5xl font-extrabold">{format(month, 'MMMM yyyy')}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMonth(m => subMonths(m, 1))} className="btn-ghost"><ChevronLeft size={16} /></button>
          <button onClick={() => setMonth(new Date())} className="btn-ghost">Today</button>
          <button onClick={() => setMonth(m => addMonths(m, 1))} className="btn-ghost"><ChevronRight size={16} /></button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-px bg-ink/10 border border-ink/10 rounded-2xl overflow-hidden">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
          <div key={d} className="bg-paper p-2 text-xs label text-center">{d}</div>
        ))}
        {days.map(day => {
          const dayTrainings = trainings.filter(t => isSameDay(new Date(t.scheduled_at), day))
          return (
            <div key={day.toString()}
              className={`bg-white/70 min-h-[110px] p-2 ${!isSameMonth(day, month) ? 'opacity-40' : ''}`}>
              <div className="text-xs font-medium mb-1">{format(day, 'd')}</div>
              <div className="space-y-1">
                {dayTrainings.map(t => (
                  <Link key={t.id} to={`/trainings/${t.id}`}
                    className="block text-xs bg-accent/10 text-accent rounded px-1.5 py-0.5 truncate hover:bg-accent hover:text-paper">
                    {t.title}
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
