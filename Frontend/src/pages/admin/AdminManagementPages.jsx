import React, { useState } from 'react';
import { CheckCircle2, SkipForward, Megaphone, Save } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';

/* ==================== VIEW ALL CUSTOMERS ==================== */
export function AdminCustomers() {
  const { tokens, departments } = useQueue();
  const [search, setSearch] = useState('');

  const rows = tokens.filter(
    (t) =>
      t.patientName.toLowerCase().includes(search.toLowerCase()) ||
      t.mobile.includes(search)
  );

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>View All Customers</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Registered patients who generated tokens through the hospital queue.</p>
        </div>
      </div>

      <div className="filter-bar">
        <input
          className="form-control"
          style={{ maxWidth: 320 }}
          placeholder="Search patient name or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Mobile Number</th>
              <th>Token</th>
              <th>Department</th>
              <th>Visit Type</th>
              <th>Issued At</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((tok) => (
              <tr key={tok.id}>
                <td style={{ fontWeight: 700, color: 'var(--brown-900)' }}>{tok.patientName}</td>
                <td>{tok.mobile}</td>
                <td><span className="badge badge-green">{tok.tokenNumber}</span></td>
                <td>{departments.find((d) => d.id === tok.departmentId)?.name || tok.departmentId}</td>
                <td style={{ textTransform: 'capitalize' }}>{tok.appointmentType}</td>
                <td>{tok.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== VIEW ALL TOKENS ==================== */
export function AdminTokens() {
  const { tokens, departments } = useQueue();
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered =
    statusFilter === 'All' ? tokens : tokens.filter((t) => t.status === statusFilter);

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>View All Tokens</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Complete log of all generated digital tokens across departments.</p>
        </div>
      </div>

      <div className="filter-bar">
        {['All', 'Waiting', 'Called', 'Serving', 'Completed', 'Skipped'].map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Patient</th>
              <th>Department</th>
              <th>Doctor</th>
              <th>Counter</th>
              <th>Status</th>
              <th>Issued</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tok) => (
              <tr key={tok.id}>
                <td style={{ fontWeight: 700, color: 'var(--green-800)' }}>{tok.tokenNumber}</td>
                <td>{tok.patientName}</td>
                <td>{departments.find((d) => d.id === tok.departmentId)?.name || tok.departmentId}</td>
                <td>{tok.doctorName}</td>
                <td>{tok.counterNumber}</td>
                <td><StatusBadge status={tok.status} /></td>
                <td>{tok.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== QUEUE MANAGEMENT ==================== */
export function AdminQueue() {
  const { departments, tokens, updateTokenStatus, callNextTokenForDepartment } = useQueue();
  const { showToast } = useToast();
  const [selectedDept, setSelectedDept] = useState(departments[0]?.id || 'general');

  const deptTokens = tokens.filter((t) => t.departmentId === selectedDept);
  const currentServing = deptTokens.find((t) => t.status === 'Serving') || null;
  const waitingCount = deptTokens.filter((t) => t.status === 'Waiting').length;

  const handleCallNext = () => {
    const result = callNextTokenForDepartment(selectedDept);
    if (result.token) {
      showToast('Next patient called successfully!', 'success');
    } else {
      showToast(result.error || 'No waiting patients available.', result.type || 'warning');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Queue Management</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>
            Oversee live department queues. Workflow: Waiting → Serving → Completed / Skipped.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleCallNext}
        >
          <Megaphone size={18} /> Call Next Patient
        </button>
      </div>

      <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
        <select
          aria-label="Select Department"
          className="form-control"
          style={{ maxWidth: 280 }}
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <span className="badge badge-waiting">Waiting: {waitingCount}</span>
          <span className="badge badge-serving">
            Currently Serving: {currentServing ? currentServing.tokenNumber : 'None'}
          </span>
        </div>
      </div>

      {currentServing && (
        <div
          className="card card-green-tint"
          style={{
            marginBottom: '1.1rem',
            padding: '1rem 1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            borderColor: 'var(--green-700)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green-900)', textTransform: 'uppercase' }}>
              Currently Serving
            </div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--green-900)' }}>
              {currentServing.tokenNumber} · {currentServing.patientName} ({currentServing.counterNumber})
            </div>
          </div>
          <StatusBadge status={currentServing.status} />
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Patient</th>
              <th>Counter</th>
              <th>Status</th>
              <th>Quick Actions</th>
            </tr>
          </thead>
          <tbody>
            {deptTokens.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                  No tokens for this department yet.
                </td>
              </tr>
            ) : (
              deptTokens.map((tok) => (
                <tr key={tok.id}>
                  <td style={{ fontWeight: 700, color: 'var(--green-800)' }}>{tok.tokenNumber}</td>
                  <td>{tok.patientName}</td>
                  <td>{tok.counterNumber}</td>
                  <td><StatusBadge status={tok.status} /></td>
                  <td>
                    {tok.status === 'Serving' ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            const ok = updateTokenStatus(tok.id, 'Completed');
                            if (ok) showToast(`Token ${tok.tokenNumber} marked as Completed.`, 'success');
                          }}
                        >
                          <CheckCircle2 size={14} /> Complete
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const ok = updateTokenStatus(tok.id, 'Skipped');
                            if (ok) showToast(`Token ${tok.tokenNumber} marked as Skipped.`, 'warning');
                          }}
                        >
                          <SkipForward size={14} /> Skip
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-soft)', fontSize: '0.88rem' }}>—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== SETTINGS ==================== */
export function AdminSettings() {
  const { settings, updateSettings } = useQueue();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    showToast('Hospital queue settings saved successfully.');
  };

  return (
    <div className="fade-in" style={{ maxWidth: 720 }}>
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Settings</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Configure hospital identity and queue management preferences.</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Hospital Name</label>
            <input className="form-control" value={form.hospitalName} onChange={(e) => setForm({ ...form, hospitalName: e.target.value })} />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Helpline Number</label>
              <input className="form-control" value={form.helpline} onChange={(e) => setForm({ ...form, helpline: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Display Refresh (seconds)</label>
              <input className="form-control" type="number" min={5} max={60} value={form.autoRefreshSeconds} onChange={(e) => setForm({ ...form, autoRefreshSeconds: Number(e.target.value) })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Hospital Address</label>
            <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.priorityForSeniors} onChange={(e) => setForm({ ...form, priorityForSeniors: e.target.checked })} />
              <span>Enable automatic priority for Senior Citizens (60+)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.allowOnlineTokenGeneration} onChange={(e) => setForm({ ...form, allowOnlineTokenGeneration: e.target.checked })} />
              <span>Allow customers to generate tokens online without login</span>
            </label>
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={18} /> Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}
