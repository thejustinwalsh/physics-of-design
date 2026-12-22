import { memo, useId, useMemo, type CSSProperties } from 'react';
import { swatch } from '../src/palette';
const rad = Math.PI / 180;
const golden = 180 * (3 - Math.sqrt(5));
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const SeedHead = memo(function SeedHead() {
  return (
    <g>
      <circle r="37" fill="#2c210d" />
      {seq(389).map((i) => {
        const r = Math.sqrt(i) * 1.92,
          a = i * golden * rad;
        return (
          <ellipse
            key={i}
            cx={Math.cos(a) * r}
            cy={Math.sin(a) * r}
            rx={1.13 + i / 340}
            ry={1.7}
            fill={
              i > 300
                ? '#ffb600'
                : i > 200
                  ? '#d47100'
                  : i % 5
                    ? '#211c07'
                    : '#744211'
            }
            stroke="#361c09"
            strokeWidth=".55"
          />
        );
      })}
      {seq(64).map((i) => (
        <g key={i} transform={'rotate(' + (360 * i) / 64 + ')'}>
          <path
            d={'M0 -28 Q4 -43 1 ' + (-44 - (i % 6))}
            stroke="#3f180b"
            strokeWidth="1.5"
            fill="none"
          />
          <ellipse
            cy={-45 - (i % 6)}
            cx="1"
            rx={2.5}
            ry={3.6}
            fill={i % 3 ? '#ffca00' : '#533000'}
            stroke="#5e360a"
            strokeWidth=".6"
          />
        </g>
      ))}
    </g>
  );
});
/** Petal veins trace the same cubic from the receptacle to a serrated rim. */
const Petals = memo(function Petals({
  id,
  k,
  form,
}: {
  id: string;
  k: number;
  form?: string;
}) {
  const count = (
    form === 'Dahlia'
      ? [25, 20, 16]
      : form === 'Aster'
        ? [26, 21, 14]
        : [15, 12, 9]
  )[k];
  const breadth = form === 'Dahlia' ? 0.72 : form === 'Aster' ? 0.41 : 1;
  return (
    <>
      {seq(count).map((i) => {
        const a = (i * 360) / count + 13 * k,
          s = [1, 0.79, 0.56][k] * (1 + Math.sin(i * 34.45 + k) * 0.075);
        return (
          <g
            key={i}
            transform={'rotate(' + a + ') scale(' + s * breadth + ' ' + s + ')'}
          >
            <g
              className="petal"
              style={
                {
                  '--delay': ((i * 7) % count) * 24 + k * 60 + 'ms',
                } as CSSProperties
              }
            >
              <path
                d="M0 0 C-6 -38 -62 -122 -37 -175 Q-29 -192 -17 -187 Q-5 -197 1 -190 Q11 -199 23 -189 Q49 -188 42 -140 C39 -86 11 -35 0 0"
                fill={'url(#' + id + (i % 3) + ')'}
                stroke="#913016"
                strokeOpacity=".4"
                strokeWidth=".7"
              />
              {seq(23).map((j) => {
                const x = (j - 11) / 11,
                  y = -190 + Math.pow(x, 4) * 16 + Math.sin(i + j * 61) * 4;
                return (
                  <path
                    key={j}
                    d={
                      'M0 -10 C' +
                      6 * x +
                      ' -52 ' +
                      (59 * x + 4) +
                      ' -128 ' +
                      x * 34 +
                      ' ' +
                      y
                    }
                    fill="none"
                    stroke={j % 3 ? '#772409' : '#ffeca0'}
                    strokeOpacity={j % 3 ? 0.29 : 0.62}
                    strokeWidth={j % 3 ? 0.55 : 1.1}
                  />
                );
              })}
            </g>
          </g>
        );
      })}
    </>
  );
});
export function Bloom({
  value = 74,
  hue = 38,
  stem = false,
  form,
}: {
  value?: number;
  hue?: number;
  stem?: boolean;
  form?: string;
}) {
  const open = value / 100;
  const id = 'b' + useId().replaceAll(':', '');
  const colors = useMemo(
    () =>
      seq(3).map((i) => [
        swatch(0.33, 0.16, hue - 11).hex,
        swatch(0.56 + i * 0.024, 0.235, hue - 8).hex,
        swatch(0.688 + i * 0.027, 0.239, hue + i * 6).hex,
        swatch(0.829, 0.18, hue + 26).hex,
      ]),
    [hue],
  );
  return (
    <svg
      className="bloom"
      aria-hidden
      viewBox={stem ? '0 0 540 530' : '0 0 464 464'}
    >
      <defs>
        {colors.map((c, k) => (
          <linearGradient key={k} id={id + k} x1="0" x2="0.18" y1="1" y2="0">
            {c.map((color, i) => (
              <stop key={i} offset={[0, 0.38, 0.82, 1][i]} stopColor={color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {stem && (
        <g className="stem">
          <path
            d="M230 535C317 443 243 295 284 215"
            fill="none"
            stroke="#354519"
            strokeWidth="6"
          />
          <path
            d="M232 535C320 443 245 295 286 215"
            fill="none"
            stroke="#c1ce50"
            strokeWidth="2"
          />
          {[
            [264, 467, 56, 1],
            [270, 490, -65, 0.94],
            [268, 417, -49, 0.6],
            [265, 458, 31, 0.65],
          ].map(([x, y, r, s], i) => (
            <g
              key={i}
              transform={
                'translate(' +
                x +
                ' ' +
                y +
                ') rotate(' +
                r +
                ') scale(' +
                s +
                ')'
              }
            >
              <path
                d="M0 0Q-45 -140 28 -218Q52 -120 0 0"
                fill={i % 2 ? '#536c25' : '#768b2f'}
              />
              {seq(42).map((j) => (
                <path
                  d={'M0 0 Q' + (j * 1.56 - 45) + ' -130 28 -218'}
                  key={j}
                  stroke={j % 3 ? '#213916' : '#dae766'}
                  strokeWidth=".69"
                  opacity=".65"
                  fill="none"
                />
              ))}
            </g>
          ))}
        </g>
      )}
      <g
        transform={
          stem ? 'translate(278 215) rotate(14)' : 'translate(232 232)'
        }
      >
        {/* Change three transforms directly. An inherited CSS variable on the
            SVG invalidated styles across every vein and seed during a drag. */}
        <g
          className="head"
          style={{
            transform: `scale(${0.35 + 0.77 * open}) rotate(${(open - 0.5) * 24}deg)`,
          }}
        >
          {[0, 27, -42].map((angle, k) => (
            <g
              key={k}
              className={'tier tier' + k}
              style={
                angle ? { transform: `rotate(${angle * open}deg)` } : undefined
              }
            >
              <Petals id={id} k={k} form={form} />
            </g>
          ))}
          <SeedHead />
        </g>
      </g>
    </svg>
  );
}
