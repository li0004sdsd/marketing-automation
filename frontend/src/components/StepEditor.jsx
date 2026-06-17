const STEP_TYPES = ['trigger', 'condition', 'action']
const ACTION_TYPES = ['send_email', 'add_tag', 'remove_tag', 'update_field', 'wait', 'webhook']
const TRIGGER_EVENTS = ['signup', 'purchase', 'page_view', 'cart_abandon', 'custom', 'manual']
const OPERATORS = ['equals', 'not_equals', 'contains', 'greater_than', 'less_than']
const LOGIC_OPTIONS = ['all', 'any']

function TriggerConfig({ config, onChange }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label style={{ fontSize: '0.8rem' }}>Event Type</label>
      <select className="form-control" value={config.event_type || ''} onChange={e => onChange({ ...config, event_type: e.target.value })}>
        <option value="">Any event</option>
        {TRIGGER_EVENTS.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
  )
}

function ConditionConfig({ config, onChange }) {
  const conditions = config.conditions || [{ field: '', operator: 'equals', value: '' }]
  const logic = config.logic || 'all'

  function updateCondition(i, key, val) {
    const updated = conditions.map((c, idx) => idx === i ? { ...c, [key]: val } : c)
    onChange({ ...config, conditions: updated })
  }

  function addCondition() {
    onChange({ ...config, conditions: [...conditions, { field: '', operator: 'equals', value: '' }] })
  }

  function removeCondition(i) {
    onChange({ ...config, conditions: conditions.filter((_, idx) => idx !== i) })
  }

  return (
    <div>
      <div className="form-group">
        <label style={{ fontSize: '0.8rem' }}>Logic</label>
        <select className="form-control" value={logic} onChange={e => onChange({ ...config, logic: e.target.value })}>
          {LOGIC_OPTIONS.map(l => <option key={l} value={l}>{l === 'all' ? 'ALL conditions must match' : 'ANY condition must match'}</option>)}
        </select>
      </div>
      {conditions.map((cond, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
          <input className="form-control" placeholder="field" value={cond.field} onChange={e => updateCondition(i, 'field', e.target.value)} />
          <select className="form-control" value={cond.operator} onChange={e => updateCondition(i, 'operator', e.target.value)}>
            {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <input className="form-control" placeholder="value" value={cond.value} onChange={e => updateCondition(i, 'value', e.target.value)} />
          <button className="btn btn-danger btn-sm" onClick={() => removeCondition(i)} type="button">×</button>
        </div>
      ))}
      <button type="button" className="btn btn-secondary btn-sm" onClick={addCondition}>+ Condition</button>
    </div>
  )
}

function ActionConfig({ config, onChange }) {
  const type = config.type || 'send_email'
  const cfg = config.config || {}

  function setType(t) {
    onChange({ type: t, config: {} })
  }

  function setCfg(key, val) {
    onChange({ ...config, config: { ...cfg, [key]: val } })
  }

  return (
    <div>
      <div className="form-group">
        <label style={{ fontSize: '0.8rem' }}>Action Type</label>
        <select className="form-control" value={type} onChange={e => setType(e.target.value)}>
          {ACTION_TYPES.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      {type === 'send_email' && (
        <>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>To</label><input className="form-control" value={cfg.to || ''} onChange={e => setCfg('to', e.target.value)} placeholder="recipient@example.com" /></div>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Subject</label><input className="form-control" value={cfg.subject || ''} onChange={e => setCfg('subject', e.target.value)} placeholder="Email subject" /></div>
        </>
      )}
      {(type === 'add_tag' || type === 'remove_tag') && (
        <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Tag</label><input className="form-control" value={cfg.tag || ''} onChange={e => setCfg('tag', e.target.value)} placeholder="tag-name" /></div>
      )}
      {type === 'update_field' && (
        <>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Field</label><input className="form-control" value={cfg.field || ''} onChange={e => setCfg('field', e.target.value)} placeholder="field_name" /></div>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Value</label><input className="form-control" value={cfg.value || ''} onChange={e => setCfg('value', e.target.value)} placeholder="new_value" /></div>
        </>
      )}
      {type === 'wait' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Duration</label><input type="number" className="form-control" value={cfg.duration || ''} onChange={e => setCfg('duration', e.target.value)} placeholder="1" /></div>
          <div className="form-group"><label style={{ fontSize: '0.8rem' }}>Unit</label>
            <select className="form-control" value={cfg.unit || 'minutes'} onChange={e => setCfg('unit', e.target.value)}>
              {['minutes','hours','days'].map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      )}
      {type === 'webhook' && (
        <div className="form-group"><label style={{ fontSize: '0.8rem' }}>URL</label><input className="form-control" value={cfg.url || ''} onChange={e => setCfg('url', e.target.value)} placeholder="https://example.com/webhook" /></div>
      )}
    </div>
  )
}

export default function StepEditor({ step, index, total, onChange, onDelete, onMoveUp, onMoveDown }) {
  const typeColors = { trigger: '#6366f1', condition: '#f59e0b', action: '#10b981' }
  const color = typeColors[step.type] || '#64748b'

  return (
    <div style={{
      border: `2px solid ${color}`,
      borderRadius: 'var(--radius)',
      padding: '16px',
      marginBottom: '12px',
      background: 'var(--color-surface)',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ background: color, color: '#fff', padding: '2px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
            {step.type}
          </span>
          <select
            className="form-control"
            style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
            value={step.type}
            onChange={e => onChange({ ...step, type: e.target.value, config: {} })}
          >
            {STEP_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {index > 0 && <button type="button" className="btn btn-secondary btn-sm" onClick={onMoveUp}>↑</button>}
          {index < total - 1 && <button type="button" className="btn btn-secondary btn-sm" onClick={onMoveDown}>↓</button>}
          <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>×</button>
        </div>
      </div>

      {step.type === 'trigger' && <TriggerConfig config={step.config || {}} onChange={cfg => onChange({ ...step, config: cfg })} />}
      {step.type === 'condition' && <ConditionConfig config={step.config || {}} onChange={cfg => onChange({ ...step, config: cfg })} />}
      {step.type === 'action' && <ActionConfig config={step.config || {}} onChange={cfg => onChange({ ...step, config: cfg })} />}
    </div>
  )
}
