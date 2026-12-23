import React from 'react';
import {
  Building2,
  MonitorSpeaker,
  Megaphone,
  CheckCircle2,
  SkipForward,
  Clock,
  History,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';

export function StaffDashboard() {
  const { user } = useAuth();
  const {
    departments,
    counters,
    tokens,
    updateTokenStatus,
    callNextTokenForDepartment,
  } = useQueue();
  const { showToast } = useToast();

  const assignedDeptId = user?.departmentId || 'general';
  const assignedCounterId = user?.counterId || 'C1';
  const dept = departments.find((d) => d.id === assignedDeptId);
  const counter = counters.find((c) => c.id === assignedCounterId);

  const deptTokens = tokens.filter((t) => t.departmentId === assignedDeptId);
  const currentToken = deptTokens.find((t) => t.status === 'Serving') || null;
  const waitingList = deptTokens.filter((t) => t.status === 'Waiting');
  const historyList = deptTokens.filter(
    (t) => t.status === 'Completed' || t.status === 'Skipped'
  );

  const handleCallNext = () => {
    const result = callNextTokenForDepartment(assignedDeptId);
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
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.2rem' }}>Staff Dashboard</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>
            Manage your assigned counter queue, call patients, and track completed tokens.
          </p>
        </div>

        <button type="button" className="btn btn-primary btn-lg" onClick={handleCallNext}>
          <Megaphone size={19} />
          <span>Call Next Patient</span>
        </button>
      </div>

      {/* ASSIGNED INFO CARDS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Assigned Department</div>
            <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--brown-900)' }}>
              {dept?.name || assignedDeptId}
            </div>
          </div>
          <div className="stat-icon green">
            <Building2 size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Assigned Counter</div>
            <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--brown-900)' }}>
              {counter?.number || assignedCounterId}
            </div>
          </div>
          <div className="stat-icon brown">
            <MonitorSpeaker size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Waiting Tokens</div>
            <div className="stat-value">{waitingList.length}</div>
          </div>
          <div className="stat-icon brown">
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completed Today</div>
            <div className="stat-value">
              {deptTokens.filter((t) => t.status === 'Completed').length}
            </div>
          </div>
          <div className="stat-icon green">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* CURRENTLY SERVING PANEL */}
      <div
        className="card card-elevated"
        style={{
          marginBottom: '1.5rem',
          border: '2px solid var(--green-700)',
          background: 'var(--green-50)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-800)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Currently Serving / Called Token
            </div>
            {currentToken ? (
              <>
                <div className="display-token-lg" style={{ fontSize: '2.6rem', margin: '0.2rem 0' }}>
                  {currentToken.tokenNumber}
                </div>
                <div style={{ fontWeight: 600, color: 'var(--brown-900)' }}>
                  {currentToken.patientName} · {currentToken.doctorName} · <StatusBadge status={currentToken.status} />
                </div>
              </>
            ) : (
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-soft)', marginTop: '0.4rem' }}>
                No active token right now. Click "Call Next Patient" to begin.
              </div>
            )}
          </div>

          {currentToken && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const ok = updateTokenStatus(currentToken.id, 'Completed');
                  if (ok) showToast(`${currentToken.tokenNumber} completed`, 'success');
                }}
              >
                <CheckCircle2 size={16} /> Complete Token
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const ok = updateTokenStatus(currentToken.id, 'Skipped');
                  if (ok) showToast(`${currentToken.tokenNumber} skipped`, 'warning');
                }}
              >
                <SkipForward size={16} /> Skip Token
              </button>
            </div>
          )}
        </div>
      </div>

      {/* WAITING TOKEN LIST */}
      <div className="charts-grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.9rem' }}>
            Waiting Token List ({waitingList.length})
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {waitingList.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                      No waiting patients available.
                    </td>
                  </tr>
                ) : (
                  waitingList.map((tok) => (
                    <tr key={tok.id}>
                      <td style={{ fontWeight: 700, color: 'var(--green-800)' }}>{tok.tokenNumber}</td>
                      <td>{tok.patientName}</td>
                      <td style={{ textTransform: 'capitalize' }}>{tok.appointmentType}</td>
                      <td><StatusBadge status={tok.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <History size={18} color="#795548" />
            <span>Queue History ({historyList.length})</span>
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {historyList.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                      No completed or skipped tokens yet.
                    </td>
                  </tr>
                ) : (
                  historyList.map((tok) => (
                    <tr key={tok.id}>
                      <td style={{ fontWeight: 700 }}>{tok.tokenNumber}</td>
                      <td>{tok.patientName}</td>
                      <td><StatusBadge status={tok.status} /></td>
                      <td>{tok.completedAt || tok.createdAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
