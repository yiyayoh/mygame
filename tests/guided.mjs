import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';
import { createTestPage } from './browser.mjs';
const server=await startServer();
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
try {
 for (const [choice,width] of [[0,1280],[1,360]]) {
  const page=await createTestPage(browser,{viewport:{width,height:780}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.GAME_URL || server.url+'/index.html')+'?fast');
  await page.click('#btn-new',{timeout:3000});
  let reloaded=false;
  for(let j=0;j<15;j++){
   const result=await page.evaluate(async ({choice,reloaded})=>{
    const one=s=>document.querySelector(s);
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    let idle=0;
    for(let i=0;i<2000;i++){
     if(one('#ending.show'))return 'done';
     if(one('#next-hint:not(.hidden)')){one('#log').click();await wait(0);continue;}
     const s=JSON.parse(localStorage.getItem('seventh-classroom/save'));
     if(s?.playback){await wait(5);continue;}
     if (reloaded && s?.hub==='hub3' && s.margin!==['first','last'][choice]) throw Error('margin lost');
     if(!reloaded && one('.margin-choice')){
       document.querySelectorAll('.margin-choice button')[choice].click();return 'reload';
     }
     const btn=one('[data-goal]')||(choice && one('[data-round]'))||one('[data-read]')||one('[data-review-start]')||document.querySelectorAll('[data-option]')[choice]||document.querySelectorAll('[data-choice]')[choice];
     if(btn){
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('width');
      btn.click();idle=0;
     }else if(++idle>50)throw Error('stalled '+[s?.mode,s?.hub,s?.ded,s?.q]);
     await wait(2);
    }
    return 'limit';
   },{choice,reloaded});
   assert.deepEqual(errors,[]);
   if(result==='reload'){reloaded=true;await page.reload();await page.click('#btn-continue');continue;}
   assert.equal(result,'done');break;
  }
  assert(reloaded);assert(await page.locator('#ending.show').count());
  const report=await page.evaluate(()=>JSON.parse(localStorage.getItem('seventh-classroom/reports'))[0]);
  assert.equal(report.mistakes,0);assert.equal(report.assisted,33);
  console.log('PASS',width,report.assisted);await page.close();
 }
} finally {await browser.close();await server.close();}
