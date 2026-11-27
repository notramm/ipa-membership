import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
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
    control,
    handleSubmit,
    formState: { errors },
    setFocus,
    watch
  } = useForm({
    defaultValues: {
      ...data,
      references: (Array.isArray(data?.references) && data.references.length >= 2)
        ? data.references
        : [
            { name: '', contact: '' },
            { name: '', contact: '' }
          ]
    },
    mode: 'onChange'
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'references'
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

  function handleFormSubmit(values) {
    const formattedRefsText = values.references
      ?.filter(r => r && (r.name || r.contact))
      ?.map((r, i) => `${i + 1}. ${r.name.trim()} (${r.contact.trim()})`)
      ?.join('\n') || '';

    onNext({
      ...values,
      referencesText: formattedRefsText
    });
  }

  const hasErrors = Object.keys(errors).length > 0 || fields.length < 2;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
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

          <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--primary-border)', paddingTop: '1.25rem' }}>
            <div style={{ marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)', margin: '0 0 0.25rem' }}>
                References <span style={{ color: '#b91c1c' }}>*</span>
              </h3>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.82rem' }}>
                Please provide at least two professional or personal references with their permission.
              </p>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                style={{
                  border: '1px solid #dcd6c5',
                  borderRadius: 'var(--radius)',
                  padding: '1rem',
                  marginBottom: '0.85rem',
                  background: '#faf9f6'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--secondary)' }}>
                    Reference #{index + 1} {index < 2 && <span style={{ color: '#b91c1c' }}>*</span>}
                  </span>
                  {fields.length > 2 && (
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => remove(index)}
                      style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem', color: '#b91c1c', borderColor: '#fca5a5' }}
                      aria-label={`Remove reference ${index + 1}`}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="field-row">
                  <Field
                    id={`ref-name-${index}`}
                    label="Reference Name"
                    required
                    error={errors.references?.[index]?.name?.message}
                  >
                    <Input
                      id={`ref-name-${index}`}
                      placeholder="Full name of reference"
                      error={errors.references?.[index]?.name}
                      {...register(`references.${index}.name`, {
                        required: 'Please enter reference name',
                        minLength: { value: 2, message: 'Please enter at least 2 characters' },
                        maxLength: { value: 120, message: 'Must be 120 characters or fewer' }
                      })}
                    />
                  </Field>

                  <Field
                    id={`ref-contact-${index}`}
                    label="Contact No."
                    required
                    error={errors.references?.[index]?.contact?.message}
                    hint="Phone number or mobile"
                  >
                    <Input
                      id={`ref-contact-${index}`}
                      placeholder="e.g. +91 98765 43210"
                      error={errors.references?.[index]?.contact}
                      {...register(`references.${index}.contact`, {
                        required: 'Please enter reference contact number',
                        minLength: { value: 5, message: 'Please enter a valid contact number' },
                        maxLength: { value: 50, message: 'Must be 50 characters or fewer' }
                      })}
                    />
                  </Field>
                </div>
              </div>
            ))}

            <div style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => append({ name: '', contact: '' })}
                style={{ fontSize: '0.82rem' }}
              >
                + Add Another Reference
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
        {hasErrors && (
          <div className="alert alert--error" style={{ marginBottom: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}>
            Please fill in all required fields including your reason for joining and at least 2 references before proceeding.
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

