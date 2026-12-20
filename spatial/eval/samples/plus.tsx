import { useRef, useState } from 'react'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { createLayout } from '@design-theory/spatial/layout'
import { contrastRatio, solveRole } from '@design-theory/spatial/palette'
import { useType, useWidth } from '@design-theory/spatial/react'

const layout = createLayout([
  { id: 'split', columns: [200, 280], gap: 16 },
  { id: 'stack', columns: [0] },
])

type Props = { name: string; paper: string; ink: string }

export default function App({ name, paper, ink }: Props) {
  const panelRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const width = useWidth(panelRef)
  const title = useType(titleRef, name, { min: 20, max: 58, lines: 2, step: 1 })
  const [saved, setSaved] = useState(false)
  const color = contrastRatio(ink, paper) >= 4.5 ? ink : solveRole(ink, paper, 4.5).hex
  const split = layout(width).choice?.id === 'split'

  return (
    <article ref={panelRef} className="specimen" style={{ backgroundColor: paper, color }}>
      <style>{`
        .specimen, .specimen * { box-sizing: border-box; }
        .specimen { width: 100%; min-width: 0; padding: 24px; font-family: Arial, sans-serif; }
        .specimen-header, .specimen-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 9px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
        .specimen-header { border-bottom: 1px solid currentColor; padding-bottom: 13px; }
        .specimen-header span:last-child { text-align: right; }
        .specimen-body { display: grid; gap: 16px; padding: 20px 0 24px; }
        .specimen-body.split { grid-template-columns: minmax(200px, 1fr) minmax(280px, 1fr); }
        .specimen-body.stack { grid-template-columns: minmax(0, 1fr); }
        .specimen-art { position: relative; min-width: 0; min-height: 280px; overflow: hidden; border: 1px solid currentColor; display: grid; place-items: center; }
        .specimen-art svg { width: 100%; max-width: 340px; height: 100%; min-height: 280px; max-height: 390px; }
        .art-index, .art-caption { position: absolute; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
        .art-index { top: 14px; left: 14px; }
        .art-caption { bottom: 14px; right: 14px; text-align: right; }
        .specimen-info { min-width: 0; display: flex; flex-direction: column; padding: 4px 0 0; }
        .eyebrow { margin: 0 0 18px; font-size: 10px; font-weight: 700; letter-spacing: .17em; text-transform: uppercase; }
        .specimen h1 { margin: 0; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; letter-spacing: -.045em; line-height: 1.2; overflow-wrap: anywhere; white-space: pre-wrap; }
        .subtitle { margin: 14px 0 24px; font-family: Georgia, 'Times New Roman', serif; font-size: 16px; font-style: italic; line-height: 1.4; }
        .fact-list { margin: auto 0 0; border-top: 1px solid currentColor; }
        .fact { display: grid; grid-template-columns: minmax(70px, .8fr) minmax(0, 1.2fr); gap: 12px; padding: 11px 0; border-bottom: 1px solid currentColor; font-size: 11px; line-height: 1.4; }
        .fact dt { font-weight: 700; letter-spacing: .1em; text-transform: uppercase; font-size: 9px; }
        .fact dd { margin: 0; overflow-wrap: anywhere; }
        .save-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-top: 19px; }
        .save-copy { font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
        .save-switch { appearance: none; position: relative; flex: none; width: 44px; height: 25px; padding: 3px; border: 1px solid currentColor; border-radius: 99px; color: inherit; background: transparent; cursor: pointer; display: inline-flex; align-items: center; }
        .save-switch:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        .save-thumb { display: block; width: 17px; height: 17px; border-radius: 50%; background: currentColor; transition: transform .2s ease; }
        .save-switch[data-checked] .save-thumb { transform: translateX(18px); }
        .specimen-footer { border-top: 1px solid currentColor; padding-top: 13px; line-height: 1.5; }
        .specimen-footer span:last-child { text-align: right; }
        @media (prefers-reduced-motion: reduce) { .save-thumb { transition: none; } }
      `}</style>
      <header className="specimen-header"><span>Field &amp; form</span><span>Seed collector's archive</span></header>
      <div className={`specimen-body ${split ? 'split' : 'stack'}`}>
        <div className="specimen-art" data-art aria-hidden="true">
          <span className="art-index">Plate 01 / study</span>
          <svg viewBox="0 0 300 360" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="150" cy="175" r="105" strokeDasharray="2 6" opacity=".4" />
              <path d="M146 299C151 251 157 212 153 169C151 142 155 113 166 83" strokeWidth="2" />
              <path d="M152 239C133 208 110 202 83 204C94 227 119 243 152 239Z" />
              <path d="M151 238C129 220 110 212 83 204M104 207l7 13m8-8 7 14m6-10 6 14" opacity=".7" />
              <path d="M154 210C174 181 199 177 224 179C212 203 185 216 154 210Z" />
              <path d="M155 210C177 194 200 183 224 179m-20 4-7 12m-8-8-7 13m-7-9-7 13" opacity=".7" />
              <path d="M153 181C135 158 115 153 94 154C105 175 127 185 153 181Z" />
              <path d="M153 181C136 169 117 159 94 154m17 3 6 10m8-6 5 10m8-5 5 10" opacity=".7" />
              <path d="M155 150C174 132 190 130 208 131C199 147 178 156 155 150Z" />
              <path d="M155 150C175 141 191 135 208 131m-15 3-5 9m-8-6-5 9" opacity=".7" />
              <path d="M165 101C147 87 146 66 164 48C181 63 182 84 165 101Z" />
              <path d="M165 99C165 80 165 64 164 48m1 36-9-10m9 1 9-10" />
              <path d="M146 299h-21m21 0h20M116 310h64" opacity=".6" />
            </g>
            <g fill="currentColor"><circle cx="164" cy="48" r="2"/><circle cx="83" cy="204" r="2"/><circle cx="224" cy="179" r="2"/></g>
          </svg>
          <span className="art-caption">A botanical<br />impression</span>
        </div>
        <section className="specimen-info" data-info>
          <p className="eyebrow">The specimen / No. 01</p>
          <h1 ref={titleRef} style={{ fontSize: title?.size ?? 20 }}>{name}</h1>
          <p className="subtitle">A small wonder, kept for the seasons ahead.</p>
          <dl className="fact-list">
            <div className="fact"><dt>Collection</dt><dd>Seed archive</dd></div>
            <div className="fact"><dt>Study</dt><dd>Botanical specimen</dd></div>
            <div className="fact"><dt>Keep</dt><dd>Cool, dry &amp; out of light</dd></div>
          </dl>
          <div className="save-row"><span className="save-copy">Save to collection</span><Switch className="save-switch" aria-label="Save" checked={saved} onCheckedChange={setSaved}><SwitchThumb className="save-thumb" /></Switch></div>
        </section>
      </div>
      <footer className="specimen-footer"><span>Collected with care</span><span>For the curious grower ✳</span></footer>
    </article>
  )
}
