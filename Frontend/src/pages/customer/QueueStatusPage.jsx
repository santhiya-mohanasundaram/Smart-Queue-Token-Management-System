import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, AlertCircle, Monitor, Clock, Hash, BellRing } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useQueue } from '../../context/QueueContext';
import { StatusBadge } from '../../components/StatusBadge';

export function QueueStatusPage() {
  const { t, getDepartmentName } = useLanguage();
  const { tokens, getTokenQueueInfo } = useQueue();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('token') || '');
  const [selectedTokenId, setSelectedTokenId] = useState(null);
  const [error, setError] = useState('');

  const lookup = (value) => {
    const cleaned = value.trim().toUpperCase();
    if (!cleaned) {
      setError(t.statusPage.emptyError);
      setSelectedTokenId(null);
      return;
    }
    const found = tokens.find((tok) => tok.tokenNumber.toUpperCase() === cleaned);
    if (!found) {
      setError(t.statusPage.notFound);
      setSelectedTokenId(null);
      return;
    }
    setError('');
    setSelectedTokenId(found.id);
  };

  useEffect(() => {
    const paramToken = searchParams.get('token');
    if (paramToken) {
      setQuery(paramToken);
      lookup(paramToken);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    lookup(query);
  };

  const activeToken = tokens.find((tok) => tok.id === selectedTokenId) || null;
  const info = activeToken ? getTokenQueueInfo(activeToken) : null;
  const sampleActiveTokens = tokens
    .filter((tok) => tok.status !== 'Completed')
    .slice(0, 6);

  return (
    <section className="section fade-in">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="section-header">
          <span className="section-kicker">{t.statusPage.kicker}</span>
          <h1 className="section-title">{t.statusPage.title}</h1>
          <p className="section-subtitle">{t.statusPage.subtitle}</p>
        </div>

        <div className="card card-elevated" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 260px' }}>
              <label htmlFor="tokenLookup" className="form-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
                {t.statusPage.inputLabel}
              </label>
              <input
                id="tokenLookup"
                type="text"
                className={`form-control ${error ? 'is-invalid' : ''}`}
                placeholder={t.statusPage.inputPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              <Search size={18} />
              <span>{t.statusPage.checkBtn}</span>
            </button>
          </form>

          {error && (
            <div className="form-error" style={{ marginTop: '0.75rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brown-700)', marginBottom: '0.6rem' }}>
              {t.statusPage.recentTitle}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {sampleActiveTokens.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    setQuery(tok.tokenNumber);
                    lookup(tok.tokenNumber);
                  }}
                >
                  {tok.tokenNumber}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeToken && info && (
          <div className="card card-elevated fade-in" style={{ border: '2px solid var(--green-700)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--brown-700)', textTransform: 'uppercase' }}>
                  {t.statusPage.tokenNumber}
                </div>
                <div className="display-token-lg">{activeToken.tokenNumber}</div>
              </div>
              <StatusBadge
                status={activeToken.status}
                label={t.statusPage.statuses[activeToken.status] || activeToken.status}
              />
            </div>

            {activeToken.status === 'Called' && (
              <div className="card-brown-tint" style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', display: 'flex', gap: '0.6rem', alignItems: 'center', fontWeight: 700, color: 'var(--brown-900)' }}>
                <BellRing size={20} color="#795548" />
                <span>{t.statusPage.callingNowNote}</span>
              </div>
            )}

            {activeToken.status === 'Serving' && (
              <div className="card-green-tint" style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontWeight: 700, color: 'var(--green-900)' }}>
                {t.statusPage.servingNowNote}
              </div>
            )}

            {activeToken.status === 'Waiting' && info.position === 1 && (
              <div className="card-green-tint" style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontWeight: 700, color: 'var(--green-900)' }}>
                {t.statusPage.nextInLine}
              </div>
            )}

            {activeToken.status === 'Completed' && (
              <div className="card-brown-tint" style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontWeight: 600, color: 'var(--brown-800)' }}>
                {t.statusPage.completedNote}
              </div>
            )}

            {activeToken.status === 'Skipped' && (
              <div style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', background: 'var(--status-skipped-bg)', color: 'var(--status-skipped-text)', fontWeight: 600 }}>
                {t.statusPage.skippedNote}
              </div>
            )}

            <div className="token-detail-grid" style={{ marginTop: 0 }}>
              <div className="token-detail-item">
                <div className="token-detail-label">{t.statusPage.department}</div>
                <div className="token-detail-value">
                  {getDepartmentName(activeToken.departmentId)}
                </div>
              </div>
              <div className="token-detail-item">
                <div className="token-detail-label">{t.statusPage.counter}</div>
                <div className="token-detail-value">{activeToken.counterNumber}</div>
              </div>
              <div className="token-detail-item">
                <div className="token-detail-label">
                  <Hash size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {t.statusPage.position}
                </div>
                <div className="token-detail-value">
                  {activeToken.status === 'Waiting' ? `#${info.position}` : '—'}
                </div>
              </div>
              <div className="token-detail-item">
                <div className="token-detail-label">{t.statusPage.nowServing}</div>
                <div className="token-detail-value" style={{ color: 'var(--green-700)' }}>
                  {info.currentlyServing ? info.currentlyServing.tokenNumber : t.displayPage.noActive}
                </div>
              </div>
              <div className="token-detail-item">
                <div className="token-detail-label">
                  <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {t.statusPage.estWait}
                </div>
                <div className="token-detail-value">
                  {activeToken.status === 'Waiting'
                    ? `${info.estimatedWaitMins} ${t.servicesSection.mins}`
                    : '—'}
                </div>
              </div>
              <div className="token-detail-item">
                <div className="token-detail-label">{t.statusPage.doctor}</div>
                <div className="token-detail-value">{activeToken.doctorName}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <Link to="/queue-display" className="btn btn-outline-green">
                <Monitor size={18} />
                <span>{t.nav.queueDisplay}</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
