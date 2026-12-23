import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

/* ==================== MANAGE DEPARTMENTS ==================== */export function AdminDepartments() {
  const { departments, addDepartment, updateDepartment, deleteDepartment } = useQueue();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', prefix: '', avgWaitMins: 10, counterId: 'C1', description: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.prefix.trim()) return;
    addDepartment({
      ...form,
      prefix: form.prefix.toUpperCase().slice(0, 3),
      avgWaitMins: Number(form.avgWaitMins) || 10,
    });
    showToast(`Department "${form.name}" added.`);
    setForm({ name: '', prefix: '', avgWaitMins: 10, counterId: 'C1', description: '' });
    setOpen(false);
  };

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Manage Departments</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Configure hospital services, prefixes, and estimated waiting times.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} /> Add Department
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Prefix</th>
              <th>Counter</th>
              <th>Avg. Wait (mins)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((d) => (
              <tr key={d.id}>
                <td style={{ fontWeight: 700, color: 'var(--brown-900)' }}>{d.name}</td>
                <td><span className="badge badge-brown">{d.prefix}</span></td>
                <td>{d.counterId}</td>
                <td>{d.avgWaitMins} mins</td>
                <td><StatusBadge status={d.active ? 'Active' : 'Inactive'} /></td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => updateDepartment(d.id, { active: !d.active })}
                    >
                      {d.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-brown btn-sm"
                      onClick={() => {
                        deleteDepartment(d.id);
                        showToast(`Removed ${d.name}`, 'warning');
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Department">
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Department Name</label>
            <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. ENT Specialist" />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Token Prefix</label>
              <input className="form-control" required maxLength={3} value={form.prefix} onChange={(e) => setForm({ ...form, prefix: e.target.value.toUpperCase() })} placeholder="ENT" />
            </div>
            <div className="form-group">
              <label className="form-label">Avg. Wait (mins)</label>
              <input className="form-control" type="number" min={1} value={form.avgWaitMins} onChange={(e) => setForm({ ...form, avgWaitMins: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of services" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Department</button>
        </form>
      </Modal>
    </div>
  );
}

