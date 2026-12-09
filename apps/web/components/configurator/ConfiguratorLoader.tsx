export function ConfiguratorLoader({ progress }: { progress: number }) {
  const value = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="cfg-loader" role="status" aria-live="polite">
      <p className="cfg-kicker">Motorline</p>
      <p className="cfg-loader-title">Preparando el estudio</p>
      <div
        className="cfg-loader-track"
        aria-hidden="true"
      >
        <span style={{ width: `${value}%` }} />
      </div>
      <p className="cfg-loader-pct">{value}%</p>
    </div>
  );
}
