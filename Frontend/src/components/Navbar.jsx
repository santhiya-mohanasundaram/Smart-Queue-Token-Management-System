import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { HeartHandshake, Globe, Menu, X, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="navbar no-print">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <div className="brand-mark" aria-hidden="true">
            <HeartHandshake size={24} />
          </div>
          <div className="brand-text">
            <span className="brand-name">{t.brandName}</span>
            <span className="brand-sub">{t.brandSub}</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.home}
          </NavLink>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            onClick={() => scrollToSection('services')}
          >
            {t.nav.services}
          </button>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            onClick={() => scrollToSection('how-it-works')}
          >
            {t.nav.howItWorks}
          </button>
          <NavLink
            to="/queue-status"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.queueStatus}
          </NavLink>
          <NavLink
            to="/queue-display"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.queueDisplay}
          </NavLink>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            onClick={() => scrollToSection('contact')}
          >
            {t.nav.contact}
          </button>
        </nav>

        <div className="nav-actions">
          <label className="lang-select-wrap" aria-label="Select Language">
            <Globe size={16} color="#2e7d32" />
            <select
              className="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
            </select>
          </label>

          <Link to="/login" className="btn btn-secondary btn-sm login-nav-btn">
            <ShieldCheck size={16} />
            <span>{t.nav.login}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {t.nav.home}
          </NavLink>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => scrollToSection('services')}
          >
            {t.nav.services}
          </button>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => scrollToSection('how-it-works')}
          >
            {t.nav.howItWorks}
          </button>
          <NavLink
            to="/generate-token"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {t.hero.generateBtn}
          </NavLink>
          <NavLink
            to="/queue-status"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {t.nav.queueStatus}
          </NavLink>
          <NavLink
            to="/queue-display"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {t.nav.queueDisplay}
          </NavLink>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => scrollToSection('contact')}
          >
            {t.nav.contact}
          </button>
          <Link
            to="/login"
            className="btn btn-secondary"
            style={{ marginTop: '0.5rem' }}
            onClick={() => setMobileOpen(false)}
          >
            <ShieldCheck size={17} />
            <span>{t.nav.login}</span>
          </Link>
        </div>
      )}
    </header>
  );
}
