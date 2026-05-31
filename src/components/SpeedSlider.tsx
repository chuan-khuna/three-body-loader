/**
 * Showcase utility — a controlled range slider for picking an animation speed.
 *
 * Not part of the published registry: it produces a `speed` value that callers
 * pass into <ThreeBodyAnimator speed={...} />. Keeps the core animator free of demo UI.
 */
export interface SpeedSliderProps {
  /** Current speed value. */
  value: number;
  /** Called with the new speed when the user drags the slider. */
  onChange: (value: number) => void;
  /** Bounds for the slider. */
  min?: number;
  max?: number;
  /** Step granularity. */
  step?: number;
}

export default function SpeedSlider({
  value,
  onChange,
  min = 0,
  max = 10,
  step = 0.1,
}: SpeedSliderProps) {
  return (
    <label className="flex items-center gap-3 text-xs text-neutral-400">
      <span className="shrink-0">Speed</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-neutral-100"
        aria-label="Animation speed"
      />
      <span className="w-8 shrink-0 text-right font-mono tabular-nums text-neutral-300">
        {value.toFixed(1)}×
      </span>
    </label>
  );
}
