export function GuestForm({ value, onChange, errors = {} }) {
  const set = (patch) => onChange({ ...value, ...patch })
  return (
    <div className="stack-sm">
      <div className="input-row">
        <label className="field">
          <span className="label">Lead guest</span>
          <input
            className="input"
            value={value.name}
            onChange={(event) => set({ name: event.target.value })}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <span className="error-text">{errors.name}</span> : null}
        </label>
        <label className="field">
          <span className="label">Phone</span>
          <input
            className="input"
            value={value.phone}
            onChange={(event) => set({ phone: event.target.value })}
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone ? <span className="error-text">{errors.phone}</span> : null}
        </label>
      </div>
      <label className="field">
        <span className="label">Email (optional)</span>
        <input
          className="input"
          type="email"
          value={value.email}
          onChange={(event) => set({ email: event.target.value })}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email ? <span className="error-text">{errors.email}</span> : null}
      </label>
      <label className="field">
        <span className="label">Anything the hotel should know?</span>
        <textarea
          className="textarea"
          value={value.notes}
          onChange={(event) => set({ notes: event.target.value })}
          placeholder="Late arrival, high floor, extra pillows…"
        />
      </label>
    </div>
  )
}
