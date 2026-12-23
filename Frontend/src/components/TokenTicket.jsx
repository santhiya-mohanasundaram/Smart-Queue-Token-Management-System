import React from 'react';
import { Link } from 'react-router-dom';
import { Printer, SearchCheck, PlusCircle, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from './StatusBadge';

/**
 * Printable hospital token ticket card displaying token code,
 * department, assigned doctor, counter, queue position, and estimated wait time.
 */
export function TokenTicket({ generatedToken, queueInfo, onReset }) {
  const { t, getDepartmentName } = useLanguage();

  if (!generatedToken) return null;

  return (
    <div className="token-slip print-area fade-in">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
        <div className="brand-mark" style={{ width: 48, height: 48 }}>
          <HeartHandshake size={26} />
        </div>
      </div>
      <div style={{ fontWeight: 700, color: 'var(--brown-700)', fontSize: '0.95rem' }}>
        {t.brandName}
      </div>
      <h2 style={{ color: 'var(--green-800)', marginTop: '0.25rem' }}>
        {t.register.slipTitle}
      </h2>
      <p style={{ color: 'var(--text-soft)', fontSize: '0.95rem' }}>
        {t.register.slipSubtitle}
      </p>

      <div
        style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          color: 'var(--brown-700)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginTop: '0.5rem',
        }}
      >
        {t.register.tokenNumber}
      </div>
      <div className="token-slip-code">{generatedToken.tokenNumber}</div>

      <div style={{ marginBottom: '0.75rem' }}>
        <StatusBadge
          status={generatedToken.status}
          label={t.statusPage.statuses[generatedToken.status] || generatedToken.status}
        />
      </div>

      <div className="token-detail-grid">
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.patientLabel}</div>
          <div className="token-detail-value">{generatedToken.patientName}</div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.selectedDept}</div>
          <div className="token-detail-value">
            {getDepartmentName(generatedToken.departmentId)}
          </div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.counterNo}</div>
          <div className="token-detail-value">{generatedToken.counterNumber}</div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.assignedDoctor}</div>
          <div className="token-detail-value">{generatedToken.doctorName}</div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.queuePos}</div>
          <div className="token-detail-value">
            #{queueInfo?.position || 1} ({queueInfo?.aheadCount || 0} {t.register.aheadSuffix})
          </div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.estWait}</div>
          <div className="token-detail-value">
            {queueInfo?.estimatedWaitMins ?? 10} {t.servicesSection.mins}
          </div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.statusLabel}</div>
          <div className="token-detail-value">
            {t.statusPage.statuses[generatedToken.status] || generatedToken.status}
          </div>
        </div>
        <div className="token-detail-item">
          <div className="token-detail-label">{t.register.issuedAt}</div>
          <div className="token-detail-value">{generatedToken.createdAt}</div>
        </div>
      </div>

      <div
        className="no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          justifyContent: 'center',
          marginTop: '1.5rem',
        }}
      >
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={18} />
          <span>{t.register.printBtn}</span>
        </button>
        <Link
          to={`/queue-status?token=${encodeURIComponent(generatedToken.tokenNumber)}`}
          className="btn btn-secondary"
        >
          <SearchCheck size={18} />
          <span>{t.register.checkStatusBtn}</span>
        </Link>
        {onReset && (
          <button type="button" className="btn btn-outline-brown" onClick={onReset}>
            <PlusCircle size={18} />
            <span>{t.register.generateAnotherBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
}
