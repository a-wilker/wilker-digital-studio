import { test, expect } from '@playwright/test';
test('Home, login e navegação responsiva',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading',{name:/O próximo capítulo/})).toBeVisible();
  for(const width of [375,768,1024,1440]){
    await page.setViewportSize({width,height:1000});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.screenshot({path:`test-results/home-${width}.png`,fullPage:true});
  }
  await page.getByRole('link',{name:'Entrar no Studio'}).click();
  await page.getByRole('button',{name:'Entrar na demonstração'}).click();
  await expect(page.getByRole('heading',{name:'CRM e inteligência'})).toBeVisible();
  await page.reload();await expect(page.getByRole('heading',{name:'CRM e inteligência'})).toBeVisible();
  await page.screenshot({path:'test-results/base-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Sair',exact:true}).click();
  await expect(page.getByRole('button',{name:'Entrar na demonstração'})).toBeVisible();
  expect(errors).toEqual([]);
});
