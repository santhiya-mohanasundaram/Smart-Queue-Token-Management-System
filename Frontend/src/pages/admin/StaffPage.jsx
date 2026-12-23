import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

/* ==================== MANAGE STAFF ==================== */export function AdminStaff() {
  const { staff, departments, counters, addStaffMember, updateStaffMember, deleteStaffMember } = useQueue();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'Queue Staff', departmentId: 'general', counterId: 'C1' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    addStaffMember(form);
    showToast(`Added staff member ${form.name}`);
    setOpen(false);
    setForm({ name: '', email: '', role: 'Queue Staff', departmentId: 'general', counterId: 'C1' });
  };

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Manage Staff</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Assign queue staff to departments and service counters.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} /> Add Staff
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Counter</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => {
              const dept = departments.find((d) => d.id === member.departmentId);
              return (
                <tr key={member.id}>
                  <td style={{ fontWeight: 700, color: 'var(--brown-900)' }}>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{dept?.name || member.departmentId}</td>
                  <td>{member.counterId}</td>
                  <td><StatusBadge status={member.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => updateStaffMember(member.id, { status: member.status === 'Active' ? 'On Break' : 'Active' })}
                      >
                        Toggle
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-brown btn-sm"
                        onClick={() => {
                          deleteStaffMember(member.id);
                          showToast(`Removed ${member.name}`, 'warning');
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

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Staff Member">
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-control" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Counter</label>
              <select className="form-control" value={form.counterId} onChange={(e) => setForm({ ...form, counterId: e.target.value })}>
                {counters.map((c) => <option key={c.id} value={c.id}>{c.number}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Staff</button>
        </form>
      </Modal>
    </div>
  );
}

