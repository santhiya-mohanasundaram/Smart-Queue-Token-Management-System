import React from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  SearchCheck,
  Monitor,
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useQueue } from '../../context/QueueContext';
import { ServiceIcon } from '../../components/ServiceIcon';
import heroImage from '../../assets/hospital-hero.jpg';

export function HomePage() {
  const { t, getDepartmentName, getDepartmentDesc } = useLanguage();
  const { departments, tokens } = useQueue();

  const activeDepartments = departments.filter((d) => d.active);
  const servingToken =
    tokens.find((tok) => tok.status === 'Serving') ||
    tokens.find((tok) => tok.status === 'Called') ||
    null;

  return (
    <div className="fade-in">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <CheckCircle2 size={16} />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="hero-title">
              {t.hero.titleStart} <span>{t.hero.titleHighlight}</span>
            </h1>

            <p className="hero-desc">{t.hero.description}</p>

            <div className="hero-cta-row">
              <Link to="/generate-token" className="btn btn-primary btn-lg">
                <Ticket size={20} />
                <span>{t.hero.generateBtn}</span>
              </Link>
              <Link to="/queue-status" className="btn btn-outline-brown btn-lg">
                <SearchCheck size={20} />
                <span>{t.hero.statusBtn}</span>
              </Link>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <div className="hero-metric-val">{activeDepartments.length}</div>
                <div className="hero-metric-lbl">{t.hero.metric1Lbl}</div>
              </div>
              <div className="hero-metric">
                <div className="hero-metric-val">{t.hero.metric2Val}</div>
                <div className="hero-metric-lbl">{t.hero.metric2Lbl}</div>
              </div>
              <div className="hero-metric">
                <div className="hero-metric-val">{t.hero.metric3Val}</div>
                <div className="hero-metric-lbl">{t.hero.metric3Lbl}</div>
              </div>
            </div>
          </div>

          <div className="hero-image-card">
            <img
              src={heroImage}
              alt="Verdant Care Hospital doctor welcoming a patient holding a digital token"
            />
            <Link to="/queue-display" className="hero-float-badge" style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'var(--green-100)',
                    color: 'var(--green-700)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Monitor size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green-800)', textTransform: 'uppercase' }}>
                    {t.hero.floatTitle}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--brown-900)' }}>
                    {servingToken ? `${servingToken.tokenNumber} · ${servingToken.counterNumber}` : t.displayPage.noActive}
                  </div>
                </div>
              </div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--green-700)' }}>
                {t.hero.floatSub}
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* OUR SERVICES */}
      <section id="services" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">{t.servicesSection.kicker}</span>
            <h2 className="section-title">{t.servicesSection.title}</h2>
            <p className="section-subtitle">{t.servicesSection.subtitle}</p>
          </div>

          <div className="services-grid">
            {activeDepartments.map((dept) => (
              <article key={dept.id} className="service-card">
                <div className="service-icon-wrap">
                  <ServiceIcon name={dept.icon} size={26} />
                </div>
                <h3>{getDepartmentName(dept.id, dept.name)}</h3>
                <p>{getDepartmentDesc(dept.id, dept.description)}</p>
                <div className="service-meta">
                  <span>
                    {t.servicesSection.avgWait}: {dept.avgWaitMins} {t.servicesSection.mins}
                  </span>
                  <Link
                    to={`/generate-token?dept=${dept.id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      color: 'var(--green-700)',
                      fontWeight: 700,
                    }}
                  >
                    {t.servicesSection.bookNow}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">{t.howSection.kicker}</span>
            <h2 className="section-title">{t.howSection.title}</h2>
            <p className="section-subtitle">{t.howSection.subtitle}</p>
          </div>

          <div className="steps-grid">
            {t.howSection.steps.map((step, index) => (
              <div key={step.title} className="step-card">
                <div className="step-number">{index + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">{t.contactSection.kicker}</span>
            <h2 className="section-title">{t.contactSection.title}</h2>
            <p className="section-subtitle">{t.contactSection.subtitle}</p>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <div className="contact-icon">
                <MapPin size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem' }}>{t.contactSection.addressTitle}</h3>
                <p style={{ margin: 0, color: 'var(--text-soft)', fontSize: '0.94rem' }}>
                  {t.contactSection.addressText}
                </p>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-icon">
                <Phone size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem' }}>{t.contactSection.phoneTitle}</h3>
                <p style={{ margin: 0, color: 'var(--text-soft)', fontSize: '0.94rem' }}>
                  {t.contactSection.phoneText}
                </p>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-icon">
                <Clock size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem' }}>{t.contactSection.hoursTitle}</h3>
                <p style={{ margin: 0, color: 'var(--text-soft)', fontSize: '0.94rem' }}>
                  {t.contactSection.hoursText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
