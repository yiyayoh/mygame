import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { startServer } from './server.mjs';
import { createTestPage } from './browser.mjs';
const server=await startServer();
const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
try{
 const p=await createTestPage(b,{viewport:{width:360,height:780}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install();
 await p.goto((process.env.GAME_URL||server.url+'/index.html')+'?fast');
 await p.click('#btn-title-settings');
 await p.selectOption('#setting-auto','65');
 await p.click('#settings-close');
 await p.click('#btn-new');
 await p.waitForSelector('#next-hint:not(.hidden)');
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('seventh-classroom/save')));
 const initial=(await state()).history.length;
 await p.clock.fastForward(12000);
 assert((await state()).history.length>initial);
 await p.click('#btn-settings');
 const paused=(await state()).history.length;
 await p.clock.fastForward(15000);
 assert.equal((await state()).history.length,paused);
 await p.selectOption('#setting-auto','0');
 await p.click('#settings-close');
 await p.clock.fastForward(15000);
 assert.equal((await state()).history.length,paused);
 await p.click('#btn-settings');
 await p.selectOption('#setting-auto','105');
 await p.click('#settings-close');
 for(let i=0;i<70 && !(await p.locator('[data-read]').count());i++){
   await p.clock.fastForward(22000);
   await p.waitForTimeout(10);
 }
 assert(await p.locator('[data-read]').count());
 const hub=await state();
 await p.clock.fastForward(60000);
 assert.deepEqual(await state(),hub);
 assert.deepEqual(errors,[]);
 console.log('PASS');
}finally{await b.close();await server.close()}
