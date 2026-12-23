import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

/* ==================== MANAGE COUNTERS ==================== */export function AdminCounters() {
  const { counters, departments, addCounter, updateCounter, deleteCounter } = useQueue();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ number: '', departmentId: departments[0]?.id || 'general', staffName: '', status: 'Available' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.number.trim()) return;
    addCounter(form);
    showToast(`${form.number} added`);
    setOpen(false);
    setForm({ number: '', departmentId: departments[0]?.id || 'general', staffName: '', status: 'Available' });
  };

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Manage Counters</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Monitor service counters and toggle operational status.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} /> Add Counter
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Counter</th>
              <th>Assigned Department</th>
              <th>Operator</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {counters.map((c) => {
              const dept = departments.find((d) => d.id === c.departmentId);
              return (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, color: 'var(--brown-900)' }}>{c.number}</td>
                  <td>{dept?.name || c.departmentId}</td>
                  <td>{c.staffName || 'Unassigned'}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => updateCounter(c.id, { status: c.status === 'Available' ? 'Busy' : 'Available' })}
                      >
                        Switch Status
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-brown btn-sm"
                        onClick={() => {
                          deleteCounter(c.id);
                          showToast(`Removed ${c.number}`, 'warning');
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Counter">
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Counter Label</label>
            <input className="form-control" required value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="Counter 9" />
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <select className="form-control" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Assigned Staff Name</label>
            <input className="form-control" value={form.staffName} onChange={(e) => setForm({ ...form, staffName: e.target.value })} placeholder="Staff Name" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Counter</button>
        </form>
      </Modal>
    </div>
  );
}

