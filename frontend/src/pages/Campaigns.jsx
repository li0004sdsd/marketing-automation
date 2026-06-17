import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import CampaignModal from '../components/CampaignModal'

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  async function load() {
    try {
      const res = await api.get('/campaigns/')
      setCampaigns(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this campaign?')) return
    await api.delete(`/campaigns/${id}`)
    load()
  }

  function openCreate() { setEditTarget(null); setShowModal(true) }
  function openEdit(c) { setEditTarget(c); setShowModal(true) }
  function handleSaved() { setShowModal(false); load() }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>

  return (
    <div>
      <div className="page-header">
        <h1>Campaigns</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ New Campaign</button>
      </div>

      {campaigns.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div style={{ fontSize: '2.5rem' }}>📣</div>
            <h3 style={{ marginTop: '12px' }}>No campaigns yet</h3>
            <p>Create your first marketing campaign to get started.</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={openCreate}>Create Campaign</button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Trigger</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td><Link to={`/campaigns/${c.id}`} style={{ fontWeight: 500 }}>{c.name}</Link></td>
                    <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                    <td><span className="tag">{c.trigger_type}</span></td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{new Date(c.updated_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <CampaignModal
          campaign={editTarget}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
