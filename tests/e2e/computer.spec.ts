import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {checkShellReady} from '../../apps/web/src/offline.ts';
async function configure(page:Page,variant:'standard'|'chess960',color:'white'|'black'){
 await page.goto('/#play');await page.getByRole('button',{name:'EN',exact:true}).click();
 await page.getByLabel('Opponent',{exact:true}).selectOption('stockfish');await page.getByLabel('Your color',{exact:true}).selectOption(color);await page.getByLabel('Difficulty',{exact:true}).selectOption('0');await page.getByLabel('Variant',{exact:true}).selectOption(variant);if(variant==='chess960')await page.getByLabel('Starting position (0–959)').fill('0');await page.getByRole('button',{name:'New game',exact:true}).click();
}
async function move(page:Page,uci:string){if(await page.locator('details.advanced-chess').getAttribute('open')===null)await page.locator('details.advanced-chess summary').click();await page.getByLabel('Keyboard move (e.g. e2e4)').fill(uci);await page.getByRole('button',{name:'Play move',exact:true}).click();}
test('real Stockfish replies in standard chess and persists opponent',async({page})=>{test.setTimeout(90000);await configure(page,'standard','white');await page.getByTestId('match-control').click();await move(page,'e2e4');await expect(page.locator('.move-list button')).toHaveCount(2,{timeout:35000});await expect(page.getByTestId('game-fen')).toHaveValue(/ w /);await page.reload();await page.getByRole('button',{name:'Resume saved game',exact:true}).click();await expect(page.getByText('Against Stockfish 18',{exact:true})).toBeVisible();await expect(page.getByLabel('Opponent',{exact:true})).toHaveValue('stockfish');});
test('real Stockfish makes first move in Chess960 when human is black',async({page})=>{test.setTimeout(90000);await configure(page,'chess960','black');await expect(page.locator('.move-list button')).toHaveCount(0);await page.getByTestId('match-control').click();await expect(page.locator('.move-list button')).toHaveCount(1,{timeout:35000});await page.locator('details.advanced-chess summary').click();await expect(page.getByTestId('game-fen')).toHaveValue(/ b /);await expect(page.getByLabel('Your color',{exact:true})).toHaveValue('black');});
test('offline Stockfish uses cached same-origin WASM assets',async({page,context,browserName})=>{test.skip(browserName==='webkit','Physical iOS engine offline acceptance');test.setTimeout(90000);await page.goto('/#play');await expect.poll(()=>page.evaluate(checkShellReady),{timeout:60000}).toBe(true);await context.setOffline(true);try{await page.reload();await page.getByRole('button',{name:'EN',exact:true}).click();await page.getByRole('button',{name:'Resume saved game'}).click();await page.getByLabel('Opponent',{exact:true}).selectOption('stockfish');await page.getByRole('button',{name:'New game',exact:true}).click();await page.getByTestId('match-control').click();await move(page,'e2e4');await expect(page.locator('.move-list button')).toHaveCount(2,{timeout:35000});}finally{await context.setOffline(false);}});

// The shared match gate is exercised in real browsers, not just the UCI mock.
test('computer match starts explicitly, pauses both clocks and rejects moves until resumed',async({page})=>{
 test.setTimeout(90000);await configure(page,'standard','white');
 const control=page.getByTestId('match-control');await expect(control).toHaveText('Start game');
 await expect(page.getByTestId('clock-white')).toHaveText('5:00');
 await page.locator('details.advanced-chess summary').click();
 await expect(page.getByRole('button',{name:'Play move',exact:true})).toBeDisabled();
 await control.click();await expect(control).toHaveText('Pause game');
 await expect(page.getByTestId('clock-white')).not.toHaveText('5:00',{timeout:5000});
 await control.click();await expect(control).toHaveText('Resume game');
 const white=await page.getByTestId('clock-white').textContent(),black=await page.getByTestId('clock-black').textContent();
 await expect(page.getByRole('button',{name:'Play move',exact:true})).toBeDisabled();
 await page.waitForTimeout(1200);await expect(page.getByTestId('clock-white')).toHaveText(white!);await expect(page.getByTestId('clock-black')).toHaveText(black!);
 await expect(page.locator('.move-list button')).toHaveCount(0);
 await control.click();await move(page,'e2e4');await expect(page.locator('.move-list button')).toHaveCount(2,{timeout:35000});
 await control.click();await expect(page.getByTestId('engine-state')).toHaveText('Computer paused');
 await page.reload();await page.getByRole('button',{name:'Resume saved game',exact:true}).click();await expect(page.getByTestId('match-control')).toHaveText('Resume game');
});
test('pausing a computer-first game freezes the move list',async({page})=>{
 test.setTimeout(90000);await configure(page,'standard','black');
 const control=page.getByTestId('match-control');await control.click();await control.click();
 await expect(control).toHaveText('Resume game');const count=await page.locator('.move-list button').count();
 await page.waitForTimeout(1600);await expect(page.locator('.move-list button')).toHaveCount(count);
 await expect(page.getByTestId('engine-state')).toHaveText('Computer paused');
});
