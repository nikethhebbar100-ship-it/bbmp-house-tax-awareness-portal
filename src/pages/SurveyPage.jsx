import React, { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const INITIAL_FORM = {
  awareness: '',
  payment_knowledge: '',
  online_payment_experience: '',
  preferred_payment_method: '',
  due_date_awareness: '',
  penalty_awareness: '',
  difficulties: '',
  additional_feedback: '',
  interested_in_learning: ''
};

const DIFFICULTY_OPTIONS = [
  'No difficulty faced',
  'Difficulty finding Property ID / Assessment Number',
  'Unfamiliar with online payment websites or apps',
  'Fear of failed transactions or payment errors',
  'Lack of awareness about due dates and rules',
  'Language or navigation complexity on portals',
  'Prefer assisted/in-person help',
  'Other (specified below)'
];

function RadioQuestion({ label, name, options, value, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label} <span style={{ color: 'var(--red-700)' }}>*</span>
      </label>
      <div className="radio-group">
        {options.map((opt) => (
          <label key={opt} className={`radio-option ${value === opt ? 'selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={opt}
              checked={value === opt}
              onChange={(e) => onChange(name, e.target.value)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function SurveyPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function updateField(field, val) {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (error) setError('');
  }

  function validateForm() {
    if (!form.awareness) return 'Please answer Question 1 (awareness of house/property tax).';
    if (!form.payment_knowledge) return 'Please answer Question 2 (knowing how to pay house tax).';
    if (!form.online_payment_experience)
      return 'Please answer Question 3 (ever paid house tax online).';
    if (!form.preferred_payment_method)
      return 'Please answer Question 4 (preferred payment method).';
    if (!form.due_date_awareness) return 'Please answer Question 5 (due date awareness).';
    if (!form.penalty_awareness) return 'Please answer Question 6 (late penalty awareness).';
    if (!form.difficulties) return 'Please select an option for Question 7 (difficulties faced).';
    if (!form.interested_in_learning)
      return 'Please answer Question 8 (learning more about digital payment methods).';
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError('Database is not configured. Connect Supabase environment variables to submit.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertErr } = await supabase.from('survey_responses').insert([
        {
          awareness: form.awareness,
          payment_knowledge: form.payment_knowledge,
          online_payment_experience: form.online_payment_experience,
          preferred_payment_method: form.preferred_payment_method,
          due_date_awareness: form.due_date_awareness,
          penalty_awareness: form.penalty_awareness,
          difficulties: form.difficulties,
          additional_feedback: form.additional_feedback.trim(),
          interested_in_learning: form.interested_in_learning
        }
      ]);

      if (insertErr) throw insertErr;

      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || 'Unable to save your survey response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>House Tax Awareness Gap Survey</h1>
          <p>
            Help RNSIT Semester III ECE students measure resident awareness of property tax rules
            and digital payment adoption.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="alert alert-info">
            <strong>Community Survey:</strong> All responses are stored directly in Supabase for
            our academic Tax Awareness Gap Survey analysis. No personal contact details are
            collected.
          </div>

          {submitted && (
            <div className="alert alert-success" role="status">
              <strong>Thank you! Your survey response has been saved to Supabase.</strong> Your
              feedback contributes directly to our RNSIT Community Project research on digital tax
              awareness.
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="card" noValidate>
            <RadioQuestion
              label="1. Are you aware of house/property tax?"
              name="awareness"
              options={['Yes', 'No', 'Somewhat']}
              value={form.awareness}
              onChange={updateField}
            />

            <RadioQuestion
              label="2. Do you know how to pay house tax?"
              name="payment_knowledge"
              options={['Yes', 'No']}
              value={form.payment_knowledge}
              onChange={updateField}
            />

            <RadioQuestion
              label="3. Have you ever paid house tax online?"
              name="online_payment_experience"
              options={['Yes', 'No']}
              value={form.online_payment_experience}
              onChange={updateField}
            />

            <RadioQuestion
              label="4. Which payment method do you prefer?"
              name="preferred_payment_method"
              options={['Online', 'Offline']}
              value={form.preferred_payment_method}
              onChange={updateField}
            />

            <RadioQuestion
              label="5. Do you know the due dates for house tax payment?"
              name="due_date_awareness"
              options={['Yes', 'No', 'Not Sure']}
              value={form.due_date_awareness}
              onChange={updateField}
            />

            <RadioQuestion
              label="6. Are you aware of penalties for late payment?"
              name="penalty_awareness"
              options={['Yes', 'No']}
              value={form.penalty_awareness}
              onChange={updateField}
            />

            <div className="form-group">
              <label htmlFor="difficulties" className="form-label">
                7. What difficulties do you face while paying house tax?{' '}
                <span style={{ color: 'var(--red-700)' }}>*</span>
              </label>
              <select
                id="difficulties"
                className="form-select"
                value={form.difficulties}
                onChange={(e) => updateField('difficulties', e.target.value)}
              >
                <option value="">-- Select primary difficulty --</option>
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="additional_feedback" className="form-label">
                Additional Feedback or Suggestions (Optional)
              </label>
              <textarea
                id="additional_feedback"
                rows={3}
                className="form-textarea"
                placeholder="Share any specific challenge or suggestion for improving digital house tax awareness..."
                value={form.additional_feedback}
                onChange={(e) => updateField('additional_feedback', e.target.value)}
              />
            </div>

            <RadioQuestion
              label="8. Would you like to learn more about digital tax payment methods?"
              name="interested_in_learning"
              options={['Yes', 'No', 'Maybe']}
              value={form.interested_in_learning}
              onChange={updateField}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting Survey...' : 'Submit Survey'}
              </button>
              {submitting && (
                <span className="spinner-wrap">
                  <span className="spinner" />
                  <span>Saving response to Supabase...</span>
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
