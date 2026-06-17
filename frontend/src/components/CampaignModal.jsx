import { useState, useEffect } from 'react'
import api from '../api'

const STATUS_OPTIONS = ['draft', 'active', 'paused', 'archived']
const TRIGGER_OPTIONS = ['manual', 'signup', 'purchase', 'page_view', 'cart_abandon', 'custom']

export default function CampaignModal({ campaign, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'draft',
    trigger_type: 'manual',
    audience_filter: '{}',
    content: '{}',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (campaign) {
      setForm({
        name: campaign.name,
        description: campaign.description,
        status: campaign.status,
        trigger_type: campaign.trigger_type,
        audience_filter: campaign.audience_filter,
        content: campaign.content,
      })
    }
  }, [campaign])

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (campaign) {
        await api.put(`/campaigns/${campaign.id}`, form)
      } else {
        await api.post('/campaigns/', form)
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
      <div className="modal">
        <div className="modal-header">
          <h2>{campaign ? 'Edit Campaign' : 'New Campaign'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Campaign Name *</label>
            <input className="form-control" value={form.name} onChange={e => setField('name', e.target.value)} required placeholder="e.g. Welcome Series" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Optional description" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status} onChange={e => setField('status', e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Trigger Type</label>
              <select className="form-control" value={form.trigger_type} onChange={e => setField('trigger_type', e.target.value)}>
                {TRIGGER_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Audience Filter (JSON)</label>
            <textarea className="form-control" rows={2} value={form.audience_filter} onChange={e => setField('audience_filter', e.target.value)} placeholder='{"country": "US"}' />
          </div>
          <div className="form-group">
            <label>Content (JSON)</label>
            <textarea className="form-control" rows={3} value={form.content} onChange={e => setField('content', e.target.value)} placeholder='{"subject": "Welcome!", "body": "..."}' />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Campaign'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
