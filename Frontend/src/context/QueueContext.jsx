import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  initialDepartments,
  initialDoctors,
  initialCounters,
  initialStaff,
  initialTokens,
  initialSettings,
} from '../data/initialData';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../services/storageService';

const QueueContext = createContext(null);

function formatNowTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function QueueProvider({ children }) {
  const [departments, setDepartments] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DEPARTMENTS, initialDepartments)
  );
  const [doctors, setDoctors] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DOCTORS, initialDoctors)
  );
  const [counters, setCounters] = useState(() =>
    loadFromStorage(STORAGE_KEYS.COUNTERS, initialCounters)
  );
  const [staff, setStaff] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STAFF, initialStaff)
  );
  const [tokens, setTokens] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEYS.TOKENS, initialTokens);
    return stored.map((tok) =>
      tok.status === 'Called' ? { ...tok, status: 'Serving' } : tok
    );
  });
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, initialSettings)
  );

  useEffect(() => saveToStorage(STORAGE_KEYS.DEPARTMENTS, departments), [departments]);
  useEffect(() => saveToStorage(STORAGE_KEYS.DOCTORS, doctors), [doctors]);
  useEffect(() => saveToStorage(STORAGE_KEYS.COUNTERS, counters), [counters]);
  useEffect(() => saveToStorage(STORAGE_KEYS.STAFF, staff), [staff]);
  useEffect(() => saveToStorage(STORAGE_KEYS.TOKENS, tokens), [tokens]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SETTINGS, settings), [settings]);

  const generateToken = ({ patientName, mobile, departmentId, doctorName, appointmentType }) => {
    const dept = departments.find((d) => d.id === departmentId) || departments[0];
    const deptTokens = tokens.filter((t) => t.departmentId === dept.id);
    const maxNum = deptTokens.reduce((max, t) => {
      const parts = String(t.tokenNumber).split('-');
      const num = parseInt(parts[1], 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 100);
    const nextNum = maxNum + 1;
    const counter = counters.find((c) => c.id === dept.counterId) || counters[0];

    const newToken = {
      id: `tok-${Date.now()}`,
      tokenNumber: `${dept.prefix}-${nextNum}`,
      patientName: patientName.trim(),
      mobile: mobile.trim(),
      departmentId: dept.id,
      doctorName: doctorName || 'Any Available Doctor',
      appointmentType: appointmentType || 'walkIn',
      counterNumber: counter ? counter.number : 'Counter 1',
      status: 'Waiting',
      createdAt: formatNowTime(),
      completedAt: null,
    };

    setTokens((prev) => [...prev, newToken]);
    return newToken;
  };

  const updateTokenStatus = (tokenId, newStatus) => {
    let changed = false;
    setTokens((prev) =>
      prev.map((tok) => {
        if (tok.id !== tokenId) return tok;
        // Completed and Skipped tokens are final and cannot be changed again.
        if (tok.status === 'Completed' || tok.status === 'Skipped') {
          return tok;
        }
        // Only allow valid transitions:
        // Waiting -> Serving
        // Serving -> Completed | Skipped
        const allowed =
          (tok.status === 'Waiting' && newStatus === 'Serving') ||
          (tok.status === 'Serving' && (newStatus === 'Completed' || newStatus === 'Skipped'));
        if (!allowed) return tok;
        changed = true;
        return {
          ...tok,
          status: newStatus,
          completedAt:
            newStatus === 'Completed' || newStatus === 'Skipped'
              ? formatNowTime()
              : tok.completedAt,
        };
      })
    );
    return changed;
  };

  const callNextTokenForDepartment = (departmentId) => {
    const currentlyServing = tokens.find(
      (t) => t.departmentId === departmentId && t.status === 'Serving'
    );
    if (currentlyServing) {
      return {
        token: null,
        error: `Token ${currentlyServing.tokenNumber} is currently being served. Please complete or skip it first.`,
        type: 'warning',
      };
    }

    const nextWaiting = tokens.find(
      (t) => t.departmentId === departmentId && t.status === 'Waiting'
    );

    if (!nextWaiting) {
      return {
        token: null,
        error: 'No waiting patients available.',
        type: 'warning',
      };
    }

    setTokens((prev) =>
      prev.map((tok) =>
        tok.id === nextWaiting.id && tok.status === 'Waiting'
          ? { ...tok, status: 'Serving' }
          : tok
      )
    );
    return { token: { ...nextWaiting, status: 'Serving' }, error: null };
  };

  const getTokenQueueInfo = (token) => {
    if (!token) return null;
    const dept = departments.find((d) => d.id === token.departmentId);
    const avgWait = dept ? dept.avgWaitMins : 10;
    const deptTokens = tokens.filter((t) => t.departmentId === token.departmentId);
    const currentlyServing =
      deptTokens.find((t) => t.status === 'Serving') ||
      deptTokens.find((t) => t.status === 'Called') ||
      null;

    const waitingQueue = deptTokens.filter((t) => t.status === 'Waiting');
    const idx = waitingQueue.findIndex((t) => t.id === token.id);
    const position = token.status === 'Waiting' && idx !== -1 ? idx + 1 : 0;
    const estimatedWaitMins =
      token.status === 'Waiting'
        ? Math.max(0, (position - (currentlyServing ? 0 : 1)) * avgWait)
        : 0;

    return {
      department: dept,
      currentlyServing,
      position,
      aheadCount: position > 0 ? position - 1 : 0,
      estimatedWaitMins,
    };
  };

  // Admin CRUD helpers
  const addDepartment = (dept) => {
    const id = dept.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setDepartments((prev) => [
      ...prev,
      { ...dept, id, active: true, icon: dept.icon || 'Stethoscope' },
    ]);
  };
  const updateDepartment = (id, patch) =>
    setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  const deleteDepartment = (id) =>
    setDepartments((prev) => prev.filter((d) => d.id !== id));

  const addDoctor = (doc) =>
    setDoctors((prev) => [...prev, { ...doc, id: `doc-${Date.now()}`, available: true }]);
  const updateDoctor = (id, patch) =>
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  const deleteDoctor = (id) => setDoctors((prev) => prev.filter((d) => d.id !== id));

  const addCounter = (counter) =>
    setCounters((prev) => [...prev, { ...counter, id: `C${Date.now() % 1000}` }]);
  const updateCounter = (id, patch) =>
    setCounters((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const deleteCounter = (id) => setCounters((prev) => prev.filter((c) => c.id !== id));

  const addStaffMember = (member) =>
    setStaff((prev) => [...prev, { ...member, id: `st-${Date.now()}`, status: 'Active' }]);
  const updateStaffMember = (id, patch) =>
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const deleteStaffMember = (id) => setStaff((prev) => prev.filter((s) => s.id !== id));

  const updateSettings = (patch) => setSettings((prev) => ({ ...prev, ...patch }));

  return (
    <QueueContext.Provider
      value={{
        departments,
        doctors,
        counters,
        staff,
        tokens,
        settings,
        generateToken,
        updateTokenStatus,
        callNextTokenForDepartment,
        getTokenQueueInfo,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addDoctor,
        updateDoctor,
        deleteDoctor,
        addCounter,
        updateCounter,
        deleteCounter,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        updateSettings,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue must be used within QueueProvider');
  return ctx;
}
