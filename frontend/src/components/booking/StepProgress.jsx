import { Check, ChevronRight } from 'lucide-react'

export function StepProgress({ steps, current, completed = [], onStepClick }) {
  const currentIndex = steps.findIndex((s) => s.key === current)

  return (
    <nav aria-label="Booking progress">
      <ol className="stepper" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {steps.map((step, index) => {
          const isDone = completed.includes(step.key) || index < currentIndex
          const isCurrent = step.key === current
          const clickable = onStepClick && isDone && !isCurrent
          const Tag = clickable ? 'button' : 'div'
          return (
            <li key={step.key} style={{ display: 'contents' }}>
              <Tag
                {...(clickable
                  ? { type: 'button', onClick: () => onStepClick(step.key) }
                  : {})}
                className={`step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${
                  clickable ? 'is-clickable' : ''
                }`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="step-dot" aria-hidden="true">
                  {isDone && !isCurrent ? <Check size={12} strokeWidth={3} /> : index + 1}
                </span>
                {step.label}
              </Tag>
              {index < steps.length - 1 ? (
                <ChevronRight size={14} className="step-arrow" aria-hidden="true" />
              ) : null}
            </li>
          )
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        Step {currentIndex + 1} of {steps.length}: {steps[currentIndex]?.label}
      </p>
    </nav>
  )
}
