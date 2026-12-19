import { useEffect, useState } from 'react'

type RecordItem = { [key: string]: string | number }
type Section = 'Dashboard' | 'Loads' | 'Drivers' | 'Trucks' | 'Expenses' | 'Maintenance' | 'Reports'

const initialData: Record<string, RecordItem[]> = {
  Loads: [
    { id: 'TF-1042', route: 'Pittsburgh → Atlanta', driver: 'Marcus Hill', status: 'In Transit', rate: 3850 },
    { id: 'TF-1041', route: 'Columbus → Dallas', driver: 'James Carter', status: 'Delivered', rate: 2975 },
    { id: 'TF-1040', route: 'Chicago → Charlotte', driver: 'Robert King', status: 'In Transit', rate: 3420 }
  ],
  Drivers: [
    { name: 'Marcus Hill', phone: '(555) 010-1024', truck: '208', status: 'Active' },
    { name: 'James Carter', phone: '(555) 010-1025', truck: '214', status: 'Active' },
    { name: 'Robert King', phone: '(555) 010-1026', truck: '219', status: 'On Load' }
  ],
  Trucks: [
    { unit: '208', model: 'Freightliner Cascadia', plate: 'DEMO-208', status: 'Active' },
    { unit: '214', model: 'Volvo VNL', plate: 'DEMO-214', status: 'Active' },
    { unit: '219', model: 'Kenworth T680', plate: 'DEMO-219', status: 'In Transit' }
  ],
  Expenses: [
    { date: '2026-12-12', category: 'Fuel', truck: '208', amount: 620, note: 'Sample fuel entry' }
  ],
  Maintenance: [
    { truck: '208', service: 'Oil & filter', due: '2026-12-19', status: 'Upcoming' },
    { truck: '214', service: 'Tire inspection', due: '2026-12-22', status: 'Upcoming' }
  ]
}

const fields: Record<string, string[]> = {
  Loads: ['id', 'route', 'driver', 'status', 'rate'],
  Drivers: ['name', 'phone', 'truck', 'status'],
  Trucks: ['unit', 'model', 'plate', 'status'],
  Expenses: ['date', 'category', 'truck', 'amount', 'note'],
  Maintenance: ['truck', 'service', 'due', 'status']
}

const titles: Section[] = ['Dashboard', 'Loads', 'Drivers', 'Trucks', 'Expenses', 'Maintenance', 'Reports']

export default function App() {
  const [section, setSection] = useState<Section>('Dashboard')
  const [data, setData] = useState<Record<string, RecordItem[]>>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({})

  useEffect(() => {
    const saved = localStorage.getItem('truckflow_data')
    if (saved) setData(JSON.parse(saved))
  }, [])

  function save(next: Record<string, RecordItem[]>) {
    setData(next)
    localStorage.setItem('truckflow_data', JSON.stringify(next))
  }

  function addRecord(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const next = { ...data, [section]: [{ ...form }, ...data[section]] }
    save(next)
    setForm({})
    setShowForm(false)
  }

  const revenue = data.Loads.reduce((sum, item) => sum + Number(item.rate || 0), 0)
  const expenses = data.Expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)

  function money(value: number) {
    return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Truck<span>Flow</span></h2>
        <small>FLEET OPERATIONS, SIMPLIFIED</small>
        <nav>
          {titles.map(item => (
            <button key={item} className={section === item ? 'active' : ''} onClick={() => { setSection(item); setShowForm(false) }}>
              {item === 'Loads' ? '↔ ' : item === 'Drivers' ? '♙ ' : item === 'Trucks' ? '▰ ' : item === 'Expenses' ? '$ ' : item === 'Maintenance' ? '⚙ ' : item === 'Reports' ? '▤ ' : '▦ '}
              {item === 'Loads' ? 'Loads & Dispatch' : item}
            </button>
          ))}
        </nav>
        <p className="side-note">TruckFlow MVP · Demo workspace</p>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Workspace / <b>{section}</b></span>
          <strong>🚛 Demo Fleet</strong>
        </header>

        <div className="content">
          {section === 'Dashboard' ? (
            <>
              <div className="heading">
                <div><h1>Fleet Dashboard</h1><p>Here's what's happening with your fleet today.</p></div>
                <button className="primary" onClick={() => { setSection('Loads'); setShowForm(true) }}>+ Add New Load</button>
              </div>
              <div className="stats">
                <Stat label="Active Trucks" value={data.Trucks.filter(x => x.status === 'Active').length} />
                <Stat label="Loads In Transit" value={data.Loads.filter(x => x.status === 'In Transit').length} />
                <Stat label="Recorded Revenue" value={money(revenue)} />
                <Stat label="Drivers" value={data.Drivers.length} />
              </div>
              <div className="panel">
                <h2>Recent Loads</h2>
                <Table rows={data.Loads.slice(0, 5)} />
              </div>
              <div className="panel">
                <h2>Fleet Overview</h2>
                <p>Manage loads, drivers, trucks, expenses and maintenance from one place.</p>
                <p className="muted">Sample figures are for demonstration only.</p>
              </div>
            </>
          ) : section === 'Reports' ? (
            <>
              <h1>Reports</h1>
              <p>Estimated financial overview. Not accounting or tax advice.</p>
              <div className="stats">
                <Stat label="Recorded Load Revenue" value={money(revenue)} />
                <Stat label="Recorded Expenses" value={money(expenses)} />
                <Stat label="Estimated Difference" value={money(revenue - expenses)} />
              </div>
            </>
          ) : (
            <>
              <div className="heading">
                <div><h1>{section === 'Loads' ? 'Loads & Dispatch' : section}</h1><p>Manage your fleet records.</p></div>
                <button className="primary" onClick={() => setShowForm(!showForm)}>+ Add {section === 'Loads' ? 'Load' : section.slice(0, -1)}</button>
              </div>

              {showForm && (
                <form className="panel form" onSubmit={addRecord}>
                  <h2>New {section} Record</h2>
                  {fields[section].map(key => (
                    <label key={key}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                      <input
                        required
                        type={key === 'date' || key === 'due' ? 'date' : key === 'rate' || key === 'amount' ? 'number' : 'text'}
                        placeholder={`Enter ${key}`}
                        value={form[key] || ''}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                      />
                    </label>
                  ))}
                  <button className="primary" type="submit">Save Record</button>
                  <button className="secondary" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                </form>
              )}

              <div className="panel">
                <h2>{section} Records</h2>
                <Table rows={data[section]} />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function Stat({ label, value }: { label: string, value: string | number }) {
  return <div className="stat"><span>{label}</span><strong>{value}</strong><small>Demo workspace</small></div>
}

function Table({ rows }: { rows: RecordItem[] }) {
  if (!rows.length) return <p>No records yet. Add your first record to get started.</p>
  const columns = Object.keys(rows[0])
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map(col => <th key={col}>{col.toUpperCase()}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>{columns.map(col => <td key={col}>{String(row[col] ?? '')}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
