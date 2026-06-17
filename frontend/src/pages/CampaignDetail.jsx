import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api'
import AnalyticsChart from '../components/AnalyticsChart'
import CampaignModal from '../components/CampaignModal'

export default function CampaignDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [campaign, setCampaign] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [showEdit, setShowEdit] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const [cRes, aRes] = await Promise.all([
        api.get(`/campaigns/${id}`),
        api.get(`/analytics/campaigns/${id}`),
      ])
      setCampaign(cRes.data)
      setAnalytics(aRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  async function handleDelete() {
    if (!window.confirm('Delete this campaign?')) return
    await api.delete(`/campaigns/${id}`)
    navigate('/campaigns')
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>
  if (!campaign) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Campaign not found</div>

  const chartData = analytics ? [{
    name: campaign.name.slice(0, 14),
    sends: analytics.sends,
    opens: analytics.opens,
    clicks: analytics.clicks,
    conversions: analytics.conversions,
  }] : []

  const metricCards = analytics ? [
    { label: 'Sends', value: analytics.sends },
    { label: 'Opens', value: analytics.opens, sub: `${analytics.open_rate}% rate` },
    { label: 'Clicks', value: analytics.clicks, sub: `${analytics.click_rate}% rate` },
    { label: 'Conversions', value: analytics.conversions, sub: `${analytics.conversion_rate}% rate` },
  ] : []

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/campaigns" style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>← Campaigns</Link>
          <h1 style={{ marginTop: '4px' }}>{campaign.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={() => setShowEdit(true)}>Edit</button>
          <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Campaign Details</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            {[
              ['Description', campaign.description || '—'],
              ['Status', <span className={`badge badge-${campaign.status}`}>{campaign.status}</span>],
              ['Trigger', <span className="tag">{campaign.trigger_type}</span>],
              ['Created', new Date(campaign.created_at).toLocaleString()],
              ['Updated', new Date(campaign.updated_at).toLocaleString()],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 500, width: '100px', flexShrink: 0, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{label}</span>
                <span style={{ fontSize: '0.875rem' }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {metricCards.map(m => (
            <div key={m.label} className="stat-card">
              <div className="stat-label">{m.label}</div>
              <div className="stat-value">{m.value}</div>
              {m.sub && <div className="stat-sub">{m.sub}</div>}
            </div>
          ))}
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Performance Chart</h2>
          <AnalyticsChart data={chartData} />
        </div>
      )}

      {showEdit && (
        <CampaignModal
          campaign={campaign}
          onClose={() => setShowEdit(false)}
          onSaved={() => { setShowEdit(false); load() }}
        />
      )}
    </div>
  )
}
