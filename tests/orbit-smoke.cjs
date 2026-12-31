// Optional browser regression test. Start Vite on port 5187 and expose
// playwright-core on NODE_PATH. Uses Chrome with a fresh temporary profile.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:960,height:720}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto('http://127.0.0.1:5187/');
    await page.evaluate(() => document.querySelector('#board-spatial-button').click());
    await page.waitForSelector('.spatial-canvas');
    const toggle = page.locator('#spatial-orbit');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    console.log('Toolbar and Escape passed');
    // Isolate the renderer with a synthetic graph and known camera target.
    await page.route('**/orbit-fixture', route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html><body></body>',
    }));
    await page.goto('http://127.0.0.1:5187/orbit-fixture');
    await page.evaluate(async () => {
      const {createSpatialView} = await import('/src/spatial-view.js');
      document.body.innerHTML='<div style="width:960px;height:720px"></div>';
      document.body.style.margin='0';document.body.style.overflow='hidden';
      window.moves = [];
      window.view = createSpatialView({container:document.body.firstChild,
        storageKey:'test-camera',layoutStorageKey:'test-positions',
        onThoughtMove:id=>moves.push(id),onThoughtSelect:id=>{window.picked=id;view.setSelectedThought(id)}});
      window.graph = {nodes:['a','b','c'].map((id,i)=>({
        id,text:id,radius:8,pinnedPosition:{x:(i-1)*100,y:0,z:0,pinned:true}
      })),links:[{sourceId:'a',targetId:'b'},{sourceId:'b',targetId:'c'}]};
      view.setGraph(graph);
      view.activate();
      view.setOrbit(true);
    });
    const pos = () => page.evaluate(()=>graph.nodes.map(n=>view.getThoughtPosition(n.id)));
    const pull = async x => {
      await page.mouse.move(x,360);
      await page.mouse.down();
      await page.mouse.move(x+18,365,{steps:3});
      await page.mouse.up();
    };
    await page.waitForTimeout(1000);
    const before = await pos();
    const previous = await page.evaluate(()=>view.getCameraState());
    await pull(480);
    await page.waitForTimeout(950);
    const after = await pos();
    assert.equal(await page.evaluate(()=>window.picked),'b');
    assert.ok(Math.abs(after[0].x-128)<0.001 && Math.abs(after[2].x+128)<0.001);
    const neighbourX = 480+128*360/238;
    await page.mouse.move(neighbourX+2,362);
    await page.waitForFunction(()=>document.querySelector('.spatial-label-layer').textContent.includes('1 hop'));
    await pull(neighbourX+2);
    await page.waitForTimeout(750);
    const next = await pos();
    assert.ok(Math.abs(next[0].x)<0.001 && Math.abs(next[2].x)>180);
    await page.evaluate(()=>view.focusThought('b'));
    await page.waitForTimeout(100);
    await page.evaluate(()=>view.focusThought('c'));
    await page.waitForTimeout(750);
    assert.ok(Math.abs((await pos())[2].x)<0.001);
    await page.evaluate(()=>view.setOrbit(false));
    await page.waitForTimeout(950);
    assert.deepEqual(await pos(),before);
    assert.deepEqual(await page.evaluate(()=>moves),[]);
    const current = await page.evaluate(()=>view.getCameraState());
    for (const k of ['position','target']) for(const axis of ['x','y','z'])
      assert.ok(Math.abs(previous[k][axis]-current[k][axis])<0.001);
    const large = await page.evaluate(async () => {
      const nodes = Array.from({length:3501},(_,i)=>({id:String(i),text:'Note '+i,radius:7}));
      const links = nodes.slice(1).map(({id},i)=>({sourceId:String(Math.floor(i/6)),targetId:id}));
      view.setGraph({nodes,links});
      view.setSelectedThought('0');
      view.setOrbit(true);
      const start = performance.now();
      let frames = 0;
      do {
        await new Promise(resolve=>requestAnimationFrame(resolve));
        frames++;
      } while(performance.now()-start < 950);
      const points = nodes.map(n=>view.getThoughtPosition(n.id));
      return {frames,finite:points.filter(p=>Number.isFinite(p.x+p.y+p.z)).length};
    });
    console.log('3501 nodes in headless Chrome',large);
    assert.equal(large.finite,3501);
    await page.evaluate(()=>view.dispose());
    assert.deepEqual(errors,[]);
    console.log('Pull, recenter, interrupted transition, pins, no move writes and camera restore passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
