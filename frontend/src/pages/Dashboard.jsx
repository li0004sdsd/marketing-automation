import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import AnalyticsChart from '../components/AnalyticsChart'

export default function Dashboard() {
  const [overview, setOverview] = useState(null)
  const [campaigns, setCampaigns] = useState([])
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [ovRes, campRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/campaigns/'),
        ])
        setOverview(ovRes.data)
        setCampaigns(campRes.data.slice(0, 5))

        if (campRes.data.length > 0) {
          const analyticsPromises = campRes.data.map(c =>
            api.get(`/analytics/campaigns/${c.id}`).then(r => ({
              name: c.name.length > 12 ? c.name.slice(0, 12) + '…' : c.name,
              sends: r.data.sends,
              opens: r.data.opens,
              clicks: r.data.clicks,
              conversions: r.data.conversions,
            })).catch(() => null)
          )
          const results = (await Promise.all(analyticsPromises)).filter(Boolean)
          setChartData(results)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>

  const stats = [
    { label: 'Total Campaigns', value: overview?.total_campaigns ?? 0 },
    { label: 'Active Campaigns', value: overview?.active_campaigns ?? 0 },
    { label: 'Total Sends', value: overview?.total_sends ?? 0 },
    { label: 'Total Opens', value: overview?.total_opens ?? 0 },
    { label: 'Total Clicks', value: overview?.total_clicks ?? 0 },
    { label: 'Open Rate', value: `${overview?.open_rate ?? 0}%` },
    { label: 'Click Rate', value: `${overview?.click_rate ?? 0}%` },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/campaigns" className="btn btn-primary">New Campaign</Link>
      </div>

      <div className="grid-stats">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Campaign Performance</h2>
          <AnalyticsChart data={chartData} />
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Campaigns</h2>
          <Link to="/campaigns" style={{ fontSize: '0.875rem' }}>View all</Link>
        </div>
        {campaigns.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '2rem' }}>📊</div>
            <p>No campaigns yet. <Link to="/campaigns">Create your first campaign</Link></p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Trigger</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td><Link to={`/campaigns/${c.id}`}>{c.name}</Link></td>
                    <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                    <td><span className="tag">{c.trigger_type}</span></td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
