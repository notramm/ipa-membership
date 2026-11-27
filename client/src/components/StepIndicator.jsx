const STEPS = ['Personal', 'Background', 'Terms & Declaration'];

export default function StepIndicator({ current }) {
  return (
    <nav className="step-indicator" aria-label="Form progress">
      {STEPS.map((label, idx) => {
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
            <span className="step-indicator__label">{label}</span>
            {step < STEPS.length && <span className="step-indicator__line" aria-hidden="true" />}
          </div>
        );
      })}
    </nav>
  );
}
