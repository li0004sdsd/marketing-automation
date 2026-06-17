import { useState, useEffect } from 'react'
import api from '../api'

export default function WorkflowModal({ workflow, onClose, onSaved }) {
  const [form, setForm] = useState({ name: '', description: '', is_active: 1 })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (workflow) {
      setForm({ name: workflow.name, description: workflow.description, is_active: workflow.is_active })
    }
  }, [workflow])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (workflow) {
        await api.put(`/workflows/${workflow.id}`, form)
      } else {
        await api.post('/workflows/', { ...form, steps: '[]' })
      }
      onSaved()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <h2>{workflow ? 'Edit Workflow' : 'New Workflow'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Workflow Name *</label>
            <input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Welcome Sequence" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional description" />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select className="form-control" value={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: Number(e.target.value) }))}>
              <option value={1}>Active</option>
              <option value={0}>Inactive</option>
            </select>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Workflow'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
