import { test, expect } from '@playwright/test';
test('Home, login e navegação responsiva',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading',{name:/O próximo capítulo/})).toBeVisible();
  for(const width of [375,768,1024,1440]){
    await page.setViewportSize({width,height:1000});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`test-results/home-${width}.png`,fullPage:true});
  }
  await page.getByRole('link',{name:'Entrar no Studio'}).click();
  await page.getByRole('button',{name:'Entrar na demonstração'}).click();
  await expect(page.getByRole('heading',{name:'CRM e inteligência'})).toBeVisible();
  await page.reload();await expect(page.getByRole('heading',{name:'CRM e inteligência'})).toBeVisible();
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/base-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Sair',exact:true}).click();
  await expect(page.getByRole('button',{name:'Entrar na demonstração'})).toBeVisible();
  expect(errors).toEqual([]);
});
test('Proposta comercial, funil e filtros persistem',async({page})=>{
  await page.goto('/');await page.getByLabel('Instituição',{exact:true}).fill('Escola de demonstração');
  await page.getByRole('button',{name:'Solicitar proposta',exact:true}).click();
  await expect(page.getByText('Proposta registrada no CRM demonstrativo.')).toBeVisible();
  await page.getByRole('link',{name:'Entrar no Studio'}).click();await page.getByRole('button',{name:'Entrar na demonstração'}).click();
  await expect(page.getByText('Escola de demonstração',{exact:true})).toBeVisible();
  await page.getByLabel('Etapa de Pessoa fictícia 01').selectOption('Matriculado');await page.reload();
  await expect(page.getByLabel('Etapa de Pessoa fictícia 01')).toHaveValue('Matriculado');
  await page.getByLabel('Instituição',{exact:true}).selectOption('school');
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/crm-desktop.png',fullPage:true});
  await page.setViewportSize({width:375,height:900});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/crm-mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('Copy e mídia mantêm contexto e geram versões',async({page})=>{
  await page.goto('/#/login');await page.getByRole('button',{name:'Entrar na demonstração'}).click();
  await page.getByRole('button',{name:'Criar campanha com esta recomendação'}).click();
  await page.getByLabel('Título interno').fill('Campanha de teste integrada');
  await page.getByLabel('Tipo de texto').selectOption('Roteiro para Reels');
  await page.getByLabel('Oferta',{exact:true}).fill('Visita guiada à instituição');
  await page.getByRole('button',{name:'Criar copy',exact:true}).click();
  await expect(page.getByLabel('Copy editável')).toContainText('Cena 3');
  await page.getByRole('button',{name:'Salvar copy',exact:true}).click();
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/copy-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Criar mídia com esta copy'}).click();
  await expect(page.getByLabel('Título da peça')).toHaveValue('Campanha de teste integrada');
  await page.getByLabel('Tipo de mídia').selectOption('Vídeo');await page.getByLabel('Formato',{exact:true}).selectOption('9:16');
  await page.getByRole('button',{name:'Criar prévia',exact:true}).click();
  await page.getByRole('button',{name:'Reproduzir prévia'}).click();await expect(page.getByRole('button',{name:'Pausar prévia'})).toBeVisible();
  await page.getByRole('button',{name:'Pausar prévia'}).click();await page.getByRole('button',{name:'Salvar criativo',exact:true}).click();
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/media-desktop.png',fullPage:true});
  await page.setViewportSize({width:375,height:900});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/media-mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.reload();await expect(page.getByRole('heading',{name:'Campanha de teste integrada',exact:true}).last()).toBeVisible();
});

