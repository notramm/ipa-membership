import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Input, Textarea } from '../../../components/FormField.jsx';

const CURRENT_YEAR = new Date().getFullYear();

function EducationRow({ label, boardKey, pctKey, yearKey, register, errors }) {
  return (
    <div className="field-row field-row--3">
      <Field label={label} error={errors[boardKey]?.message}>
        <Input
          id={boardKey}
          error={errors[boardKey]}
          placeholder="School board"
          {...register(boardKey, { maxLength: { value: 150, message: 'Too long' } })}
        />
      </Field>
      <Field label="Percentage (%)" error={errors[pctKey]?.message}>
        <Input
          id={pctKey}
          type="number"
          step="0.01"
          min="0"
          max="100"
          error={errors[pctKey]}
          placeholder="0–100"
          {...register(pctKey, {
            min: { value: 0, message: 'Percentage must be between 0 and 100' },
            max: { value: 100, message: 'Percentage must be between 0 and 100' }
          })}
        />
      </Field>
      <Field label="Year" error={errors[yearKey]?.message}>
        <Input
          id={yearKey}
          type="number"
          min="1940"
          max={CURRENT_YEAR}
          error={errors[yearKey]}
          placeholder="YYYY"
          {...register(yearKey, {
            min: { value: 1940, message: 'Min 1940' },
            max: { value: CURRENT_YEAR, message: 'Cannot be future' }
          })}
        />
      </Field>
    </div>
  );
}

export default function Step2Background({ data, onBack, onNext, onClearError }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
    watch
  } = useForm({
    defaultValues: data,
    mode: 'onChange'
  });

  useEffect(() => {
    const subscription = watch(() => {
      if (onClearError) onClearError();
    });
    return () => subscription.unsubscribe();
  }, [watch, onClearError]);

  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (firstError) setFocus(firstError);
  }, [errors, setFocus]);

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">Office Details — Page 2</h2>
          <Field id="officeAddressContact" label="Office Address & Contact No."
            error={errors.officeAddressContact?.message}>
            <Textarea
              id="officeAddressContact"
              error={errors.officeAddressContact}
              rows={2}
              {...register('officeAddressContact', {
                maxLength: { value: 500, message: 'Must be 500 characters or fewer' }
              })}
            />
          </Field>
        </div>

        <div className="form-section">
          <h2 className="form-section__title">Education</h2>
          <Field id="educationalQualification" label="Educational Qualification"
            error={errors.educationalQualification?.message}>
            <Input
              id="educationalQualification"
              error={errors.educationalQualification}
              placeholder="e.g. B.A., M.Sc."
              {...register('educationalQualification', {
                maxLength: { value: 150, message: 'Too long' }
              })}
            />
          </Field>

          <EducationRow
            label="10th School board"
            boardKey="sscBoard" pctKey="sscPercent" yearKey="sscYear"
            register={register} errors={errors}
          />
          <EducationRow
            label="12th School board"
            boardKey="hscBoard" pctKey="hscPercent" yearKey="hscYear"
            register={register} errors={errors}
          />

          <div className="field-row field-row--3">
            <Field label="Graduation University" error={errors.gradUniversity?.message}>
              <Input
                id="gradUniversity"
                error={errors.gradUniversity}
                placeholder="University name"
                {...register('gradUniversity', { maxLength: { value: 150, message: 'Too long' } })}
              />
            </Field>
            <Field label="Percentage (%)" error={errors.gradPercent?.message}>
              <Input
                id="gradPercent"
                type="number" step="0.01" min="0" max="100"
                error={errors.gradPercent}
                placeholder="0–100"
                {...register('gradPercent', {
                  min: { value: 0, message: 'Percentage must be between 0 and 100' },
                  max: { value: 100, message: 'Percentage must be between 0 and 100' }
                })}
              />
            </Field>
            <Field label="Year" error={errors.gradYear?.message}>
              <Input
                id="gradYear"
                type="number" min="1940" max={CURRENT_YEAR}
                error={errors.gradYear}
                placeholder="YYYY"
                {...register('gradYear', {
                  min: { value: 1940, message: 'Min 1940' },
                  max: { value: CURRENT_YEAR, message: 'Cannot be future' }
                })}
              />
            </Field>
          </div>

          <div className="field-row">
            <Field label="Degree" error={errors.gradDegree?.message}>
              <Input
                id="gradDegree"
                error={errors.gradDegree}
                placeholder="e.g. B.Com"
                {...register('gradDegree', { maxLength: { value: 150, message: 'Too long' } })}
              />
            </Field>
            <Field label="College Name" error={errors.collegeName?.message}>
              <Input
                id="collegeName"
                error={errors.collegeName}
                {...register('collegeName', { maxLength: { value: 150, message: 'Too long' } })}
              />
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h2 className="form-section__title">Other Details</h2>
          <Field id="hobbies" label="Hobbies" error={errors.hobbies?.message}>
            <Input
              id="hobbies"
              error={errors.hobbies}
              {...register('hobbies', { maxLength: { value: 150, message: 'Too long' } })}
            />
          </Field>

          <Field id="extracurricular" label="Extracurricular Activities"
            error={errors.extracurricular?.message}>
            <Input
              id="extracurricular"
              error={errors.extracurricular}
              {...register('extracurricular', { maxLength: { value: 150, message: 'Too long' } })}
            />
          </Field>

          <Field id="awardsCertificates" label="Awards & Certificate"
            error={errors.awardsCertificates?.message}>
            <Input
              id="awardsCertificates"
              error={errors.awardsCertificates}
              {...register('awardsCertificates', { maxLength: { value: 150, message: 'Too long' } })}
            />
          </Field>

          <Field id="joinReason" label="Why do you want to join our NGO?" required
            error={errors.joinReason?.message}>
            <Textarea
              id="joinReason"
              error={errors.joinReason}
              rows={4}
              placeholder="Please write at least 10 characters"
              {...register('joinReason', {
                required: 'Please tell us why you would like to join',
                minLength: { value: 10, message: 'Please provide at least 10 characters explaining your interest' },
                maxLength: { value: 1000, message: 'Must be 1000 characters or fewer' }
              })}
            />
          </Field>

          <Field id="referencesText" label="Reference Name & Contact No."
            error={errors.referencesText?.message}
            hint="Add only with that person's permission.">
            <Textarea
              id="referencesText"
              error={errors.referencesText}
              rows={2}
              {...register('referencesText', {
                maxLength: { value: 500, message: 'Must be 500 characters or fewer' }
              })}
            />
          </Field>
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
        {hasErrors && (
          <div className="alert alert--error" style={{ marginBottom: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}>
            Please correct the highlighted fields above before proceeding.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <button type="button" className="btn btn--outline" onClick={onBack}>← Back</button>
          <button type="submit" className="btn btn--primary" disabled={hasErrors}>Next: Terms & Declaration →</button>
        </div>
      </div>
    </form>
  );
}

