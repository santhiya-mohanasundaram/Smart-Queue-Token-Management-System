import React, { useEffect } from 'react';
import { BellRing, X, Volume2 } from 'lucide-react';

/**
 * Prominent visual banner alert triggered when the next patient token is called,
 * with optional Web Speech API announcement fallback.
 */
export function NextPatientAlert({ token, counterNumber, onDismiss, announce = false }) {
  useEffect(() => {
    if (!announce || !token?.tokenNumber || typeof window === 'undefined') return;
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        `Token ${token.tokenNumber}, please proceed to ${counterNumber || token.counterNumber}.`
      );
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(msg);
    }
  }, [announce, token?.tokenNumber, token?.counterNumber, counterNumber]);

  if (!token) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="card fade-in"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        background: 'var(--green-50, #edf7f1)',
        border: '2px solid var(--green-600, #2f7a53)',
        marginBottom: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div className="stat-icon green">
          <BellRing size={22} />
        </div>
        <div>
          <div style={{ fontWeight: 800, color: 'var(--green-800)', fontSize: '1.05rem' }}>
            Now Calling: {token.tokenNumber}
          </div>
          <div style={{ fontSize: '0.92rem', color: 'var(--text-soft)' }}>
            {token.patientName ? `${token.patientName} — ` : ''}
            Proceed to <strong>{counterNumber || token.counterNumber}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {announce && <Volume2 size={18} color="var(--green-700)" aria-hidden="true" />}
        {onDismiss && (
          <button
            type="button"
            className="btn btn-outline-brown"
            onClick={onDismiss}
            aria-label="Dismiss next patient alert"
            style={{ padding: '0.35rem 0.5rem' }}
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
