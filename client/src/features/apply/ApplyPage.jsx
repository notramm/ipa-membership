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

import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION, normalizeISODate } from '@ipa/shared';

const FRIENDLY_FIELD_NAMES = {
  fullName: 'Full Name',
  dateOfBirth: 'Date of Birth',
  sex: 'Gender',
  aadharNumber: 'Aadhar Card Number',
  pan: 'Permanent Account Number (PAN)',
  contactNo: 'Mobile / Phone Number',
  email: 'Email Address',
  address: 'Residential Address',
  country: 'Country',
  profession: 'Profession',
  nativePlace: 'Native Place',
  officeAddressContact: 'Office Address & Contact',
  educationalQualification: 'Educational Qualification',
  joinReason: 'Reason for Joining',
  references: 'References',
  referencesText: 'References',
  declarationName: 'Name in Declaration',
  place: 'Place of Declaration',
  termsAccepted: 'Terms & Conditions',
  privacyConsented: 'Privacy Policy Consent',
  ageConfirmed: 'Age Confirmation (18+)',
  noCriminalBackgroundDeclared: 'Criminal Background Declaration',
  photo: 'Recent Photograph',
  signature: 'Signature Image',
  aadhar: 'Aadhar Card Image',
  panImage: 'PAN Card Image'
};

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
      if (prev.__photoError || prev.__sigError || prev.__aadharError) {
        return { ...prev, __photoError: '', __sigError: '', __aadharError: '' };
      }
      return prev;
    });
  }, []);

  const setFile = useCallback((kind, file) => {
    setFiles(prev => ({ ...prev, [kind]: file || undefined }));
    // Reset idempotency key when files change
    idempotencyKey.current = generateUUID();
    // Clear submission error and file-specific errors
    setSubmitError(null);
    const errKey = kind === 'photo' ? '__photoError' : kind === 'aadhar' ? '__aadharError' : kind === 'signature' ? '__sigError' : null;
    if (errKey) {
      setFormData(prev => ({
        ...prev,
        [errKey]: ''
      }));
    }
  }, []);

  function handleStep1Next(values) {
    // Guard: photo, aadhar, and signature required
    if (!files.photo) {
      setFormData(prev => ({ ...prev, ...values, __photoError: 'Please upload a recent photograph' }));
      setSubmitError({
        title: 'Photograph Required',
        message: 'Please upload a recent color photograph of yourself before continuing.'
      });
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    if (!files.aadhar) {
      setFormData(prev => ({ ...prev, ...values, __aadharError: 'Please upload your Aadhar card image' }));
      setSubmitError({
        title: 'Aadhar Card Image Required',
        message: 'Please upload a clear image of your Aadhar card before continuing.'
      });
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    if (!files.signature) {
      setFormData(prev => ({ ...prev, ...values, __sigError: 'Please upload your signature image' }));
      setSubmitError({
        title: 'Signature Required',
        message: 'Please upload a clear image of your signature before continuing.'
      });
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    const normalizedDob = normalizeISODate(values.dateOfBirth) || values.dateOfBirth;
    setFormData(prev => ({
      ...prev,
      ...values,
      dateOfBirth: normalizedDob,
      __photoError: '',
      __sigError: '',
      __aadharError: ''
    }));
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
      // Strip internal helper keys before sending and ensure dateOfBirth is normalized
      const { __photoError, __sigError, __aadharError, ...cleanData } = formData;
      if (cleanData.dateOfBirth) {
        cleanData.dateOfBirth = normalizeISODate(cleanData.dateOfBirth);
      }
      payload.append('data', JSON.stringify(cleanData));
      payload.append('photo', files.photo);
      payload.append('signature', files.signature);
      payload.append('aadhar', files.aadhar);
      if (files.pan) {
        payload.append('pan', files.pan);
      }

      const result = await submitApplication(payload, idempotencyKey.current);
      navigate('/apply/success', { state: { srNo: result.srNo } });
    } catch (err) {
      console.error('Submission failed:', err.message, err.fields);
      let title = 'Unable to Submit Application';
      let message = 'Please check the highlighted details below before submitting.';
      let details = [];

      if (err.code === 'VERSION_CHANGED') {
        title = 'Terms & Conditions Updated';
        message = 'Our membership terms have recently been updated. Please refresh the page to review and confirm the latest terms.';
      } else if (err.code === 'TOO_MANY_REQUESTS') {
        title = 'Please Wait a Moment';
        message = 'Several submission attempts were detected from your network. For security, please wait a few minutes before trying again.';
      } else if (err.fields?.length) {
        title = 'A Few Details Need Your Attention';
        message = 'Please correct or complete the following items:';
        details = err.fields.map(f => {
          const friendlyName = FRIENDLY_FIELD_NAMES[f.field] || f.field;
          return `${friendlyName}: ${f.message}`;
        });
        // Send back to step 1 to fix
        setStep(1);
      } else if (err.status === 502 || err.code === 'STORAGE_ERROR' || err.message?.includes('Storage') || err.message?.includes('Access Key')) {
        title = 'Document Upload Interrupted';
        message = 'We could not securely save your photograph, signature, or Aadhar card right now. Please check your internet connection and try again. Your application details are safe.';
      } else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
        title = 'Connection Lost';
        message = 'We could not reach the server. Please check your internet connection and try submitting again.';
      } else if (err.status >= 500) {
        title = 'Temporary Service Delay';
        message = 'Our servers experienced a temporary delay. Please try clicking "Submit Application" again in a few moments.';
      } else {
        message = err.message || 'We could not complete your submission. Please check your details and try again.';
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
      <div className="font-outfit">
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
    </div>
  );
}
