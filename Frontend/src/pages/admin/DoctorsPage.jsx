import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

/* ==================== MANAGE DOCTORS ==================== */export function AdminDoctors() {
  const { doctors, departments, addDoctor, updateDoctor, deleteDoctor } = useQueue();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', departmentId: departments[0]?.id || 'general', qualification: 'MBBS, MD', room: 'Room 105' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addDoctor(form);
    showToast(`Added ${form.name}`);
    setOpen(false);
    setForm({ name: '', departmentId: departments[0]?.id || 'general', qualification: 'MBBS, MD', room: 'Room 105' });
  };

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Manage Doctors</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Assign doctors to departments and update live availability.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} /> Add Doctor
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Department</th>
              <th>Qualification</th>
              <th>Room</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doc) => {
              const dept = departments.find((d) => d.id === doc.departmentId);
              return (
                <tr key={doc.id}>
                  <td style={{ fontWeight: 700, color: 'var(--brown-900)' }}>{doc.name}</td>
                  <td>{dept?.name || doc.departmentId}</td>
                  <td>{doc.qualification}</td>
                  <td>{doc.room}</td>
                  <td><StatusBadge status={doc.available ? 'Available' : 'Inactive'} label={doc.available ? 'Available' : 'Unavailable'} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => updateDoctor(doc.id, { available: !doc.available })}
                      >
                        Toggle
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-brown btn-sm"
                        onClick={() => {
                          deleteDoctor(doc.id);
                          showToast(`Removed ${doc.name}`, 'warning');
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

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Doctor">
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Doctor Name</label>
            <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dr. Name" />
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <select className="form-control" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Qualification</label>
              <input className="form-control" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Room</label>
              <input className="form-control" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Doctor</button>
        </form>
      </Modal>
    </div>
  );
}

