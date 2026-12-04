import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

// Serve only actual built files under a repository prefix; no SPA/dev-server fallback.
const root=resolve('dist');const prefix='/wilker-digital-studio/';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(!pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  const file=resolve(root,decodeURIComponent(pathname.slice(prefix.length))||'index.html');
  if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  try{const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(bytes);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(4174,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];const failed=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
  const base=`http://127.0.0.1:4174${prefix}`;
  await page.goto(base);await page.waitForLoadState('networkidle');
  assert(await page.getByRole('heading',{name:/O próximo capítulo/}).isVisible());
  await mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/pages-home.png',fullPage:true});
  await page.getByRole('link',{name:'Entrar no Studio'}).click();await page.getByRole('button',{name:'Entrar na demonstração'}).click();
  for(const route of ['crm','copy','midia','campanhas','auditoria']){
    await page.goto(`${base}#/app/${route}`);await page.reload();await page.waitForLoadState('networkidle');
    assert(await page.locator('h1').isVisible());
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('Build estático aprovado em subpasta: Home, login, cinco módulos, recarga e assets sem 404.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
