// Adapted from Vercel Labs UI SDK apps/docs/components/home-components.tsx. See NOTICE.txt.
import {
  Slider,
  SliderControl,
  SliderTrack,
  SliderThumb,
  SliderIndicator,
} from '@ui-sdk/react/slider';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlIndicator,
} from '@ui-sdk/react/segmented-control';
export function Range({
  label,
  value,
  set,
  min = 0,
  max = 100,
  suffix = '%',
  step = 1,
  marker,
}: {
  label: string;
  value: number;
  set: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  step?: number;
  marker?: number;
}) {
  return (
    <Slider
      className="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={set}
    >
      <div className="row">
        <span>{label}</span>
        <output>
          {value}
          {suffix}
        </output>
      </div>
      <SliderControl className="control">
        <SliderTrack className="track">
          <SliderIndicator className="indicator" />
          {marker !== undefined && marker >= min && marker <= max && (
            <span
              aria-hidden
              className="threshold"
              style={{ left: ((marker - min) * 100) / (max - min) + '%' }}
            />
          )}
          <SliderThumb aria-label={label} className="thumb" />
        </SliderTrack>
      </SliderControl>
      <div className="ticks" aria-hidden>
        {Array.from({ length: 41 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </Slider>
  );
}
export function Toggle({
  label,
  value,
  set,
}: {
  label: string;
  value: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <label className="row toggle">
      {label}
      <Switch
        aria-label={label}
        checked={value}
        onCheckedChange={set}
        className="switch"
      >
        <SwitchThumb className="handle" />
      </Switch>
    </label>
  );
}
export function Segments({
  label,
  options,
  value,
  set,
}: {
  label: string;
  options: string[];
  value: string;
  set: (value: string) => void;
}) {
  return (
    <SegmentedControl
      aria-label={label}
      className="segments"
      value={value}
      onValueChange={(v) => {
        if (v !== null) set(v);
      }}
    >
      <SegmentedControlIndicator className="selected" />
      {options.map((v) => (
        <SegmentedControlItem key={v} value={v}>
          {v}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
