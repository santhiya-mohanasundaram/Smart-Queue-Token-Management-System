import React from 'react';
import {
  Users,
  Ticket,
  Clock,
  Activity,
  CheckCircle2,
  MonitorSpeaker,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useQueue } from '../../context/QueueContext';
import { waitingTimeTrend } from '../../data/initialData';
import { StatusBadge } from '../../components/StatusBadge';

const PIE_COLORS = ['#a1887f', '#795548', '#2e7d32', '#1b5e20', '#c8e6c9'];

export function AdminDashboard() {
  const { departments, counters, tokens } = useQueue();

  const uniquePatients = new Set(tokens.map((t) => `${t.patientName}-${t.mobile}`)).size;
  const todaysTokens = tokens.length;
  const waitingCount = tokens.filter((t) => t.status === 'Waiting').length;
  const servingCount = tokens.filter(
    (t) => t.status === 'Serving' || t.status === 'Called'
  ).length;
  const completedCount = tokens.filter((t) => t.status === 'Completed').length;
  const availableCounters = counters.filter((c) => c.status === 'Available').length;

  const tokensByDept = departments.map((d) => ({
    name: d.name.length > 12 ? `${d.name.slice(0, 12)}…` : d.name,
    tokens: tokens.filter((t) => t.departmentId === d.id).length,
    waiting: tokens.filter((t) => t.departmentId === d.id && t.status === 'Waiting').length,
  }));

  const statusData = [
    { name: 'Waiting', value: waitingCount },
    { name: 'Called', value: tokens.filter((t) => t.status === 'Called').length },
    { name: 'Serving', value: tokens.filter((t) => t.status === 'Serving').length },
    { name: 'Completed', value: completedCount },
    { name: 'Skipped', value: tokens.filter((t) => t.status === 'Skipped').length },
  ].filter((item) => item.value > 0);

  const recentTokens = [...tokens].reverse().slice(0, 6);

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.2rem' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>
            Live hospital queue metrics, department load, and recent token activity.
          </p>
        </div>
      </div>

      {/* 6 REQUIRED STATISTICS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Patients</div>
            <div className="stat-value">{uniquePatients}</div>
          </div>
          <div className="stat-icon green">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Today's Tokens</div>
            <div className="stat-value">{todaysTokens}</div>
          </div>
          <div className="stat-icon brown">
            <Ticket size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Currently Waiting</div>
            <div className="stat-value">{waitingCount}</div>
          </div>
          <div className="stat-icon brown">
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Currently Serving</div>
            <div className="stat-value">{servingCount}</div>
          </div>
          <div className="stat-icon green">
            <Activity size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completed Tokens</div>
            <div className="stat-value">{completedCount}</div>
          </div>
          <div className="stat-icon green">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Available Counters</div>
            <div className="stat-value">
              {availableCounters}/{counters.length}
            </div>
          </div>
          <div className="stat-icon brown">
            <MonitorSpeaker size={24} />
          </div>
        </div>
      </div>

      {/* CHARTS — GREEN & BROWN ONLY */}
      <div className="charts-grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Tokens by Department</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={tokensByDept}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5d4037' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#5d4037' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid #d7ccc8' }}
                />
                <Legend />
                <Bar dataKey="tokens" name="Total Tokens" fill="#2e7d32" radius={[6, 6, 0, 0]} />
                <Bar dataKey="waiting" name="Waiting" fill="#795548" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Average Waiting Time Trend (Mins)</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={waitingTimeTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#5d4037' }} />
                <YAxis tick={{ fontSize: 12, fill: '#5d4037' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid #d7ccc8' }}
                />
                <Area
                  type="monotone"
                  dataKey="avgWait"
                  name="Avg Wait (min)"
                  stroke="#2e7d32"
                  fill="#e8f5e9"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Token Status Distribution</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Recent Tokens</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Counter</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTokens.map((tok) => (
                  <tr key={tok.id}>
                    <td style={{ fontWeight: 700, color: 'var(--green-800)' }}>{tok.tokenNumber}</td>
                    <td>{tok.patientName}</td>
                    <td>{tok.counterNumber}</td>
                    <td><StatusBadge status={tok.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
