import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import WorkflowModal from '../components/WorkflowModal'

export default function Workflows() {
  const [workflows, setWorkflows] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  async function load() {
    try {
      const res = await api.get('/workflows/')
      setWorkflows(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this workflow?')) return
    await api.delete(`/workflows/${id}`)
    load()
  }

  function openCreate() { setEditTarget(null); setShowModal(true) }
  function openEdit(w) { setEditTarget(w); setShowModal(true) }
  function handleSaved() { setShowModal(false); load() }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>

  return (
    <div>
      <div className="page-header">
        <h1>Workflows</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ New Workflow</button>
      </div>

      {workflows.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div style={{ fontSize: '2.5rem' }}>⚡</div>
            <h3 style={{ marginTop: '12px' }}>No workflows yet</h3>
            <p>Create automation workflows to trigger actions based on user behavior.</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={openCreate}>Create Workflow</button>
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
                  <th>Steps</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {workflows.map(w => {
                  let stepCount = 0
                  try { stepCount = JSON.parse(w.steps).length } catch {}
                  return (
                    <tr key={w.id}>
                      <td style={{ fontWeight: 500 }}>{w.name}</td>
                      <td>
                        <span className={`badge ${w.is_active ? 'badge-active' : 'badge-paused'}`}>
                          {w.is_active ? 'active' : 'inactive'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>{stepCount} step{stepCount !== 1 ? 's' : ''}</td>
                      <td style={{ color: 'var(--color-text-muted)' }}>{new Date(w.updated_at).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Link to={`/workflows/${w.id}/builder`} className="btn btn-secondary btn-sm">Builder</Link>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(w)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(w.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <WorkflowModal
          workflow={editTarget}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
