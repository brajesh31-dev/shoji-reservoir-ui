const tag='shoji-rain-yield';
const bound=(v,min,max)=>Math.min(max,Math.max(min,Math.round(v)));
const config={rain:[0,60,' millimeters'],area:[10,120,' square meters'],capture:[20,100,' percent']};
export class ShojiRainYield extends HTMLElement{
 #model={rain:12,area:60,capture:70};#panel;#inputs;#out;
 constructor(){
  super();const r=this.attachShadow({mode:'open'});
  const marks=Array.from({length:12},(_,i)=>'<path d="M'+(140+i*32)+' 82v'+(15+i%4*4)+'" opacity="'+(.34+i%4*.16)+'"/>').join('');
  r.innerHTML=`<style>
   :host{display:block;color:#f4f0df;font:15px/1.5 system-ui,sans-serif}section{background:linear-gradient(146deg,#686854,#3c514b 65%,#334954);border:1px solid #a4ad95;border-radius:17px;padding:clamp(13px,4vw,26px);box-shadow:inset 0 0 0 4px #d2ce9c20,0 10px 29px #2b404879}header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4rem;color:#dfdfb7;font:750 .73rem ui-monospace,monospace;letter-spacing:.08em}output{color:#fff1b4}svg{display:block;width:100%;border:1px solid #b8bc9f;border-radius:10px;margin:13px 0;background:#849885}
   .rain{opacity:calc(.13 + var(--rain,.2)*.75);transform:translateY(calc(var(--rain,.2)*9px));transition:opacity 250ms,transform 450ms}.roof{transform-origin:310px 93px;transform:scaleX(calc(.58 + var(--area,.45)*.5));transition:transform 445ms cubic-bezier(.15,.65,.2,1.1)}.catch{transform:scaleX(var(--yield,.072));transform-origin:126px 0;transition:transform 650ms 105ms cubic-bezier(.19,.67,.24,1)}.inlet{opacity:calc(.15 + var(--capture,.7)*.66);transition:opacity 385ms 60ms}
   .inputs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(110px,100%),1fr));gap:.35rem .7rem}label{font-weight:690}input{width:100%;height:44px;margin:0;accent-color:#cde1a7}input:focus-visible{outline:2px solid #fff;outline-offset:3px}small{display:block;color:#d5e0ce}@media(prefers-reduced-motion:reduce){.rain,.roof,.catch,.inlet{transition:none}}
  </style><section><header><span>SR / 02 · RAIN YIELD</span><output aria-live="polite"></output></header><svg viewBox="0 0 620 181" aria-hidden="true"><defs><linearGradient id="paper" x2=".8" y2="1"><stop stop-color="#e6d6ae"/><stop offset="1" stop-color="#8ba491"/></linearGradient><linearGradient id="green"><stop stop-color="#a7c193"/><stop offset="1" stop-color="#689d85"/></linearGradient><pattern id="lines" width="20" height="17" patternUnits="userSpaceOnUse"><path d="M0 0h20v17" stroke="#667956" stroke-width=".45" opacity=".32" fill="none"/></pattern></defs>
   <rect width="620" height="181" fill="url(#paper)"/><rect x="19" y="17" width="584" height="146" rx="16" fill="url(#lines)" stroke="#a3ad8a"/><g class="rain" transform="translate(0 -48)" stroke="#e7f5d3" fill="none">${marks}</g>
   <g class="roof"><path d="M145 97 303 55l173 42v15H145z" fill="#7b8464" stroke="#e8dbac"/><path d="m149 99 154-39 168 39m-303 7h292" stroke="#e4d7a8" fill="none"/><path d="M208 98l95-33 83 31" stroke="#b0bc91" fill="none"/></g>
   <path class="inlet" d="M310 113v21" stroke="#eef1ba" stroke-width="5" stroke-linecap="round"/><rect x="119" y="133" width="381" height="22" rx="6" fill="#556e62" stroke="#d0d9b1"/><path class="catch" d="M126 139h366v10H126Z" fill="url(#green)"/><path d="M138 140h344" stroke="#deebc5" stroke-opacity=".48"/>
  </svg><div class="inputs"><label>Rainfall<input type="range" data-key="rain" min="0" max="60" value="12"></label><label>Catchment area<input type="range" data-key="area" min="10" max="120" value="60"></label><label>Capture efficiency<input type="range" data-key="capture" min="20" max="100" value="70"></label></div><small>Approximate yield = millimeters × square meters × captured fraction. This is not a measured collection volume.</small></section>`;
  this.#panel=r.querySelector('section');this.#inputs=[...r.querySelectorAll('input')];this.#out=r.querySelector('output');
  for(const el of this.#inputs)el.addEventListener('input',()=>this.#update({...this.#model,[el.dataset.key]:+el.value},true));
 }
 connectedCallback(){const seed={...this.#model};for(const k in seed)if(this.hasAttribute(k))seed[k]=+this.getAttribute(k);this.#update(seed);}
 get value(){const d=this.#model;return {...d,liters:Math.round(d.rain*d.area*d.capture/100)};}
 set value(v){if(v&&typeof v==='object')this.#update({...this.#model,...v});}
 #update(v,user=false){
  const next={...this.#model};for(const k of Object.keys(config)){const [lo,hi]=config[k];if(Number.isFinite(v[k]))next[k]=bound(v[k],lo,hi);}
  const changed=Object.keys(next).some(k=>next[k]!==this.#model[k]);this.#model=next;
  for(const input of this.#inputs){const key=input.dataset.key;input.value=String(next[key]);input.setAttribute('aria-valuetext',next[key]+config[key][2]);}
  const total=this.value.liters;this.#panel.style.setProperty('--rain',String(next.rain/60));this.#panel.style.setProperty('--area',String((next.area-10)/110));this.#panel.style.setProperty('--capture',String(next.capture/100));this.#panel.style.setProperty('--yield',String(total/7200));this.#out.value=total+' L estimated';
  if(user&&changed)this.dispatchEvent(new CustomEvent('shoji-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,ShojiRainYield);
