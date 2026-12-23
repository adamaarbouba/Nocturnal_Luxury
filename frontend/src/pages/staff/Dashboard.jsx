import Layout from '../../components/Layout'
import Icon from '../../components/Icon'
import { Aurora, Label, PageHeader } from '../admin/ui'

// Ports resources/views/staff/dashboard.blade.php (static placeholders).
export default function StaffDashboard() {
  const stats = [
    ['Assigned Hotels', 'building-office', 'text-[#EAD3CD]'],
    ['Pending Tasks', 'clipboard-check', 'text-gradient-rose'],
    ['Completed Today', 'check-circle', 'text-[#EAD3CD]'],
  ]
  const tasks = [
    ['My Assignments', 'View assigned tasks and rooms', 'briefcase', true],
    ['Log Activity', 'Record cleaning or inspection work', 'file', false],
    ['Room Status', 'Update room conditions', 'sparkles', false],
    ['Availability', 'Set your availability schedule', 'calendar', false],
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <PageHeader eyebrow="Staff Portal" title="Staff Dashboard" subtitle="Track your tasks and log your activity" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {stats.map(([label, icon, cls], i) => (
            <div key={label} className="glass hairline hover-lift card-glow group rounded-3xl p-8 relative overflow-hidden animate-fade-up" style={{ '--i': i + 1 }}>
              <Icon name={icon} className="absolute top-6 right-6 w-14! h-14! text-[#b58290] opacity-15 group-hover:opacity-30 transition-opacity" />
              <Label>{label}</Label>
              <p className={`font-serif text-6xl font-semibold mt-5 leading-none ${cls}`}>--</p>
            </div>
          ))}
        </div>

        <section className="glass-strong hairline rounded-3xl p-7 sm:p-10 mb-8 animate-fade-up" style={{ '--i': 4 }}>
          <h3 className="divider-ornament font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-8">My Tasks</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
            {tasks.map(([title, text, icon, hot]) => (
              <a key={title} href="#" className="group surface-raised hover-lift card-glow rounded-2xl p-5 flex items-center gap-4">
                <span className={`w-12 h-12 shrink-0 rounded-xl inline-flex items-center justify-center transition-transform duration-500 group-hover:rotate-6 ${hot ? 'btn-rose' : 'bg-[#EAD3CD]/8 text-[#b58290]'}`}><Icon name={icon} className="w-5! h-5!" /></span>
                <span className="min-w-0 flex-1">
                  <h4 className={`font-serif text-xl font-semibold ${hot ? 'text-gradient-rose' : 'text-[#EAD3CD]'}`}>{title}</h4>
                  <p className="text-sm mt-0.5 text-[#CFCBCA]/75">{text}</p>
                </span>
                <Icon name="arrow-right" className="w-4! h-4! text-[#b58290] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
              </a>
            ))}
          </div>
        </section>

        <section className="glass hairline rounded-3xl p-7 sm:p-10 mb-8 animate-fade-up" style={{ '--i': 5 }}>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-5">Recent Activity</h3>
          <p className="text-[#CFCBCA]/80">No tasks logged yet. Start by viewing your assignments.</p>
        </section>

        <div className="p-6 rounded-2xl bg-[#A0717F]/10 border border-[#A0717F]/30 animate-fade-up" style={{ '--i': 6 }}>
          <p className="text-[#CFCBCA]">
            <strong className="text-[#EAD3CD]">Note:</strong> This is a staff dashboard for cleaners and inspectors. Use this to
            track your tasks and log activities.
          </p>
        </div>
      </div>
    </Layout>
  )
}
