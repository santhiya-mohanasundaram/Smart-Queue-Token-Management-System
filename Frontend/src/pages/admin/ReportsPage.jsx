import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { useQueue } from '../../context/QueueContext';
import { waitingTimeTrend } from '../../data/initialData';

/* ==================== REPORTS & ANALYTICS ==================== */export function AdminReports() {
  const { departments } = useQueue();
  const deptWaitData = departments.map((d) => ({
    name: d.prefix,
    fullName: d.name,
    avgWait: d.avgWaitMins,
    target: 12,
  }));

  return (
    <div className="fade-in">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>Waiting Time Reports</h1>
          <p style={{ color: 'var(--text-soft)', margin: 0 }}>Analyze hourly queue traffic and department wait-time benchmarks.</p>
        </div>
      </div>

      <div className="charts-grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Department Avg. Wait vs Target (mins)</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={deptWaitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" />
                <XAxis dataKey="name" tick={{ fill: '#5d4037', fontSize: 12 }} />
                <YAxis tick={{ fill: '#5d4037', fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgWait" name="Avg Wait (min)" fill="#2e7d32" radius={[6, 6, 0, 0]} />
                <Bar dataKey="target" name="Target (min)" fill="#a1887f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Hourly Token Volume</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={waitingTimeTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" />
                <XAxis dataKey="hour" tick={{ fill: '#5d4037', fontSize: 12 }} />
                <YAxis tick={{ fill: '#5d4037', fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="tokens" name="Tokens Issued" stroke="#795548" strokeWidth={2.5} />
                <Line type="monotone" dataKey="avgWait" name="Avg Wait (min)" stroke="#2e7d32" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

