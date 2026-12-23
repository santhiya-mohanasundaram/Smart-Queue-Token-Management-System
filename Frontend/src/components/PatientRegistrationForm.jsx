import React, { useState } from 'react';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Standalone patient registration form with field-level validation
 * for name, age, phone number, gender, and preferred department.
 */
export function PatientRegistrationForm({ departments = [], initialDepartmentId = '', onSubmit }) {
  const { t, getDepartmentName } = useLanguage();
  const [form, setForm] = useState({
    patientName: '',
    age: '',
    phone: '',
    gender: 'Female',
    departmentId: initialDepartmentId || (departments[0]?.id ?? ''),
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.patientName.trim() || form.patientName.trim().length < 2) {
      next.patientName = 'Please enter a valid patient name.';
    }
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      next.age = 'Please enter a valid age between 0 and 120.';
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) {
      next.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!form.departmentId) {
      next.departmentId = 'Please select a department.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit?.(form);
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="regName" className="form-label">{t.register.fullName}</label>
        <input
          id="regName"
          type="text"
          className={`form-control ${errors.patientName ? 'is-invalid' : ''}`}
          value={form.patientName}
          onChange={handleChange('patientName')}
          placeholder={t.register.fullNamePlaceholder}
        />
        {errors.patientName && (
          <div className="form-error">
            <AlertCircle size={14} /> <span>{errors.patientName}</span>
          </div>
        )}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="regAge" className="form-label">{t.register.age}</label>
          <input
            id="regAge"
            type="number"
            min="0"
            max="120"
            className={`form-control ${errors.age ? 'is-invalid' : ''}`}
            value={form.age}
            onChange={handleChange('age')}
          />
          {errors.age && (
            <div className="form-error">
              <AlertCircle size={14} /> <span>{errors.age}</span>
            </div>
          )}
        </div>
        <div className="form-group">
          <label htmlFor="regGender" className="form-label">{t.register.gender}</label>
          <select
            id="regGender"
            className="form-control"
            value={form.gender}
            onChange={handleChange('gender')}
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="regPhone" className="form-label">{t.register.phone}</label>
        <input
          id="regPhone"
          type="tel"
          className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
          value={form.phone}
          onChange={handleChange('phone')}
          placeholder="9876543210"
        />
        {errors.phone && (
          <div className="form-error">
            <AlertCircle size={14} /> <span>{errors.phone}</span>
          </div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="regDept" className="form-label">{t.register.department}</label>
        <select
          id="regDept"
          className={`form-control ${errors.departmentId ? 'is-invalid' : ''}`}
          value={form.departmentId}
          onChange={handleChange('departmentId')}
        >
          <option value="">Select department</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {getDepartmentName(dept.id)}
            </option>
          ))}
        </select>
        {errors.departmentId && (
          <div className="form-error">
            <AlertCircle size={14} /> <span>{errors.departmentId}</span>
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
        <UserPlus size={18} />
        <span>{t.register.submitBtn}</span>
      </button>
    </form>
  );
}
