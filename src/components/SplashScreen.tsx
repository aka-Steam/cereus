type Props = {
  progress: number;
};

export function SplashScreen({ progress }: Props) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div
      className="splash"
      role="status"
      aria-live="polite"
      aria-label="Loading Cereus"
    >
      <div className="splash__center">
        <h1 className="splash__title">CEREUS</h1>
        <div
          className="splash__bar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
        >
          <div
            className="splash__bar-fill"
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    </div>
  );
}