import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir =
  process.argv[2] || fileURLToPath(new URL('./results', import.meta.url));
const data = JSON.parse(readFileSync(join(dir, 'run.json'), 'utf8'));
const items = data.reviews
  .map(({ id, stage, votes, winner }, index) => {
    const name = id === 'signal' ? 'Signal Press' : 'Quiet Atlas';
    const order = votes[0].order;
    return `<section id="pair${index}"><h2>${name} <small>${stage === 'first' ? 'First pass' : 'After feedback'}</small></h2>
 <div class="pair">${order.map((arm, i) => `<figure><figcaption>${i ? 'Y' : 'X'}</figcaption><a href="${id}-${arm}-${stage}/1440.png"><img loading="eager" width="1440" height="900" alt="${name} submission ${i ? 'Y' : 'X'}" src="${id}-${arm}-${stage}/1440.png"></a></figure>`).join('')}</div>
 <details><summary>Reveal builders and blind votes</summary>${order
   .map((arm, i) => {
     const run = data.runs.find(
       (r) => r.id === id && r.stage === stage && r.arm === arm,
     );
     return `<p><b>${i ? 'Y' : 'X'} · ${arm === 'guided' ? 'Design Theory' : 'Bare Sol'}</b> · ${run.usage.lessCache.toLocaleString('en-US')} Sol tokens excluding cache · ${run.pass}/5 functional checks · ${run.fold}/5 actions above fold</p>`;
   })
   .join(
     '',
   )}<p>Astra chose ${votes.map((v) => v.winner).join(' then ')} in reversed presentations. <b>${winner === 'split' ? 'Inconclusive' : winner}</b></p></details></section>`;
  })
  .join('');
writeFileSync(
  join(dir, 'index.html'),
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Design Theory · Blind review</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f4ee;color:#22251e;font:16px/1.5 system-ui}main{max-width:1680px;margin:auto;padding:4vw}h1,h2{letter-spacing:-.045em;line-height:1.06}h1{font:500 clamp(40px,6vw,88px)/1 Georgia;letter-spacing:-.05em;margin:.35em 0}h2{font-size:clamp(28px,3vw,46px)}nav{position:sticky;top:0;background:#f5f4ee;padding:14px 0;border-bottom:1px solid #999;display:flex;gap:6px;flex-wrap:wrap;z-index:1}button,summary{cursor:pointer;padding:11px 15px;border:1px solid #76796c;border-radius:6px;font:inherit;background:transparent;color:inherit}button[aria-pressed=true]{background:#203c29;color:white}section{margin:54px 0 80px}figure{margin:0;min-width:0;flex:1}figcaption,small,header{font:600 13px monospace;letter-spacing:.04em;text-transform:uppercase}figcaption{margin-bottom:10px}img{width:100%;height:auto;display:block;box-shadow:0 1px 9px #20201016}.pair{display:flex;gap:2vw}details{margin-top:18px}body[data-width="360"] .pair{max-width:760px}p{max-width:80ch}body[data-width="360"] figure{max-width:360px}@media(max-width:700px){.pair{flex-direction:column;gap:20px}small{display:block;margin-top:8px}}</style>
<main><header>Design Theory / paired study 01</header><h1>Which would you ship?</h1><p>Two briefs, the same authoring model and one browser revision each. Inspect both before revealing the labels. The image links include the conditions. Open any image at full size. These are stills. The interaction checks ran separately.</p><nav aria-label="Capture width"><button data-w="360" aria-pressed="false">Phone</button><button data-w="820" aria-pressed="false">Tablet</button><button data-w="1440" aria-pressed="true">Desktop</button></nav>${items}</main>
<script>for(const b of document.querySelectorAll('button'))b.onclick=()=>{const w=b.dataset.w;document.body.dataset.width=w;for(const x of document.querySelectorAll('button'))x.setAttribute('aria-pressed',String(b===x));for(const a of document.querySelectorAll('figure a')){const img=a.firstChild;img.width=w;img.height=({360:740,820:1024,1440:900})[w];img.src=a.href=a.getAttribute('href').replace(/\\d+\\.png$/,w+'.png')}}</script></html>`,
);
