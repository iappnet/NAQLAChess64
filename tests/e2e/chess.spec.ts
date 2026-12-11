import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {checkShellReady} from '../../apps/web/src/offline.ts';
const openTools=async(page:Page)=>{const details=page.locator('details.advanced-chess');if(await details.getAttribute('open')===null)await details.locator('summary').click();};
const startGame=async(page:Page)=>{await page.getByTestId('match-control').click();};
const resumeSaved=async(page:Page)=>{await page.getByRole('button',{name:'Resume saved game',exact:true}).click();};
test('local board legal move, replay, save and restore without auth',async({page})=>{await page.goto('/#play');await expect(page.getByRole('heading',{name:'الشطرنج المحلي'})).toBeVisible();await page.getByRole('button',{name:'EN',exact:true}).click();await startGame(page);await openTools(page);await page.getByLabel('Keyboard move (e.g. e2e4)').fill('e2e4');await page.getByRole('button',{name:'Play move',exact:true}).click();await expect(page.getByTestId('game-fen')).toHaveValue(/4P3/);const fen=await page.getByTestId('game-fen').inputValue();await page.reload();await resumeSaved(page);await openTools(page);await expect(page.getByTestId('game-fen')).toHaveValue(fen);await page.getByRole('button',{name:'First',exact:true}).click();await expect(page.getByTestId('game-fen')).toHaveValue(/RNBQKBNR w/);await expect(page.getByRole('button',{name:'Play move',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Latest',exact:true}).click();await expect(page.getByTestId('game-fen')).toHaveValue(fen);});
test('Chess960 setup and illegal move are validated',async({page})=>{await page.goto('/#play');await page.getByRole('button',{name:'EN',exact:true}).click();await page.getByLabel('Variant',{exact:true}).selectOption('chess960');await page.getByLabel('Starting position (0–959)').fill('0');await page.getByRole('button',{name:'New game',exact:true}).click();await startGame(page);await openTools(page);await expect(page.getByTestId('game-fen')).toHaveValue(/BBQNNRKR/);const fen=await page.getByTestId('game-fen').inputValue();await openTools(page);await page.getByLabel('Keyboard move (e.g. e2e4)').fill('e2e5');await page.getByRole('button',{name:'Play move',exact:true}).click();await expect(page.getByTestId('game-fen')).toHaveValue(fen);await expect(page.getByText('Invalid or illegal input. Game unchanged.')).toBeVisible();});
test('playable board is cached and moves offline',async({page,context,browserName})=>{test.skip(browserName==='webkit','Physical iOS offline acceptance');await page.goto('/#play');await expect.poll(()=>page.evaluate(checkShellReady),{timeout:20000}).toBe(true);await context.setOffline(true);try{await page.reload();await page.getByRole('button',{name:'EN',exact:true}).click();await resumeSaved(page);await startGame(page);await openTools(page);await page.getByLabel('Keyboard move (e.g. e2e4)').fill('e2e4');await page.getByRole('button',{name:'Play move',exact:true}).click();await expect(page.getByTestId('game-fen')).toHaveValue(/4P3/);}finally{await context.setOffline(false);}});

// Real browser clock regression: clean start, active clock, increment, pause and reload.
test('timed local game displays clocks, counts down, switches turn and persists paused',async({page})=>{
 await page.goto('/#play');
 await expect(page.getByTestId('clock-white')).toHaveText('5:00');
 await expect(page.getByTestId('clock-black')).toHaveText('5:00');
 await page.getByRole('button',{name:'EN',exact:true}).click();
 await expect(page.getByLabel('Variant',{exact:true})).toBeVisible();
 await page.getByLabel('Minutes (0 = untimed)',{exact:true}).fill('1');
 await page.getByLabel('Increment (seconds)',{exact:true}).fill('2');
 await page.getByRole('button',{name:'New game',exact:true}).click();
 await expect(page.getByTestId('active-time-control')).toHaveText('1 + 2');
 await expect(page.getByTestId('clock-white')).toHaveText('1:00');
 await page.getByRole('button',{name:'Start game',exact:true}).click();
 await expect(page.getByTestId('clock-white')).not.toHaveText('1:00',{timeout:5000});
 await openTools(page);await page.getByLabel('Keyboard move (e.g. e2e4)').fill('e2e4');
 await page.getByRole('button',{name:'Play move',exact:true}).click();
 await expect(page.getByTestId('clock-black')).toHaveClass(/clock-active/);
 await expect(page.getByTestId('clock-white')).not.toHaveClass(/clock-active/);
 await expect(page.getByTestId('clock-black')).not.toHaveText('1:00',{timeout:5000});
 await page.getByRole('button',{name:'Pause game',exact:true}).click();
 await expect(page.getByTestId('clock-state')).toContainText('Clock paused');
 const paused=await page.getByTestId('clock-black').textContent();
 await page.reload();
 await resumeSaved(page);
 await expect(page.getByTestId('clock-black')).toHaveText(paused!);
 await expect(page.getByTestId('clock-state')).toContainText('Clock paused');
 await expect(page.getByLabel('Minutes (0 = untimed)',{exact:true})).toHaveValue('1');
 await expect(page.getByLabel('Increment (seconds)',{exact:true})).toHaveValue('2');
});
test('untimed selection is explicit and cannot start a clock',async({page})=>{
 await page.goto('/#play');
 await page.getByRole('button',{name:'EN',exact:true}).click();
 await page.getByLabel('Minutes (0 = untimed)',{exact:true}).fill('0');
 await page.getByRole('button',{name:'New game',exact:true}).click();
 await expect(page.getByTestId('active-time-control')).toHaveText('Untimed');
 await expect(page.getByTestId('clock-white')).toHaveText('∞');
 await expect(page.getByTestId('clock-black')).toHaveText('∞');
 await startGame(page);await expect(page.getByTestId('clock-white')).toHaveText('∞');await expect(page.getByTestId('clock-state')).toHaveText('Game in progress');await startGame(page);await expect(page.getByTestId('clock-state')).toContainText('Game paused');
 await page.reload();
 await resumeSaved(page);
 await expect(page.getByLabel('Minutes (0 = untimed)',{exact:true})).toHaveValue('0');
});

// Reproduce the user's existing untimed saved game, including Arabic input and non-native confirmation.
test('legacy untimed save offers explicit choice and can be replaced by a timed game',async({page})=>{
 await page.goto('/#play');await page.getByRole('button',{name:'EN',exact:true}).click();
 await page.getByRole('button',{name:'Untimed',exact:true}).click();
 await page.getByRole('button',{name:'New game',exact:true}).click();
 await startGame(page);await openTools(page);await page.getByLabel('Keyboard move (e.g. e2e4)').fill('e2e4');await page.getByRole('button',{name:'Play move',exact:true}).click();
 const oldFen=await page.getByTestId('game-fen').inputValue();
 const savedBefore=await page.evaluate(()=>localStorage.getItem('naqlachess64-local-game-v1'));
 await page.reload();await expect(page.getByRole('button',{name:'Resume saved game'})).toBeVisible();await expect(page.locator('.live-board')).toHaveCount(0);
 expect(await page.evaluate(()=>localStorage.getItem('naqlachess64-local-game-v1'))).toBe(savedBefore);
 await resumeSaved(page);await expect(page.getByTestId('active-time-control')).toHaveText('Untimed');
 await page.getByRole('button',{name:'5 + 0',exact:true}).click();await page.getByRole('button',{name:'New game',exact:true}).click();
 await page.getByRole('button',{name:'Cancel',exact:true}).click();await openTools(page);await expect(page.getByTestId('game-fen')).toHaveValue(oldFen);
 await page.getByRole('button',{name:'New game',exact:true}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await expect(page.getByTestId('active-time-control')).toHaveText('5 + 0');await expect(page.getByTestId('clock-white')).toHaveText('5:00');await expect(page.getByTestId('game-fen')).toHaveValue(/RNBQKBNR w/);await expect(page.locator('.move-list button')).toHaveCount(0);
 await page.reload();await page.getByRole('button',{name:'Start fresh (5 + 0)',exact:true}).click();await expect(page.getByTestId('clock-white')).toHaveText('5:00');
});
test('Arabic setup accepts Arabic digits, rejects blanks and restart resets moves and time',async({page})=>{
 await page.goto('/#play');await expect(page.locator('details.advanced-chess')).not.toHaveAttribute('open',/.*/);
 await page.getByLabel('الدقائق (0 = دون وقت)',{exact:true}).fill('');await page.getByRole('button',{name:'مباراة جديدة',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('أدخل توقيتًا صحيحًا');await expect(page.getByTestId('clock-white')).toHaveText('5:00');
 await page.getByLabel('الدقائق (0 = دون وقت)',{exact:true}).fill('٣');await page.getByLabel('الزيادة بالثواني',{exact:true}).fill('٢');await page.getByRole('button',{name:'مباراة جديدة',exact:true}).click();
 await expect(page.getByTestId('active-time-control')).toHaveText('3 + 2');await expect(page.getByTestId('clock-white')).toHaveText('3:00');
 await startGame(page);await openTools(page);await page.getByLabel('نقلة بلوحة المفاتيح (مثال e2e4)').fill('e2e4');await page.getByRole('button',{name:'تنفيذ النقلة',exact:true}).click();await expect(page.locator('.move-list button')).toHaveCount(1);
 await page.getByRole('button',{name:'إعادة المباراة من البداية',exact:true}).click();await page.getByRole('button',{name:'تأكيد',exact:true}).click();
 await expect(page.locator('.move-list button')).toHaveCount(0);await expect(page.getByTestId('clock-white')).toHaveText('3:00');await expect(page.getByTestId('clock-black')).toHaveText('3:00');await expect(page.getByTestId('game-fen')).toHaveValue(/RNBQKBNR w/);
});
