import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Input, Select, Textarea } from '../../../components/FormField.jsx';
import ImageUpload from '../../../components/ImageUpload.jsx';
import DatePicker from '../../../components/DatePicker.jsx';

const CURRENT_YEAR = new Date().getFullYear();

export default function Step1Personal({ data, files, onNext, onClearError }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
    setValue,
    watch
  } = useForm({
    defaultValues: data,
    mode: 'onChange'
  });

  // Watch for input changes to clear top errors as user works on fixing them
  useEffect(() => {
    const subscription = watch(() => {
      if (onClearError) onClearError();
    });
    return () => subscription.unsubscribe();
  }, [watch, onClearError]);

  // Focus first error
  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (firstError) setFocus(firstError);
  }, [errors, setFocus]);

  function onSubmit(values) {
    onNext(values);
  }

  const hasErrors = Object.keys(errors).length > 0 || (!files.photo && Boolean(data.__photoError)) || (!files.signature && Boolean(data.__sigError));

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">Personal Details — Page 1</h2>

          <Field id="fullName" label="Name" required error={errors.fullName?.message}>
            <Input
              id="fullName"
              error={errors.fullName}
              placeholder="Full name as on ID"
              {...register('fullName', {
                required: 'Please enter your full name',
                minLength: { value: 2, message: 'Please enter at least 2 characters' },
                maxLength: { value: 120, message: 'Must be 120 characters or fewer' }
              })}
            />
          </Field>

          <div className="field-row">
            <Field id="dateOfBirth" label="Date of Birth" required error={errors.dateOfBirth?.message} hint="Type YYYY-MM-DD or select from calendar">
              <DatePicker
                id="dateOfBirth"
                error={errors.dateOfBirth}
                max={`${CURRENT_YEAR - 18}-12-31`}
                min="1940-01-01"
                {...register('dateOfBirth', { required: 'Please enter your date of birth' })}
              />
            </Field>

            <Field label="Sex" required error={errors.sex?.message}>
              <div className="field__radio-group" role="radiogroup" aria-label="Sex">
                {['MALE', 'FEMALE', 'OTHER'].map(val => (
                  <label key={val} className="field__radio-label">
                    <input type="radio" value={val} {...register('sex', { required: 'Please select a gender option' })} />
                    {val.charAt(0) + val.slice(1).toLowerCase()}
                  </label>
                ))}
              </div>
              {errors.sex && <span className="field__error" role="alert">{errors.sex.message}</span>}
            </Field>
          </div>

          <Field id="pan" label="PAN No." error={errors.pan?.message}
            hint="Optional. Format: ABCDE1234F">
            <Input
              id="pan"
              error={errors.pan}
              placeholder="e.g. ABCDE1234F"
              style={{ textTransform: 'uppercase' }}
              {...register('pan', {
                pattern: {
                  value: /^[A-Z]{5}[0-9]{4}[A-Z]$/i,
                  message: 'Please enter a valid 10-character PAN (e.g. ABCDE1234F)'
                },
                setValueAs: v => v ? v.toUpperCase().trim() : ''
              })}
            />
          </Field>

          <Field id="contactNo" label="Contact No." required error={errors.contactNo?.message}
            hint="Include country code, e.g. +919876543210">
            <Input
              id="contactNo"
              type="tel"
              error={errors.contactNo}
              placeholder="+919876543210"
              {...register('contactNo', {
                required: 'Please enter your mobile number',
                pattern: {
                  value: /^\+[1-9][0-9]{7,14}$/,
                  message: 'Please enter your number with country code (e.g. +919876543210)'
                },
                validate: (v) => {
                  if (!v) return true;
                  if (v.startsWith('+91')) {
                    return /^\+91[6-9]\d{9}$/.test(v) || 'For India (+91), enter a 10-digit mobile number starting with 6, 7, 8, or 9';
                  }
                  return true;
                }
              })}
            />
          </Field>

          <Field id="email" label="Email" required error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              error={errors.email}
              placeholder="yourname@example.com"
              {...register('email', {
                required: 'Please enter your email address',
                maxLength: { value: 254, message: 'Email address must be under 254 characters' },
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address' }
              })}
            />
          </Field>

          <Field id="address" label="Address" required error={errors.address?.message}>
            <Textarea
              id="address"
              error={errors.address}
              placeholder="House / flat, street, city, PIN"
              rows={3}
              {...register('address', {
                required: 'Please enter your residential address',
                maxLength: { value: 500, message: 'Address must be 500 characters or fewer' }
              })}
            />
          </Field>

          <div className="field-row">
            <Field id="country" label="Country" required error={errors.country?.message}>
              <Input
                id="country"
                error={errors.country}
                placeholder="India"
                {...register('country', { required: 'Please enter your country' })}
              />
            </Field>

            <Field id="profession" label="Profession" required error={errors.profession?.message}>
              <Input
                id="profession"
                error={errors.profession}
                placeholder="e.g. Journalist"
                {...register('profession', {
                  required: 'Please enter your profession',
                  maxLength: { value: 100, message: 'Profession must be 100 characters or fewer' }
                })}
              />
            </Field>
          </div>

          <Field id="nativePlace" label="Native Place" error={errors.nativePlace?.message}>
            <Textarea
              id="nativePlace"
              error={errors.nativePlace}
              rows={2}
              {...register('nativePlace', {
                maxLength: { value: 500, message: 'Must be 500 characters or fewer' }
              })}
            />
          </Field>
        </div>

        <div className="form-section">
          <h2 className="form-section__title">Photograph & Signature</h2>
          <div className="field-row">
            <ImageUpload
              kind="PHOTO"
              label="Recent colour photograph"
              required
              value={files.photo ? { preview: files.photo._preview } : null}
              onChange={(file) => {
                file._preview = URL.createObjectURL(file);
                onNext.__setFile?.('photo', file);
              }}
              error={!files.photo && data.__photoError}
            />
            <ImageUpload
              kind="SIGNATURE"
              label="Signature image"
              required
              value={files.signature ? { preview: files.signature._preview } : null}
              onChange={(file) => {
                file._preview = URL.createObjectURL(file);
                onNext.__setFile?.('signature', file);
              }}
              error={!files.signature && data.__sigError}
            />
          </div>
          <p className="text-muted mt-1">Photo must be at least 300×300 px. JPEG or PNG only.</p>
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
        {hasErrors && (
          <div className="alert alert--error" style={{ marginBottom: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}>
            Please fill in all required fields and upload both your photograph and signature.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <button type="submit" className="btn btn--primary" disabled={hasErrors}>Next: Background →</button>
        </div>
      </div>
    </form>
  );
}

