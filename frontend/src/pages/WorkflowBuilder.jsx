import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api'
import StepEditor from '../components/StepEditor'

export default function WorkflowBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [workflow, setWorkflow] = useState(null)
  const [steps, setSteps] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [testEventType, setTestEventType] = useState('')
  const [testEventData, setTestEventData] = useState('{}')
  const [testResult, setTestResult] = useState(null)
  const [testing, setTesting] = useState(false)

  async function load() {
    try {
      const res = await api.get(`/workflows/${id}`)
      setWorkflow(res.data)
      setSteps(JSON.parse(res.data.steps || '[]'))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  function addStep(type) {
    const defaults = {
      trigger: { type: 'trigger', config: { event_type: 'signup' } },
      condition: { type: 'condition', config: { logic: 'all', conditions: [{ field: '', operator: 'equals', value: '' }] } },
      action: { type: 'action', config: { type: 'send_email', config: {} } },
    }
    setSteps(s => [...s, defaults[type] || { type, config: {} }])
  }

  function updateStep(index, updated) {
    setSteps(s => s.map((step, i) => i === index ? updated : step))
  }

  function deleteStep(index) {
    setSteps(s => s.filter((_, i) => i !== index))
  }

  function moveStep(index, direction) {
    const newSteps = [...steps]
    const swapIdx = index + direction
    if (swapIdx < 0 || swapIdx >= newSteps.length) return
    ;[newSteps[index], newSteps[swapIdx]] = [newSteps[swapIdx], newSteps[index]]
    setSteps(newSteps)
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await api.put(`/workflows/${id}`, { steps: JSON.stringify(steps) })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleTest() {
    setTesting(true)
    setTestResult(null)
    try {
      let parsedData = {}
      try { parsedData = JSON.parse(testEventData) } catch {}
      const res = await api.post('/events/trigger', {
        workflow_id: Number(id),
        event_type: testEventType,
        event_data: parsedData,
      })
      setTestResult({ success: true, data: res.data })
    } catch (err) {
      setTestResult({ success: false, message: err.response?.data?.detail || 'Test failed' })
    } finally {
      setTesting(false)
    }
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>
  if (!workflow) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Workflow not found</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/workflows" style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>← Workflows</Link>
          <h1 style={{ marginTop: '4px' }}>{workflow.name} — Builder</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {saved && <span style={{ color: 'var(--color-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Saved!</span>}
          {error && <span style={{ color: 'var(--color-danger)', fontSize: '0.875rem' }}>{error}</span>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Workflow'}</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' }}>
        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-muted)', alignSelf: 'center' }}>Add step:</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => addStep('trigger')} style={{ borderColor: '#6366f1', color: '#6366f1' }}>+ Trigger</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => addStep('condition')} style={{ borderColor: '#f59e0b', color: '#f59e0b' }}>+ Condition</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => addStep('action')} style={{ borderColor: '#10b981', color: '#10b981' }}>+ Action</button>
            </div>
          </div>

          {steps.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div style={{ fontSize: '2rem' }}>⚡</div>
                <h3 style={{ marginTop: '12px' }}>No steps yet</h3>
                <p>Add a Trigger step first, then Conditions and Actions.</p>
              </div>
            </div>
          ) : (
            steps.map((step, i) => (
              <StepEditor
                key={i}
                step={step}
                index={i}
                total={steps.length}
                onChange={updated => updateStep(i, updated)}
                onDelete={() => deleteStep(i)}
                onMoveUp={() => moveStep(i, -1)}
                onMoveDown={() => moveStep(i, 1)}
              />
            ))
          )}
        </div>

        <div>
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Test Workflow</h2>
            <div className="form-group">
              <label>Event Type</label>
              <input className="form-control" value={testEventType} onChange={e => setTestEventType(e.target.value)} placeholder="e.g. signup" />
            </div>
            <div className="form-group">
              <label>Event Data (JSON)</label>
              <textarea className="form-control" rows={4} value={testEventData} onChange={e => setTestEventData(e.target.value)} placeholder='{"country": "US"}' />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleTest} disabled={testing || !testEventType}>
              {testing ? 'Running...' : 'Run Test'}
            </button>

            {testResult && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                borderRadius: 'var(--radius)',
                background: testResult.success ? '#d1fae5' : '#fee2e2',
                border: `1px solid ${testResult.success ? '#6ee7b7' : '#fca5a5'}`,
              }}>
                {testResult.success ? (
                  <>
                    <div style={{ fontWeight: 600, color: '#065f46', marginBottom: '8px' }}>Executed successfully</div>
                    <div style={{ fontSize: '0.8rem', color: '#065f46' }}>
                      Actions fired: {testResult.data.actions_fired.length > 0 ? testResult.data.actions_fired.join(', ') : 'none'}
                    </div>
                  </>
                ) : (
                  <div style={{ color: '#991b1b', fontSize: '0.875rem' }}>{testResult.message}</div>
                )}
              </div>
            )}
          </div>

          <div className="card" style={{ marginTop: '16px' }}>
            <h2 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px', color: 'var(--color-text-muted)' }}>Steps JSON</h2>
            <pre style={{
              fontSize: '0.75rem',
              background: 'var(--color-bg)',
              padding: '10px',
              borderRadius: 'var(--radius)',
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              maxHeight: '300px',
              overflowY: 'auto',
            }}>
              {JSON.stringify(steps, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
