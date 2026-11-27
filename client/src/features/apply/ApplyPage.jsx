import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import StepIndicator from '../../components/StepIndicator.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import Step1Personal from './steps/Step1Personal.jsx';
import Step2Background from './steps/Step2Background.jsx';
import Step3Terms from './steps/Step3Terms.jsx';
import ReviewStep from './steps/ReviewStep.jsx';
import { submitApplication } from '../../api/http.js';

import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '@ipa/shared';

function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export default function ApplyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    country: 'India',
    termsVersion: CURRENT_TERMS_VERSION,
    privacyVersion: CURRENT_PRIVACY_VERSION
  });
  const [files, setFiles] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Idempotency key — stays the same across retries; resets if user goes back and edits
  const idempotencyKey = useRef(generateUUID());

  const clearError = useCallback(() => {
    setSubmitError(null);
    setFormData(prev => {
      if (prev.__photoError || prev.__sigError) {
        return { ...prev, __photoError: '', __sigError: '' };
      }
      return prev;
    });
  }, []);

  const setFile = useCallback((kind, file) => {
    setFiles(prev => ({ ...prev, [kind]: file }));
    // Reset idempotency key when files change
    idempotencyKey.current = generateUUID();
    // Clear submission error and file-specific errors
    setSubmitError(null);
    setFormData(prev => ({
      ...prev,
      [kind === 'photo' ? '__photoError' : '__sigError']: ''
    }));
  }, []);

  function handleStep1Next(values) {
    // Guard: photo and signature required
    if (!files.photo) {
      setFormData(prev => ({ ...prev, ...values, __photoError: 'Photograph is required' }));
      setSubmitError({
        title: 'Photograph Required',
        message: 'Please upload a recent passport-style photograph before continuing.'
      });
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    if (!files.signature) {
      setFormData(prev => ({ ...prev, ...values, __sigError: 'Signature image is required' }));
      setSubmitError({
        title: 'Signature Required',
        message: 'Please upload an image of your signature before continuing.'
      });
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    setFormData(prev => ({ ...prev, ...values, __photoError: '', __sigError: '' }));
    setSubmitError(null);
    setStep(2);
    window.scrollTo(0, 0);
  }

  // Attach setFile helper so Step1 can call it
  handleStep1Next.__setFile = setFile;

  function handleStep2Next(values) {
    setFormData(prev => ({ ...prev, ...values }));
    setSubmitError(null);
    setStep(3);
    window.scrollTo(0, 0);
  }

  function handleStep3Next(values) {
    setFormData(prev => ({ ...prev, ...values }));
    setSubmitError(null);
    setStep(4);
    window.scrollTo(0, 0);
  }

  async function handleSubmit() {
    setLoading(true);
    setSubmitError(null);

    try {
      const payload = new FormData();
      // Strip internal helper keys before sending
      const { __photoError, __sigError, ...cleanData } = formData;
      payload.append('data', JSON.stringify(cleanData));
      payload.append('photo', files.photo);
      payload.append('signature', files.signature);

      const result = await submitApplication(payload, idempotencyKey.current);
      navigate('/apply/success', { state: { srNo: result.srNo } });
    } catch (err) {
      console.error('Submission failed:', err.message, err.fields);
      let title = 'Application Submission Failed';
      let message = err.message || 'The server encountered an error while processing your application.';
      let details = [];

      if (err.code === 'VERSION_CHANGED') {
        title = 'Terms & Conditions Updated';
        message = 'The membership terms or privacy notice have been updated. Please refresh the page and review them again.';
      } else if (err.code === 'TOO_MANY_REQUESTS') {
        title = 'Submission Limit Exceeded';
        message = 'Too many applications have been submitted from this network. Please wait a few minutes before trying again.';
      } else if (err.fields?.length) {
        title = 'Please Correct the Following Fields';
        message = 'The server reported validation issues with your application:';
        details = err.fields.map(f => `${f.field ? `${f.field}: ` : ''}${f.message}`);
        // Send back to step 1 to fix
        setStep(1);
      } else if (err.status === 502 || err.message?.includes('Storage') || err.message?.includes('Access Key') || err.message?.includes('fetch')) {
        title = 'Storage / File Upload Unavailable';
        message = err.message || 'Unable to store uploaded documents. Please try again or contact support.';
      }

      setSubmitError({ title, message, details });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    setSubmitError(null);
    setStep(s => s - 1);
    window.scrollTo(0, 0);
  }

  return (
    <div className="page">
      <SiteHeader />
      {step <= 3 && <StepIndicator current={step} />}

      {/* Render top error banner on Steps 1, 2, and 3 if an error occurred */}
      {step < 4 && submitError && (
        <div style={{ maxWidth: '800px', margin: '0 auto 1.25rem', width: '100%' }}>
          <ErrorAlert
            error={submitError}
            onDismiss={() => setSubmitError(null)}
          />
        </div>
      )}

      {step === 1 && (
        <Step1Personal
          data={formData}
          files={files}
          onNext={handleStep1Next}
          onClearError={clearError}
        />
      )}
      {step === 2 && (
        <Step2Background
          data={formData}
          onBack={() => { setSubmitError(null); setStep(1); window.scrollTo(0, 0); }}
          onNext={handleStep2Next}
          onClearError={clearError}
        />
      )}
      {step === 3 && (
        <Step3Terms
          data={formData}
          onBack={goBack}
          onNext={handleStep3Next}
          onClearError={clearError}
        />
      )}
      {step === 4 && (
        <ReviewStep
          data={formData}
          files={files}
          onBack={goBack}
          onSubmit={handleSubmit}
          loading={loading}
          error={submitError}
          onDismissError={() => setSubmitError(null)}
        />
      )}
    </div>
  );
}
