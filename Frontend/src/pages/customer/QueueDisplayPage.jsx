import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Monitor, RefreshCw, ArrowLeft, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useQueue } from '../../context/QueueContext';
import { StatusBadge } from '../../components/StatusBadge';

export function QueueDisplayPage() {
  const { t, getDepartmentName } = useLanguage();
  const { departments, tokens } = useQueue();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeDepartments = departments.filter((d) => d.active);
  const mainServing =
    tokens.find((tok) => tok.status === 'Called') ||
    tokens.find((tok) => tok.status === 'Serving') ||
    null;

  return (
    <section className="section fade-in" style={{ paddingTop: '2rem' }}>
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
          <Link to="/" className="btn btn-outline-brown btn-sm">
            <ArrowLeft size={16} />
            <span>{t.displayPage.backHome}</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="badge badge-serving">
              <RefreshCw size={13} />
              {t.displayPage.autoRefresh}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--brown-800)' }}>
              <Clock size={16} />
              {clock.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>

        {/* SPOTLIGHT NOW SERVING BANNER */}
        <div className="display-hero">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.16)', padding: '0.35rem 0.9rem', borderRadius: 999, fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                <Monitor size={16} />
                <span>{t.displayPage.nowServing}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', margin: 0 }}>
                {t.displayPage.title}
              </h1>
              <p style={{ margin: '0.35rem 0 0', color: '#e8f5e9' }}>{t.displayPage.subtitle}</p>
            </div>

            {mainServing ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 16, padding: '1rem 1.5rem', minWidth: 170, textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c8e6c9', letterSpacing: '0.06em' }}>
                    {t.displayPage.tokenNo}
                  </div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15 }}>
                    {mainServing.tokenNumber}
                  </div>
                </div>
                <div style={{ background: 'var(--brown-800)', borderRadius: 16, padding: '1rem 1.5rem', minWidth: 170, textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#d7ccc8', letterSpacing: '0.06em' }}>
                    {t.displayPage.counterNo}
                  </div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.9rem', fontWeight: 800, lineHeight: 1.35 }}>
                    {mainServing.counterNumber}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.14)', borderRadius: 16, padding: '1rem 1.5rem', fontWeight: 700 }}>
                {t.displayPage.noActive}
              </div>
            )}
          </div>
        </div>

        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>{t.displayPage.deptQueues}</h2>

        <div className="display-board-grid">
          {activeDepartments.map((dept) => {
            const deptTokens = tokens.filter((tok) => tok.departmentId === dept.id);
            const current =
              deptTokens.find((tok) => tok.status === 'Called') ||
              deptTokens.find((tok) => tok.status === 'Serving') ||
              null;
            const nextWaiting = deptTokens
              .filter((tok) => tok.status === 'Waiting')
              .slice(0, 3);

            return (
              <div
                key={dept.id}
                className={`display-dept-card ${current ? 'active-serving' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--brown-900)' }}>
                    {getDepartmentName(dept.id, dept.name)}
                  </h3>
                  <span className="badge badge-brown">
                    {t.displayPage.waitingCount}: {deptTokens.filter((tok) => tok.status === 'Waiting').length}
                  </span>
                </div>

                <div
                  style={{
                    background: current ? 'var(--green-50)' : 'var(--soft-grey)',
                    border: `1px solid ${current ? 'var(--green-200)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '0.9rem',
                    marginBottom: '0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brown-700)' }}>
                      {t.displayPage.nowServing}
                    </div>
                    <div className="display-token-lg" style={{ fontSize: '1.9rem', color: current ? 'var(--green-700)' : 'var(--text-soft)' }}>
                      {current ? current.tokenNumber : t.displayPage.noActive}
                    </div>
                  </div>
                  {current && (
                    <div style={{ textAlign: 'right' }}>
                      <StatusBadge
                        status={current.status}
                        label={t.statusPage.statuses[current.status] || current.status}
                      />
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--brown-800)', marginTop: '0.35rem' }}>
                        {current.counterNumber}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brown-700)', marginBottom: '0.45rem', textTransform: 'uppercase' }}>
                    {t.displayPage.nextTokens}
                  </div>
                  {nextWaiting.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {nextWaiting.map((wt) => (
                        <span key={wt.id} className="badge badge-waiting" style={{ fontSize: '0.88rem', padding: '0.3rem 0.7rem' }}>
                          {wt.tokenNumber}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.86rem', color: 'var(--text-soft)' }}>
                      {t.displayPage.noNext}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
