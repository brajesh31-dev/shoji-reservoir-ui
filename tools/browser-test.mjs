import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.txt':'text/plain','.json':'application/json'};
const dist=resolve('dist');
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const name=url.pathname.endsWith('/') ? url.pathname+'index.html':url.pathname;
    const file=join(dist,name);
    if(!file.startsWith(dist+'/'))throw new Error('Invalid path');
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':type[extname(file)]??'text/plain'});
    res.end(body);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  const binary=process.env.CHROME_PATH??['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
  browser=await chromium.launch({headless:true,...(binary?{executablePath:binary}:{}),args:['--no-sandbox']});
  const origin='http://127.0.0.1:'+server.address().port;
  const slugs=['reserve-divider','rain-yield','overflow-memory'];
  const tags=slugs.map(s=>'shoji-'+s);
  const frames=[];
  for(const cfg of [{width:1024,height:840,reducedMotion:'no-preference'},{width:390,height:820,reducedMotion:'reduce',hasTouch:true}]){
    const page=await browser.newPage({viewport:{width:cfg.width,height:cfg.height},reducedMotion:cfg.reducedMotion,hasTouch:Boolean(cfg.hasTouch)});
    const faults=[];page.on('pageerror',e=>faults.push(e.message));page.on('response',r=>{if(r.status()>=400)faults.push(r.status()+' '+r.url());});
    assert.equal((await page.goto(origin+'/')).status(),200);
    for(const tag of tags)assert.equal(await page.locator(tag).count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const slug of slugs){
      assert.equal((await page.goto(origin+'/'+slug+'/')).status(),200);
      const tag='shoji-'+slug,widget=page.locator(tag),art=widget.locator('svg');
      await art.waitFor();
      assert.deepEqual(await page.evaluate(t=>t.filter(n=>customElements.get(n)),tags),[tag]);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.evaluate(()=>{window.events=[];document.addEventListener('shoji-change',e=>events.push({target:e.target.localName,bubbles:e.bubbles,composed:e.composed,detail:e.detail}));});
      const last=()=>page.evaluate(()=>events.at(-1));
      const value=()=>widget.evaluate(e=>e.value);
      if(slug==='reserve-divider'){
        const range=widget.getByRole('slider',{name:'Water left, liters'});
        const loc=(left,y=277)=>art.evaluate((svg,[left,y])=>{const p=new DOMPoint(102+left/100*446,y).matrixTransform(svg.getScreenCTM());return {x:p.x,y:p.y};},[left,y]);
        const shape=(left,minLeft=25,minRight=18)=>({left,right:100-left,minLeft,minRight,total:100});
        assert.deepEqual(await value(),shape(56));
        if(cfg.hasTouch){
          const session=await page.context().newCDPSession(page),from=await loc(56),to=await loc(34);
          await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
          for(let n=1;n<=9;n++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*n/9,y:from.y}]});
          assert.equal((await value()).left,56,'touch preview is not committed');
          await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
          assert.deepEqual((await last()).detail,shape(34));
          assert.equal(await widget.locator('.left-level').textContent(),'34 L');
        }else{
          await widget.evaluate(e=>{
            const r=e.shadowRoot,grip=r.querySelector('.cursor'),flow=r.querySelector('.flow'),l=r.querySelector('.left-level'),right=r.querySelector('.right-level');
            window.samples=[];const ob=new MutationObserver(()=>samples.push([grip.getAttribute('transform'),Number(flow.getAttribute('opacity')),parseInt(l.textContent),parseInt(right.textContent)]));
            ob.observe(grip,{attributes:true});setTimeout(()=>ob.disconnect(),1150);
          });
          if(process.env.SHOJI_QA)frames.push(await art.screenshot());
          await range.focus();await range.press('Home');
          assert.deepEqual((await last()).detail,shape(25));
          assert.equal(await range.getAttribute('aria-valuetext'),'25 liters left; 75 right');
          if(process.env.SHOJI_QA){await page.waitForTimeout(270);frames.push(await art.screenshot());}
          await page.waitForTimeout(850);
          if(process.env.SHOJI_QA)frames.push(await art.screenshot());
          const samples=await page.evaluate(()=>window.samples),x=s=>Number(s[0].match(/translate\(([-+\d.e]+)/)[1]);
          assert(samples.some(s=>x(s)>102+.56*446+3),'valve takes up away from travel');
          assert(samples.some(s=>s[1]>.65),'water conduit flash rendered');
          assert(samples.every(s=>s[2]+s[3]===100),'visual water is conserved in every sampled frame');
          assert(samples.some(s=>x(s)<102+.40*446&&s[2]>45),'valve leads the water level');
          const a=await loc(25),b=await loc(71);
          await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:8});assert.equal((await value()).left,25);await page.mouse.up();
          assert.deepEqual((await last()).detail,shape(71));await page.waitForTimeout(500);
          const count=await page.evaluate(()=>events.length),from=await loc(71),hover=await loc(44);
          await widget.locator('.plot').evaluate(n=>n.addEventListener('pointerdown',e=>window.pid=e.pointerId,{once:true}));
          await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(hover.x,hover.y,{steps:6});
          const pointerId=await page.evaluate(()=>pid);await widget.locator('.plot').dispatchEvent('pointercancel',{pointerId});await page.mouse.up();
          assert.equal(await page.evaluate(()=>events.length),count);assert.deepEqual(await value(),shape(71));
          await page.waitForTimeout(480);
          const invalid=await loc(44,201);await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(invalid.x,invalid.y,{steps:6});await page.mouse.up();
          assert.equal(await page.evaluate(()=>events.length),count);assert.deepEqual(await value(),shape(71));
        }
        const floor=widget.getByRole('slider',{name:'Left minimum reserve'});
        await floor.focus();await floor.press('End');
        assert.deepEqual((await last()).detail,shape(82,82,18));
        assert.equal(await range.getAttribute('min'),'82');assert.equal(await range.getAttribute('max'),'82');
        const n=await page.evaluate(()=>events.length);
        await widget.evaluate(e=>e.value={minLeft:80,minRight:70,left:18});
        assert.deepEqual(await value(),shape(80,80,20));assert.equal(await page.evaluate(()=>events.length),n);
        assert.equal((await last()).target,tag);assert((await last()).composed&&(await last()).bubbles);
      }
      if(slug==='rain-yield'){
        const rain=widget.getByRole('slider',{name:'Rainfall'});await rain.focus();await rain.press('Home');
        assert.deepEqual((await last()).detail,{rain:0,area:60,capture:70,liters:0});
        await rain.press('End');assert.deepEqual((await last()).detail,{rain:60,area:60,capture:70,liters:2520});
      }
      if(slug==='overflow-memory'){
        const level=widget.getByRole('slider',{name:'Sample level'});await level.focus();await level.press('End');
        assert.deepEqual((await last()).detail,{level:100,trigger:76,reset:34,alarm:true});
        await level.fill('60');assert.deepEqual((await last()).detail,{level:60,trigger:76,reset:34,alarm:true});
        await level.press('Home');assert.deepEqual((await last()).detail,{level:0,trigger:76,reset:34,alarm:false});
        const low=widget.getByRole('slider',{name:'Clear alarm at'});
        await low.focus();await low.press('End');assert.equal((await value()).reset,71);assert.equal((await value()).trigger,76);
        if(cfg.reducedMotion==='reduce')assert.equal(await widget.locator('.water').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
      }
    }
    assert.deepEqual(faults,[]);
    console.log('Shoji Reservoir '+cfg.width+' px ('+cfg.reducedMotion+'): 3 independent routes, physical drag/cancel, conserved volumes and bounded reserves, yield and hysteresis behavior');
    await page.close();
  }
  if(process.env.SHOJI_QA){
    const page=await browser.newPage({viewport:{width:1480,height:498}});
    const names=['56 / 44 L · at rest','Valve leads · water follows','25 / 75 L · settled'];
    await page.setContent('<style>*{box-sizing:border-box}body{margin:0;padding:30px;background:#384b44;color:#f6f1d2;font:18px/1.5 system-ui}h1,p{margin:.2em 0 .8em}main{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}figure{margin:0;padding:9px;background:#506354;border:1px solid #b2c3a2;border-radius:13px}img{width:100%;display:block;border-radius:8px}figcaption{margin:8px 4px;color:#e1ead1}</style><h1>Shoji Reservoir · conserved water study</h1><p>Chromium frames from using the native allocation range. The two levels always total 100 liters.</p><main>'+frames.map((b,i)=>'<figure><img src="data:image/png;base64,'+b.toString('base64')+'"><figcaption>'+names[i]+'</figcaption></figure>').join('')+'</main>');
    await page.screenshot({path:process.env.SHOJI_QA,fullPage:true});
  }
}finally{await browser?.close();server.close();}
