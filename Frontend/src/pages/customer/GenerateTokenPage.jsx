import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Ticket,
  Printer,
  SearchCheck,
  PlusCircle,
  AlertCircle,
  HeartHandshake,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useQueue } from '../../context/QueueContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';

export function GenerateTokenPage() {
  const { t, getDepartmentName } = useLanguage();
  const { departments, doctors, generateToken, getTokenQueueInfo } = useQueue();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const activeDepartments = departments.filter((d) => d.active);

  const [form, setForm] = useState({
    patientName: '',
    mobile: '',
    departmentId: searchParams.get('dept') || '',
    doctorName: '',
    appointmentType: 'walkIn',
  });
  const [errors, setErrors] = useState({});
  const [generatedToken, setGeneratedToken] = useState(null);

  useEffect(() => {
    const deptParam = searchParams.get('dept');
    if (deptParam && activeDepartments.some((d) => d.id === deptParam)) {
      setForm((prev) => ({ ...prev, departmentId: deptParam, doctorName: '' }));
    }
  }, [searchParams]);

  const availableDoctors = doctors.filter(
    (doc) => doc.available && doc.departmentId === form.departmentId
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'departmentId' ? { doctorName: '' } : {}),
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.patientName.trim()) {
      next.patientName = t.register.errors.nameRequired;
    } else if (form.patientName.trim().length < 2) {
      next.patientName = t.register.errors.nameShort;
    }
    const digits = form.mobile.replace(/\D/g, '');
    if (!digits) {
      next.mobile = t.register.errors.mobileRequired;
    } else if (!/^[6-9]\d{9}$/.test(digits)) {
      next.mobile = t.register.errors.mobileInvalid;
    }
    if (!form.departmentId) {
      next.departmentId = t.register.errors.departmentRequired;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const newTok = generateToken({
      patientName: form.patientName,
      mobile: form.mobile.replace(/\D/g, ''),
      departmentId: form.departmentId,
      doctorName: form.doctorName || t.register.anyDoctor,
      appointmentType: form.appointmentType,
    });
    setGeneratedToken(newTok);
    showToast(t.register.successToast, 'success');
  };

  const handleReset = () => {
    setGeneratedToken(null);
    setForm({
      patientName: '',
      mobile: '',
      departmentId: '',
      doctorName: '',
      appointmentType: 'walkIn',
    });
    setErrors({});
  };

  const queueInfo = generatedToken ? getTokenQueueInfo(generatedToken) : null;

  return (
    <section className="section fade-in">
      <div className="container" style={{ maxWidth: 760 }}>
        {!generatedToken ? (
          <>
            <div className="section-header no-print">
              <span className="section-kicker">{t.register.kicker}</span>
              <h1 className="section-title">{t.register.title}</h1>
              <p className="section-subtitle">{t.register.subtitle}</p>
            </div>

            <div className="card card-elevated">
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="patientName" className="form-label">
                      {t.register.patientName} <span className="required">*</span>
                    </label>
                    <input
                      id="patientName"
                      type="text"
                      className={`form-control ${errors.patientName ? 'is-invalid' : ''}`}
                      placeholder={t.register.patientNamePlaceholder}
                      value={form.patientName}
                      onChange={(e) => handleChange('patientName', e.target.value)}
                    />
                    {errors.patientName && (
                      <span className="form-error">
                        <AlertCircle size={14} />
                        {errors.patientName}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="mobileNumber" className="form-label">
                      {t.register.mobileNumber} <span className="required">*</span>
                    </label>
                    <input
                      id="mobileNumber"
                      type="tel"
                      maxLength={10}
                      className={`form-control ${errors.mobile ? 'is-invalid' : ''}`}
                      placeholder={t.register.mobilePlaceholder}
                      value={form.mobile}
                      onChange={(e) => handleChange('mobile', e.target.value.replace(/\D/g, ''))}
                    />
                    {errors.mobile && (
                      <span className="form-error">
                        <AlertCircle size={14} />
                        {errors.mobile}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="departmentId" className="form-label">
                      {t.register.department} <span className="required">*</span>
                    </label>
                    <select
                      id="departmentId"
                      className={`form-control ${errors.departmentId ? 'is-invalid' : ''}`}
                      value={form.departmentId}
                      onChange={(e) => handleChange('departmentId', e.target.value)}
                    >
                      <option value="">{t.register.departmentPlaceholder}</option>
                      {activeDepartments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {getDepartmentName(dept.id, dept.name)}
                        </option>
                      ))}
                    </select>
                    {errors.departmentId && (
                      <span className="form-error">
                        <AlertCircle size={14} />
                        {errors.departmentId}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="doctorName" className="form-label">
                      {t.register.doctor}
                    </label>
                    <select
                      id="doctorName"
                      className="form-control"
                      value={form.doctorName}
                      onChange={(e) => handleChange('doctorName', e.target.value)}
                      disabled={!form.departmentId}
                    >
                      <option value="">{t.register.anyDoctor}</option>
                      {availableDoctors.map((doc) => (
                        <option key={doc.id} value={doc.name}>
                          {doc.name} ({doc.room})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="appointmentType" className="form-label">
                    {t.register.appointmentType}
                  </label>
                  <select
                    id="appointmentType"
                    className="form-control"
                    value={form.appointmentType}
                    onChange={(e) => handleChange('appointmentType', e.target.value)}
                  >
                    <option value="walkIn">{t.register.types.walkIn}</option>
                    <option value="followUp">{t.register.types.followUp}</option>
                    <option value="senior">{t.register.types.senior}</option>
                    <option value="emergency">{t.register.types.emergency}</option>
                  </select>
                </div>

                <div
                  className="card-green-tint"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '0.85rem 1rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    fontSize: '0.9rem',
                    color: 'var(--green-900)',
                  }}
                >
                  <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{t.register.elderNote}</span>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                  <Ticket size={20} />
                  <span>{t.register.submitBtn}</span>
                </button>
              </form>
            </div>
          </>
        ) : (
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

            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brown-700)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.5rem' }}>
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

            <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '1.5rem' }}>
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
              <button type="button" className="btn btn-outline-brown" onClick={handleReset}>
                <PlusCircle size={18} />
                <span>{t.register.generateAnotherBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
