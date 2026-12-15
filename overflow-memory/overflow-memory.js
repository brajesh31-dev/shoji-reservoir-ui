const tag='shoji-overflow-memory';
const bound=(x,lo=0,hi=100)=>Math.max(lo,Math.min(hi,Math.round(x)));
export class ShojiOverflowMemory extends HTMLElement{
 #model={level:46,trigger:76,reset:34,alarm:false};#box;#fields;#read;
 constructor(){
  super();const rt=this.attachShadow({mode:'open'});
  rt.innerHTML=`<style>
   :host{display:block;color:#f2efdd;font:15px/1.45 system-ui,sans-serif}section{padding:clamp(13px,4vw,27px);border:1px solid #b2ad92;border-radius:17px;background:linear-gradient(149deg,#5a6555,#3a5150);box-shadow:inset 0 0 0 4px #d0cca721,0 12px 29px #2c414783}header{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap;color:#e2e9c8;font:750 .73rem ui-monospace,monospace;letter-spacing:.08em}output{color:#f7deaa}svg{display:block;width:100%;margin:13px 0;border:1px solid #afbfa5;border-radius:10px;background:#6e8e82}
   .water{transform:scaleX(var(--level,.46));transform-origin:66px center;transition:transform 570ms cubic-bezier(.16,.67,.26,1.18)}.high{transform:translateX(calc(481px*var(--high,.76)));transition:transform 360ms}.low{transform:translateX(calc(481px*var(--low,.34)));transition:transform 360ms}.light{opacity:.24;transition:opacity 420ms 170ms}[data-alarm] .light{opacity:1}
   .inputs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:.45rem .7rem}label{font-weight:690}input{width:100%;height:44px;margin:0;accent-color:#dddc9b}input:focus-visible{outline:2px solid #fff;outline-offset:3px}small{color:#d1e1d3}@media(prefers-reduced-motion:reduce){.water,.high,.low,.light{transition:none}}
   </style><section><header><span>SR / 03 · OVERFLOW MEMORY</span><output aria-live="polite"></output></header><svg viewBox="0 0 614 186" aria-hidden="true"><defs><linearGradient id="tray" x2=".8" y2="1"><stop stop-color="#c7c5a0"/><stop offset="1" stop-color="#759389"/></linearGradient><linearGradient id="water"><stop stop-color="#90b88e"/><stop offset="1" stop-color="#dce3a9"/></linearGradient><radialGradient id="lamp"><stop stop-color="#fff1b5" stop-opacity=".9"/><stop offset="1" stop-color="#dba56e" stop-opacity="0"/></radialGradient><pattern id="ticks" width="16" height="14" patternUnits="userSpaceOnUse"><path d="M0 0v14m8-14v5" stroke="#dce2bb" opacity=".57" stroke-width=".55"/></pattern></defs>
    <rect x="26" y="23" width="562" height="137" rx="19" fill="url(#tray)" stroke="#eef0c5"/><rect x="53" y="72" width="508" height="59" rx="11" fill="#2d585a" stroke="#a8c5ad"/><rect x="66" y="82" width="481" height="37" rx="7" fill="url(#ticks)"/><path class="water" d="M66 84h481v31H66Z" fill="url(#water)"/>
    <g class="low" stroke="#bcdac1" fill="#5b8e81"><path d="M59 69h14l-7 10Z"/><path d="M66 79v47" stroke-dasharray="2 2"/></g>
    <g class="high" stroke="#ffe0a2" fill="#cd9861"><path d="M59 69h14l-7 10Z"/><path d="M66 79v47" stroke-dasharray="2 2"/></g>
    <ellipse class="light" cx="495" cy="52" rx="58" ry="29" fill="url(#lamp)"/><circle class="light" cx="495" cy="52" r="8" fill="#f3cb83" stroke="#ffedaa"/><path d="M48 138h517" stroke="#e5e1b6" stroke-opacity=".62"/>
   </svg><div class="inputs"><label>Sample level<input type="range" data-key="level" min="0" max="100" value="46"></label><label>Set alarm at<input type="range" data-key="trigger" min="39" max="100" value="76"></label><label>Clear alarm at<input type="range" data-key="reset" min="0" max="71" value="34"></label></div><small>Between the two bounds the alarm retains its prior state. This is a UI simulation, not an equipment alarm.</small></section>`;
  this.#box=rt.querySelector('section');this.#fields=[...rt.querySelectorAll('input')];this.#read=rt.querySelector('output');
  for(const input of this.#fields)input.addEventListener('input',()=>this.#update({[input.dataset.key]:+input.value},true));
 }
 connectedCallback(){const seed={};for(const k of ['level','trigger','reset'])if(this.hasAttribute(k))seed[k]=+this.getAttribute(k);this.#update(seed);}
 get value(){return {...this.#model};}
 set value(v){if(v&&typeof v==='object')this.#update(v);}
 #update(v,user=false){
  const old=this.#model,level=Number.isFinite(v.level)?bound(v.level):old.level;
  const both=Number.isFinite(v.trigger)&&Number.isFinite(v.reset);
  const trigger=Number.isFinite(v.trigger)?bound(v.trigger,both?5:old.reset+5,100):old.trigger;
  const reset=Number.isFinite(v.reset)?bound(v.reset,0,trigger-5):old.reset;
  const alarm=level>=trigger?true:level<=reset?false:old.alarm;
  const changed=level!==old.level||trigger!==old.trigger||reset!==old.reset||alarm!==old.alarm;this.#model={level,trigger,reset,alarm};
  for(const el of this.#fields){const key=el.dataset.key;if(key==='trigger')el.min=String(reset+5);if(key==='reset')el.max=String(trigger-5);el.value=String(this.#model[key]);el.setAttribute('aria-valuetext',el.value+' percent');}
  this.#box.toggleAttribute('data-alarm',alarm);this.#box.style.setProperty('--level',String(level/100));this.#box.style.setProperty('--high',String(trigger/100));this.#box.style.setProperty('--low',String(reset/100));
  this.#read.value=(alarm?'Alarm held':'Alarm clear')+' · '+level+'%';
  if(user&&changed)this.dispatchEvent(new CustomEvent('shoji-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,ShojiOverflowMemory);
