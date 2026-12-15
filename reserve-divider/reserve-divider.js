const tag='shoji-reserve-divider',TOTAL=100,BASE=102,RAIL=446,RAIL_Y=277;
const bound=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const sane=(raw,backup)=>Number.isFinite(raw)?Math.round(raw):backup;
const mix=(a,b,t)=>a+(b-a)*t;
const phase=(t,a,b)=>{const p=bound((t-a)/(b-a),0,1);return p*p*(3-2*p);};
const cylinder=(left,volume,shift)=>{
 const y=219-volume*1.42;
 return 'M'+left+' '+y+'q41 '+(-10+shift)+' 83 0t83 0v175H'+left+'Z';
};

export class ShojiReserveDivider extends HTMLElement{
 #left=56;#minLeft=25;#minRight=18;#view={rail:56,water:56};#frame=0;#drag=null;
 #root;#plot;#svg;#in;#leftField;#rightField;#read;#motion;
 constructor(){
  super();const root=this.attachShadow({mode:'open'});
  const drops=Array.from({length:92},(_,i)=>{const x=21+i*97%613,y=17+(i*i*31+i*13)%247,d=3+i%15;return '<path d="M'+x+' '+y+'l'+(-d*.27)+' '+d+'" opacity="'+(.15+i%6*.11)+'"/>';}).join('');
  const grid=Array.from({length:5},(_,i)=>'<path d="M'+(168+i*24)+' 42v211m0-211h26" opacity="'+(.15+i%2*.14)+'"/>').join('');
  root.innerHTML=`<style>
  :host{display:block;color:#f8efdb;font:15px/1.5 system-ui,sans-serif}section{padding:clamp(13px,4vw,29px);border:1px solid #a7a795;border-radius:18px;background:linear-gradient(144deg,#575e52,#344746 62%,#334249);box-shadow:inset 0 0 0 4px #d2c6a022,inset 0 0 0 5px #e0ce9c64,0 15px 43px #2a313587}header{display:flex;justify-content:space-between;gap:.37em .8em;flex-wrap:wrap;align-items:baseline;color:#e7dbb6;font:750 .74rem/1.5 ui-monospace,monospace;letter-spacing:.1em}output{color:#fff5cb;letter-spacing:.03em}
  .plot{position:relative;margin:13px 0;border:1px solid #b3b898;border-radius:12px;overflow:hidden;background:#8f9d88;touch-action:none;cursor:grab}.plot[data-held]{cursor:grabbing}svg{display:block;width:100%;height:auto;user-select:none}
  .floors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:.35rem .8rem}label{display:block;font-weight:690}input{display:block;width:100%;height:44px;margin:0;accent-color:#d4dda7}input:focus-visible{outline:2px solid white;outline-offset:3px}.hint{margin:.5rem 0 0;color:#d6e0ce;font-size:.85rem}
  </style><section><header><span>SR / 01 · RESERVE DIVIDER</span><output aria-live="polite"></output></header>
  <div class="plot" aria-hidden="true"><svg viewBox="0 0 650 312" focusable="false"><defs>
   <linearGradient id="screen" x2=".76" y2="1"><stop stop-color="#eee0b6"/><stop offset=".46" stop-color="#b9bb96"/><stop offset="1" stop-color="#6f8a7e"/></linearGradient>
   <linearGradient id="wood" x2=".71" y2="1"><stop stop-color="#c2ad82"/><stop offset=".26" stop-color="#ae946e"/><stop offset=".63" stop-color="#797653"/><stop offset="1" stop-color="#576953"/></linearGradient>
   <linearGradient id="glass" x2=".78" y2="1"><stop stop-color="#fbe6b2" stop-opacity=".29"/><stop offset=".28" stop-color="#d1e9ca" stop-opacity=".39"/><stop offset=".58" stop-color="#5c9c92" stop-opacity=".13"/><stop offset="1" stop-color="#2f6163" stop-opacity=".54"/></linearGradient>
   <linearGradient id="water" x2=".77" y2="1"><stop stop-color="#b8d7a6"/><stop offset=".27" stop-color="#75ac99"/><stop offset=".65" stop-color="#4b877b"/><stop offset="1" stop-color="#31635f"/></linearGradient>
   <linearGradient id="flow"><stop stop-color="#aaccaa" stop-opacity="0"/><stop offset=".46" stop-color="#f5f8bd" stop-opacity=".92"/><stop offset="1" stop-color="#aaccaa" stop-opacity="0"/></linearGradient>
   <pattern id="paper" width="15" height="13" patternUnits="userSpaceOnUse"><path d="M1 4l12-1M2 9l5-1m1 4 6-1" fill="none" stroke="#fff0cc" stroke-width=".58" opacity=".52"/></pattern>
   <clipPath id="left"><rect x="71" y="70" width="166" height="149" rx="21"/></clipPath><clipPath id="right"><rect x="413" y="70" width="166" height="149" rx="21"/></clipPath>
   <filter id="cast" x="-20%" y="-22%" width="146%" height="156%"><feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#263d3d" flood-opacity=".59"/></filter>
  </defs><rect width="650" height="312" fill="url(#screen)"/><rect x="11" y="12" width="628" height="286" rx="15" fill="url(#paper)" stroke="#869075"/>
  <path d="M24 48V26h35m567 22V26h-35M24 264v21h35m567-21v21h-35" stroke="#807a5e" fill="none"/>
  <path d="M33 42h582m-582 41h582m-582 41h582m-582 40h582m-582 41h582m-582 41h582M61 27v239m103-239v239m107-239v239m106-239v239m106-239v239m105-239v239" stroke="#8b8c69" stroke-width="2" opacity=".55"/>
  <g fill="none" stroke="#f3edcc" stroke-width=".77">${drops}</g>
  <g filter="url(#cast)"><rect x="65" y="63" width="178" height="164" rx="25" fill="#7d988a" stroke="#f5dfaa"/>
   <rect x="407" y="63" width="178" height="164" rx="25" fill="#7d988a" stroke="#f5dfaa"/>
   <rect x="71" y="70" width="166" height="149" rx="21" fill="url(#glass)" stroke="#b7ccb1"/><rect x="413" y="70" width="166" height="149" rx="21" fill="url(#glass)" stroke="#b7ccb1"/>
   <g clip-path="url(#left)"><path class="left-water" fill="url(#water)" stroke="#d8e7b5" stroke-width="1.5"/><g fill="none" stroke="#fbebbc" stroke-width="1.35">${grid}</g><path d="M70 145 207 63l22 5-145 106Z" fill="#eef5c4" opacity=".21"/></g>
   <g clip-path="url(#right)"><path class="right-water" fill="url(#water)" stroke="#d8e7b5" stroke-width="1.5"/><g transform="translate(342 0)" fill="none" stroke="#fbebbc" stroke-width="1.35">${grid}</g><path d="m414 157 136-89 24 4-146 110z" fill="#f5eec6" opacity=".21"/></g>
   <path d="M242 178h68v-22h30v22h65" fill="none" stroke="#4e635c" stroke-width="16" stroke-linecap="round"/><path d="M241 178h70v-22h28v22h68" fill="none" stroke="#aeb697" stroke-width="8" stroke-linecap="round"/><path class="flow" d="M243 178h68v-22h28v22h67" fill="none" stroke="url(#flow)" stroke-width="5" opacity="0"/>
   <path d="M243 182h67v-23h29v23h65" fill="none" stroke="#dde1a6" stroke-opacity=".62" stroke-width="1"/>
   <circle cx="325" cy="155" r="20" fill="url(#wood)" stroke="#eddb9c"/><path class="valve" d="M308 155h34m-17-17v34" stroke="#645f49" stroke-width="2.4"/>
   <path d="M88 80h128m214 0h128" stroke="#e8e6bb" stroke-opacity=".67" stroke-width="1.3"/>
  </g>
  <g font-family="ui-monospace,monospace" fill="#2b4a45" text-anchor="middle"><text x="154" y="55" font-size="12" font-weight="750" letter-spacing="2">LEFT</text><text x="497" y="55" font-size="12" font-weight="750" letter-spacing="2">RIGHT</text><text class="left-level" x="154" y="251" font-size="17" font-weight="750"></text><text class="right-level" x="497" y="251" font-size="17" font-weight="750"></text></g>
  <rect x="94" y="267" width="462" height="21" rx="8" fill="#676c58" stroke="#e4daab"/><path d="M102 277h446" stroke="#c3cbb0" stroke-width="2.2"/>
  <path class="allowed" d="M102 277h446" stroke="#daf1b3" stroke-width="3.5" stroke-dasharray="3 3"/>
  <g class="cursor"><path d="M-14-7h28v14h-28Z" fill="url(#wood)" stroke="#fff1b8" stroke-width="1.2"/><path d="M-5-5v10m5-10v10m5-10v10" stroke="#57624a" stroke-width="1.05"/></g>
  </svg></div>
  <label for="share">Water left, liters</label><input id="share" type="range" min="25" max="82" step="1" value="56" aria-describedby="hint">
  <div class="floors"><label>Left minimum reserve<input type="range" data-floor="left" min="0" max="82" step="1" value="25"></label><label>Right minimum reserve<input type="range" data-floor="right" min="0" max="75" step="1" value="18"></label></div>
  <p class="hint" id="hint">Drag the allocation grip or use the native ranges. Minimum reserves bound the split; the two volumes always total 100 liters.</p></section>`;
  this.#root=root;this.#plot=root.querySelector('.plot');this.#svg=root.querySelector('svg');this.#in=root.querySelector('#share');this.#leftField=root.querySelector('[data-floor=left]');this.#rightField=root.querySelector('[data-floor=right]');this.#read=root.querySelector('output');this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#in.addEventListener('input',()=>this.#update({left:+this.#in.value},true));
  this.#leftField.addEventListener('input',()=>this.#update({minLeft:+this.#leftField.value},true));
  this.#rightField.addEventListener('input',()=>this.#update({minRight:+this.#rightField.value},true));
  for(const e of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])this.#plot.addEventListener(e,ev=>this.#gesture(ev));
 }
 connectedCallback(){const config={};for(const [attr,key] of [['value','left'],['min-left','minLeft'],['min-right','minRight']])if(this.hasAttribute(attr))config[key]=Number(this.getAttribute(attr));this.#update(config,false);}
 disconnectedCallback(){this.#stop();this.#drag=null;this.#plot.removeAttribute('data-held');}
 get value(){return {left:this.#left,right:TOTAL-this.#left,minLeft:this.#minLeft,minRight:this.#minRight,total:TOTAL};}
 set value(raw){if(raw&&typeof raw==='object')this.#update(raw,false);}
 #sync(){
  this.#in.min=String(this.#minLeft);this.#in.max=String(TOTAL-this.#minRight);this.#in.value=String(this.#left);this.#in.setAttribute('aria-valuetext',this.#left+' liters left; '+(TOTAL-this.#left)+' right');
  this.#leftField.max=String(TOTAL-this.#minRight);this.#rightField.max=String(TOTAL-this.#minLeft);
  for(const [field,val] of [[this.#leftField,this.#minLeft],[this.#rightField,this.#minRight]]){field.value=String(val);field.setAttribute('aria-valuetext',val+' liters');}
  this.#read.value=this.#left+' L left · '+(TOTAL-this.#left)+' L right';
  this.#root.querySelector('.allowed').setAttribute('d','M'+(BASE+this.#minLeft/100*RAIL)+' '+RAIL_Y+'H'+(BASE+(TOTAL-this.#minRight)/100*RAIL));
 }
 #update(raw,user,dragged=false){
  const prev=this.value,hasLeft=Number.isFinite(raw.minLeft),hasRight=Number.isFinite(raw.minRight);
  let a=sane(raw.minLeft,this.#minLeft),b=sane(raw.minRight,this.#minRight);
  if(hasLeft&&hasRight){a=bound(a);b=bound(b,0,TOTAL-a);}
  else if(hasLeft)a=bound(a,0,TOTAL-b);
  else if(hasRight)b=bound(b,0,TOTAL-a);
  this.#minLeft=a;this.#minRight=b;this.#left=bound(sane(raw.left,this.#left),a,TOTAL-b);
  const changed=this.#left!==prev.left||a!==prev.minLeft||b!==prev.minRight;
  this.#sync();if(user)this.#animate(!dragged,changed);else this.#rest();
  if(user&&changed)this.dispatchEvent(new CustomEvent('shoji-change',{detail:this.value,bubbles:true,composed:true}));
 }
 #stop(){cancelAnimationFrame(this.#frame);this.#frame=0;}
 #rest(){this.#stop();this.#render(this.#left,this.#left,0);}
 #gesture(e){
  const transform=this.#svg.getScreenCTM();if(!transform)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(transform.inverse()),type=e.type;
  if(type==='pointerdown'){
   if(!e.isPrimary||e.button!==0||this.#drag||Math.abs(p.y-RAIL_Y)>26||Math.abs(p.x-(BASE+this.#view.rail/100*RAIL))>38)return;
   this.#stop();this.#drag={id:e.pointerId,offset:p.x-(BASE+this.#view.rail/100*RAIL)};this.#plot.dataset.held='';this.#plot.setPointerCapture(e.pointerId);return;
  }
  const drag=this.#drag;if(!drag||drag.id!==e.pointerId)return;
  const amount=bound((p.x-drag.offset-BASE)/RAIL*100,this.#minLeft,TOTAL-this.#minRight);
  if(type==='pointermove'){
   if(!this.#motion.matches&&Math.abs(p.y-RAIL_Y)<35)this.#render(amount,mix(this.#view.water,amount,.59),(amount-this.#view.water)/42);
   return;
  }
  this.#drag=null;this.#plot.removeAttribute('data-held');
  if(this.#plot.hasPointerCapture(e.pointerId))this.#plot.releasePointerCapture(e.pointerId);
  if(type==='pointerup'&&Math.abs(p.y-RAIL_Y)<34)this.#update({left:Math.round(amount)},true,true);
  else this.#animate(false,false);
 }
 #animate(primed,impact){
  this.#stop();const from={...this.#view},target=this.#left;if(!this.isConnected||this.#motion.matches||(!impact&&from.rail===target&&from.water===target)){this.#rest();return;}
  const time=primed?740:430,start=performance.now(),shift=target-from.rail;
  const draw=now=>{
   const t=bound((now-start)/time,0,1);if(!this.isConnected)return;if(t>=1||this.#motion.matches){this.#rest();return;}
   const v=phase(t,primed?.15:0,.71)-(primed?.065*(phase(t,0,.11)-phase(t,.11,.25)):0)+.075*(phase(t,.69,.8)-phase(t,.80,.99));
   const rail=bound(from.rail+shift*v,this.#minLeft,TOTAL-this.#minRight);
   const water=mix(from.water,target,phase(t,.19,.94)),pulse=Math.sign(target-from.water||shift)*(phase(t,.17,.51)-phase(t,.55,.99));
   this.#render(rail,water,pulse);this.#frame=requestAnimationFrame(draw);
  };
  this.#frame=requestAnimationFrame(draw);
 }
 #render(rail,water,pulse){
  this.#view={rail,water};const q=s=>this.#root.querySelector(s);
  q('.cursor').setAttribute('transform','translate('+(BASE+rail/100*RAIL)+' '+RAIL_Y+')');
  q('.left-water').setAttribute('d',cylinder(71,water,pulse*5));q('.right-water').setAttribute('d',cylinder(413,TOTAL-water,-pulse*5));
  const left=Math.round(water);q('.left-level').textContent=left+' L';q('.right-level').textContent=(TOTAL-left)+' L';
  q('.valve').setAttribute('transform','rotate('+((rail-50)*.72)+' 325 155)');
  q('.flow').setAttribute('opacity',String(Math.min(.93,Math.abs(pulse))));q('.flow').setAttribute('stroke-dasharray','43 95');q('.flow').setAttribute('stroke-dashoffset',String(pulse*120));
 }
}
if(!customElements.get(tag))customElements.define(tag,ShojiReserveDivider);
