import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Input, Select, Textarea } from '../../../components/FormField.jsx';
import ImageUpload from '../../../components/ImageUpload.jsx';
import DatePicker from '../../../components/DatePicker.jsx';
import { BLOOD_GROUPS, normalizeISODate } from '@ipa/shared';
import { useLanguage } from '../../../context/LanguageContext.jsx';

const CURRENT_YEAR = new Date().getFullYear();

function parsePhone(raw) {
  if (!raw || typeof raw !== 'string') return { code: '+91', local: '' };
  const trimmed = raw.trim();
  if (trimmed.startsWith('+91')) {
    return { code: '+91', local: trimmed.slice(3) };
  }
  const match = /^(\+[0-9]{1,4})(.*)$/.exec(trimmed);
  if (match) {
    return { code: match[1], local: match[2] };
  }
  return { code: '+91', local: trimmed };
}

export default function Step1Personal({ data, files, onNext, onClearError }) {
  const { t } = useLanguage();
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

  const [countryCode, setCountryCode] = useState(() => parsePhone(data?.contactNo).code);
  const [phoneLocal, setPhoneLocal] = useState(() => parsePhone(data?.contactNo).local);

  function updatePhone(code, local) {
    const combined = code ? `${code.trim()}${local.trim()}` : local.trim();
    setValue('contactNo', combined, { shouldValidate: true, shouldDirty: true });
  }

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
    const normalizedDob = normalizeISODate(values.dateOfBirth) || values.dateOfBirth;
    const cleanAadhar = values.aadharNumber ? values.aadharNumber.replace(/\s+/g, '') : '';
    onNext({ ...values, dateOfBirth: normalizedDob, aadharNumber: cleanAadhar });
  }

  const hasErrors = Object.keys(errors).length > 0
    || (!files.photo && Boolean(data.__photoError))
    || (!files.aadhar && Boolean(data.__aadharError));

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">{t('personalDetailsTitle')}</h2>

          <Field id="fullName" label={t('nameLabel')} required error={errors.fullName?.message}>
            <Input
              id="fullName"
              error={errors.fullName}
              placeholder={t('namePlaceholder')}
              {...register('fullName', {
                required: 'Please enter your full name',
                minLength: { value: 2, message: 'Please enter at least 2 characters' },
                maxLength: { value: 120, message: 'Must be 120 characters or fewer' }
              })}
            />
          </Field>

          <div className="field-row">
            <Field id="dateOfBirth" label={t('dobLabel')} required error={errors.dateOfBirth?.message} hint={t('dobHint')}>
              <DatePicker
                id="dateOfBirth"
                error={errors.dateOfBirth}
                max={`${CURRENT_YEAR - 18}-12-31`}
                min="1940-01-01"
                {...register('dateOfBirth', { required: 'Please enter your date of birth' })}
              />
            </Field>

            <Field label={t('sexLabel')} required error={errors.sex?.message}>
              <div className="field__radio-group" role="radiogroup" aria-label={t('sexLabel')}>
                {['MALE', 'FEMALE', 'OTHER'].map(val => (
                  <label key={val} className="field__radio-label">
                    <input type="radio" value={val} {...register('sex', { required: 'Please select a gender option' })} />
                    {val === 'MALE' ? t('male') : val === 'FEMALE' ? t('female') : t('other')}
                  </label>
                ))}
              </div>
              {errors.sex && <span className="field__error" role="alert">{errors.sex.message}</span>}
            </Field>
          </div>

          <div className="field-row">
            <Field id="aadharNumber" label={t('aadharLabel')} required error={errors.aadharNumber?.message}
              hint={t('aadharHint')}>
              <Input
                id="aadharNumber"
                error={errors.aadharNumber}
                placeholder={t('aadharPlaceholder')}
                maxLength={14}
                {...register('aadharNumber', {
                  required: 'Please enter your 12-digit Aadhar number',
                  validate: (v) => {
                    if (!v) return 'Please enter your 12-digit Aadhar number';
                    const cleaned = v.replace(/\s+/g, '');
                    if (!/^\d{12}$/.test(cleaned)) {
                      return 'Please enter a valid 12-digit Aadhar number';
                    }
                    return true;
                  }
                })}
              />
            </Field>

            <Field id="pan" label={t('panLabel')} error={errors.pan?.message}
              hint={t('panHint')}>
              <Input
                id="pan"
                error={errors.pan}
                placeholder={t('panPlaceholder')}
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
          </div>

          <Field id="contactNo" label={t('contactLabel')} required error={errors.contactNo?.message}
            hint={t('contactHint')}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Input
                id="countryCode"
                type="text"
                value={countryCode}
                onChange={e => {
                  let v = e.target.value.trim();
                  if (v && !v.startsWith('+')) v = '+' + v;
                  setCountryCode(v);
                  updatePhone(v, phoneLocal);
                }}
                placeholder="+91"
                style={{ width: '85px', flexShrink: 0, textAlign: 'center', fontFamily: 'var(--font-mono)' }}
                aria-label="Country Code"
              />
              <Input
                id="contactNo"
                type="tel"
                value={phoneLocal}
                error={errors.contactNo}
                placeholder={countryCode === '+91' ? '9876543210' : 'Phone number'}
                onChange={e => {
                  let v = e.target.value.replace(/\s+/g, '');
                  if (v.startsWith('+')) {
                    const parsed = parsePhone(v);
                    setCountryCode(parsed.code);
                    setPhoneLocal(parsed.local);
                    updatePhone(parsed.code, parsed.local);
                    return;
                  }
                  setPhoneLocal(v);
                  updatePhone(countryCode, v);
                }}
                style={{ flex: 1 }}
                aria-label="Phone Number"
              />
            </div>
            <input
              type="hidden"
              {...register('contactNo', {
                required: 'Please enter your mobile number',
                pattern: {
                  value: /^\+[1-9][0-9]{7,14}$/,
                  message: 'Please enter a valid phone number with country code (e.g. +919876543210)'
                },
                validate: (v) => {
                  if (!v) return 'Please enter your mobile number';
                  if (v.startsWith('+91')) {
                    return /^\+91[6-9]\d{9}$/.test(v) || 'For India (+91), enter a 10-digit mobile number starting with 6, 7, 8, or 9';
                  }
                  return true;
                }
              })}
            />
          </Field>

          <Field id="email" label={t('emailLabel')} required error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              error={errors.email}
              placeholder={t('emailPlaceholder')}
              {...register('email', {
                required: 'Please enter your email address',
                maxLength: { value: 254, message: 'Email address must be under 254 characters' },
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address' }
              })}
            />
          </Field>

          <Field id="address" label={t('addressLabel')} required error={errors.address?.message}>
            <Textarea
              id="address"
              error={errors.address}
              placeholder={t('addressPlaceholder')}
              rows={3}
              {...register('address', {
                required: 'Please enter your residential address',
                maxLength: { value: 500, message: 'Address must be 500 characters or fewer' }
              })}
            />
          </Field>

          <div className="field-row">
            <Field id="country" label={t('countryLabel')} required error={errors.country?.message}>
              <Input
                id="country"
                error={errors.country}
                placeholder="India"
                {...register('country', { required: 'Please enter your country' })}
              />
            </Field>

            <Field id="profession" label={t('professionLabel')} required error={errors.profession?.message}>
              <Input
                id="profession"
                error={errors.profession}
                placeholder={t('professionPlaceholder')}
                {...register('profession', {
                  required: 'Please enter your profession',
                  maxLength: { value: 100, message: 'Profession must be 100 characters or fewer' }
                })}
              />
            </Field>
          </div>

          <div className="field-row">
            <Field id="bloodGroup" label={t('bloodGroupLabel')} error={errors.bloodGroup?.message} hint={t('bloodGroupHint')}>
              <Select
                id="bloodGroup"
                error={errors.bloodGroup}
                {...register('bloodGroup')}
              >
                <option value="">{t('bloodGroupPlaceholder')}</option>
                {BLOOD_GROUPS.map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </Select>
            </Field>

            <Field id="nativePlace" label={t('nativePlaceLabel')} error={errors.nativePlace?.message} hint={t('nativePlaceHint')}>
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
        </div>

        <div className="form-section">
          <h2 className="form-section__title">{t('docsSectionTitle')}</h2>
          <div className="field-row">
            <ImageUpload
              kind="PHOTO"
              label={t('photoLabel')}
              required
              value={files.photo ? { preview: files.photo._preview } : null}
              onChange={(file) => {
                file._preview = URL.createObjectURL(file);
                onNext.__setFile?.('photo', file);
              }}
              error={!files.photo && data.__photoError}
            />
            <ImageUpload
              kind="AADHAR"
              label={t('aadharImgLabel')}
              required
              value={files.aadhar ? { preview: files.aadhar._preview } : null}
              onChange={(file) => {
                file._preview = URL.createObjectURL(file);
                onNext.__setFile?.('aadhar', file);
              }}
              error={!files.aadhar && data.__aadharError}
            />
          </div>
          <div style={{ marginTop: '1rem' }}>
            <ImageUpload
              kind="PAN"
              label={t('panImgLabel')}
              value={files.pan ? { preview: files.pan._preview } : null}
              onChange={(file) => {
                file._preview = URL.createObjectURL(file);
                onNext.__setFile?.('pan', file);
              }}
              onClear={() => onNext.__setFile?.('pan', null)}
            />
          </div>
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
        {hasErrors && (
          <div className="alert alert--error" style={{ marginBottom: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}>
            {t('step1ErrorAlert')}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <button type="submit" className="btn btn--primary" disabled={hasErrors}>{t('nextBackground')}</button>
        </div>
      </div>
    </form>
  );
}

