import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import StepIndicator from '../../components/StepIndicator.jsx';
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
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  // Idempotency key — stays the same across retries; resets if user goes back and edits
  const idempotencyKey = useRef(generateUUID());

  const setFile = useCallback((kind, file) => {
    setFiles(prev => ({ ...prev, [kind]: file }));
    // Reset idempotency key when files change
    idempotencyKey.current = generateUUID();
  }, []);

  function handleStep1Next(values) {
    // Guard: photo and signature required
    if (!files.photo) {
      setFormData(prev => ({ ...prev, ...values, __photoError: 'Photograph is required' }));
      return;
    }
    if (!files.signature) {
      setFormData(prev => ({ ...prev, ...values, __sigError: 'Signature image is required' }));
      return;
    }
    setFormData(prev => ({ ...prev, ...values, __photoError: '', __sigError: '' }));
    setStep(2);
    window.scrollTo(0, 0);
  }

  // Attach setFile helper so Step1 can call it
  handleStep1Next.__setFile = setFile;

  function handleStep2Next(values) {
    setFormData(prev => ({ ...prev, ...values }));
    setStep(3);
    window.scrollTo(0, 0);
  }

  function handleStep3Next(values) {
    setFormData(prev => ({ ...prev, ...values }));
    setStep(4);
    window.scrollTo(0, 0);
  }

  async function handleSubmit() {
    setLoading(true);
    setSubmitError('');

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
      if (err.code === 'VERSION_CHANGED') {
        setSubmitError('The terms or privacy notice have been updated. Please reload the page and review them again.');
      } else if (err.fields?.length) {
        const fieldErrors = err.fields.map(f => `${f.field}: ${f.message}`).join('; ');
        setSubmitError(`Please correct these errors: ${fieldErrors}`);
        // Send back to step 1 to fix
        setStep(1);
      } else {
        setSubmitError(err.message || 'Submission failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    setStep(s => s - 1);
    window.scrollTo(0, 0);
  }

  return (
    <div className="page">
      <SiteHeader />
      {step <= 3 && <StepIndicator current={step} />}

      {step === 1 && (
        <Step1Personal
          data={formData}
          files={files}
          onNext={handleStep1Next}
        />
      )}
      {step === 2 && (
        <Step2Background
          data={formData}
          onBack={() => { setStep(1); window.scrollTo(0, 0); }}
          onNext={handleStep2Next}
        />
      )}
      {step === 3 && (
        <Step3Terms
          data={formData}
          onBack={goBack}
          onNext={handleStep3Next}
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
        />
      )}
    </div>
  );
}
