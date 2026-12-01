import { useLanguage } from '../context/LanguageContext.jsx';

const STEP_KEYS = ['stepPersonal', 'stepBackground', 'stepTerms'];

export default function StepIndicator({ current }) {
  const { t } = useLanguage();

  return (
    <nav className="step-indicator" aria-label="Form progress">
      {STEP_KEYS.map((key, idx) => {
        const step = idx + 1;
        const isDone = step < current;
        const isActive = step === current;
        return (
          <div
            key={step}
            className={`step-indicator__item${isActive ? ' step-indicator__item--active' : ''}${isDone ? ' step-indicator__item--done' : ''}`}
            aria-current={isActive ? 'step' : undefined}
          >
            <span className="step-indicator__circle">
              {isDone ? (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                step
              )}
            </span>
            <span className="step-indicator__label">{t(key)}</span>
            {step < STEP_KEYS.length && <span className="step-indicator__line" aria-hidden="true" />}
          </div>
        );
      })}
    </nav>
  );
}
