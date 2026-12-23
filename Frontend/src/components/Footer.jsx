import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, MapPin, Phone, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { t, getDepartmentName } = useLanguage();

  return (
    <footer className="footer no-print">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
              <div className="brand-mark" style={{ width: 40, height: 40 }}>
                <HeartHandshake size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{t.brandName}</h3>
                <span style={{ fontSize: '0.78rem', color: '#c8e6c9' }}>{t.brandSub}</span>
              </div>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#d7ccc8', maxWidth: '38ch' }}>
              {t.footer.about}
            </p>
          </div>

          <div>
            <h4 style={{ marginBottom: '0.8rem', fontSize: '1rem' }}>{t.footer.quickLinks}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.92rem' }}>
              <li><Link to="/">{t.nav.home}</Link></li>
              <li><Link to="/generate-token">{t.hero.generateBtn}</Link></li>
              <li><Link to="/queue-status">{t.nav.queueStatus}</Link></li>
              <li><Link to="/queue-display">{t.nav.queueDisplay}</Link></li>
              <li><Link to="/login">{t.nav.login}</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ marginBottom: '0.8rem', fontSize: '1rem' }}>{t.footer.departments}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.92rem' }}>
              <li><Link to="/generate-token?dept=general">{getDepartmentName('general')}</Link></li>
              <li><Link to="/generate-token?dept=cardiology">{getDepartmentName('cardiology')}</Link></li>
              <li><Link to="/generate-token?dept=orthopaedics">{getDepartmentName('orthopaedics')}</Link></li>
              <li><Link to="/generate-token?dept=paediatrics">{getDepartmentName('paediatrics')}</Link></li>
              <li><Link to="/generate-token?dept=pharmacy">{getDepartmentName('pharmacy')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ marginBottom: '0.8rem', fontSize: '1rem' }}>{t.footer.contact}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem', color: '#d7ccc8' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3, color: '#c8e6c9' }} />
                <span>{t.contactSection.addressText}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <Phone size={16} style={{ flexShrink: 0, marginTop: 3, color: '#c8e6c9' }} />
                <span>{t.contactSection.phoneText}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <Clock size={16} style={{ flexShrink: 0, marginTop: 3, color: '#c8e6c9' }} />
                <span>{t.contactSection.hoursText}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.footer.rights}</span>
          <span>{t.footer.edition}</span>
        </div>
      </div>
    </footer>
  );
}
