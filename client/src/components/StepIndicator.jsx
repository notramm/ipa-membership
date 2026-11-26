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
              {isDone ? '✓' : step}
            </span>
            <span className="step-indicator__label">{label}</span>
            {step < STEPS.length && <span className="step-indicator__line" aria-hidden="true" />}
          </div>
        );
      })}
    </nav>
  );
}
