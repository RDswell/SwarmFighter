"""python3 test/phone.py [folder for pictures]  - plays the real page at iPhone sizes with a touch screen."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1] if len(sys.argv) > 1 else None
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/'
SIZES = {'se': (375, 667), 'iphone': (393, 852), 'max': (440, 956)}
SETTLE = """()=>{const s=swarmfighter,g=s.g;g.seed=5;for(let i=0;i<4000&&!(g.phase==='play'&&g.foes.every(f=>f.st==='form'));i++){g.diveT=9;g.bolts=[];s.advance(1/120)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    for name, (w, h) in SIZES.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        shot = lambda n: out and page.screenshot(path=f'{out}/{name}-{n}.png')
        page.goto(url); page.wait_for_timeout(500)
        page.evaluate("()=>{for(let i=0;i<900;i++)swarmfighter.advance(1/120)}"); page.wait_for_timeout(60); shot('title')
        page.tap('#title [data-open=settings]'); page.tap('[data-set=drag][value=fast]'); page.tap('[data-set=hand][value=left]'); shot('settings')
        assert page.evaluate("[swarmfighter.mode, localStorage['swarmfighter.drag']]") == ['settings', '"fast"']
        page.tap('#settings .done'); assert page.evaluate("swarmfighter.mode") == 'title'
        page.tap('#play')
        assert page.evaluate("swarmfighter.mode") == 'play'
        cdp = ctx.new_cdp_session(page)
        touch = lambda t, x=0, dy=0: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': h - 40 - dy}]})
        page.wait_for_timeout(1900)
        x0 = page.evaluate("swarmfighter.g.ship.x")
        touch('touchStart', w / 2)
        for i in range(8): touch('touchMove', w / 2 + i * 8, i * 9)
        page.wait_for_timeout(400)
        x1, fired, up = page.evaluate("[swarmfighter.g.ship.x, swarmfighter.g.fired, swarmfighter.g.shipY - swarmfighter.g.ship.y]")
        assert up > 40, up
        assert x1 > x0 + 40, (x0, x1); assert fired > 0
        page.evaluate("()=>{swarmfighter.g.lamp=7}"); page.wait_for_timeout(60); shot('lamp')
        a, z = {'x': w / 2 + 56, 'y': h - 103, 'id': 0}, {'x': 60, 'y': h - 300, 'id': 1}
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [a, z]}); page.wait_for_timeout(120)
        assert page.evaluate("swarmfighter.g.lamp") < 7 and page.evaluate("!!swarmfighter.g.flare"), 'second finger flares'
        shot('flare'); cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(900)
        page.evaluate("()=>{const g=swarmfighter.g;g.lamp=7;g.flare=null;g.ship.inv=5}"); page.wait_for_timeout(60); page.tap('#lamp', force=True); page.wait_for_timeout(80)
        assert page.evaluate("!!swarmfighter.g.flare"), 'the lamp button flares'
        page.evaluate(SETTLE); page.wait_for_timeout(60); shot('swarm')
        page.tap('#pause'); assert page.evaluate("swarmfighter.mode") == 'paused'; shot('paused')
        t = page.evaluate("swarmfighter.g.t"); page.wait_for_timeout(200); assert page.evaluate("swarmfighter.g.t") == t
        page.tap('#paused [data-open=settings]'); page.tap('[data-set=hand][value=right]'); page.tap('#settings .done')
        assert page.evaluate("[swarmfighter.mode, swarmfighter.g.t]") == ['paused', t]
        page.tap('#resume')
        page.evaluate("""async()=>{const {dive}=await import('/src/sim.js'),s=swarmfighter,g=s.g;const q=g.foes.find(f=>f.kind==='carrier');dive(g,q,true);
          g.foes.filter(f=>f.kind==='raider').slice(2,4).forEach(f=>dive(g,f));
          for(let i=0;i<500&&!(q.st==='beam'&&q.beam>1);i++){g.diveT=9;g.ship.inv=9;s.advance(1/120)}g.ship.inv=0}"""); page.wait_for_timeout(30); shot('beam')
        page.evaluate("()=>{const g=swarmfighter.g;g.foes.forEach(f=>{if(f.st==='snare')f.st='home'});g.ship.up=true;g.ship.inv=0;g.ship.twin=true;g.bolts=[{x:120,y:g.shipY-60,vx:0,vy:9}];g.score=24680;g.lives=1}"); page.wait_for_timeout(50); shot('twin')
        page.evaluate("""async()=>{const {upgrade}=await import('/src/sim.js'),s=swarmfighter,g=s.g;g.foes.forEach(f=>f.hp=9);g.bolts=[];
          const go=n=>{for(let i=0;i<n;i++){g.diveT=9;g.ship.inv=.01;g.ship.up=true;s.advance(1/120)}};
          g.ship.twin=false;for(const k of ['side','side','missile','missile','spread','spread'])upgrade(g,k);
          const {step}=await import('/src/sim.js');for(let i=0;i<130;i++){g.diveT=9;g.ship.inv=9;step(g,1/120,{x:150,y:g.shipY-70,fire:true})}
          g.ship.inv=0;g.bubbles=['side','spread','laser','missile','points'].map((kind,i)=>({x:40+i*70,y:g.shipY-190+(i%2)*40,kind,t:0}));s.paintFrame()}"""); shot('power')
        page.evaluate("""async()=>{const {upgrade,step}=await import('/src/sim.js'),g=swarmfighter.g;g.ev.length=0;upgrade(g,'laser');g.bubbles=[];g.ship.twin=true;g.shots=[];for(let i=0;i<90;i++){g.diveT=9;g.ship.inv=9;step(g,1/120,{x:200,fire:true})}g.ship.inv=0;swarmfighter.paintFrame()}"""); shot('laser')
        page.evaluate("()=>{const g=swarmfighter.g;g.score=24680;g.lives=0;g.ship.up=false;g.ship.back=0}"); page.wait_for_timeout(1400)
        assert page.evaluate("swarmfighter.mode") == 'over'; shot('over')
        page.tap('#makeCard'); page.wait_for_selector('#card:not([hidden])'); page.wait_for_timeout(100); shot('card')
        assert page.evaluate("[cardPic.naturalWidth, cardPic.naturalHeight]") == [1080, 1350]; page.tap('#cardBack')
        page.tap('#again'); assert page.evaluate("[swarmfighter.mode, swarmfighter.g.score]") == ['play', 0]
        for st, n in ((3, 7), (7, 7), (10, 7), (15, 7), (8, 6), (16, 9), (24, 6), (12, 4)):
            page.evaluate("""async([st,n])=>{const s=swarmfighter,{step}=await import('/src/sim.js'),{bot}=await import('/src/bot.js');const g=s.newGame({H:s.g.H,top:s.g.top,bottom:s.g.bottom,stage:st,seed:4});s.game=g;
              if(st%8===0)for(let i=0;i<n*120;i++){g.ship.inv=9;step(g,1/120,i>300?bot(g):{});g.ev.length=0}else if(st===12)for(let i=0;i<n*120;i++)step(g,1/120,{});
              else for(let i=0;i<5000&&!(g.phase==='play'&&g.foes.every(f=>f.st==='form'));i++){g.diveT=.6;g.ship.inv=9;step(g,1/120,{});g.bolts=[];g.ev.length=0}
              g.ship.inv=0;s.paintFrame()}""", [st, n]); shot(f'stage{st}')
        ms = page.evaluate("()=>{const t=performance.now();for(let i=0;i<60;i++)swarmfighter.paintFrame();return (performance.now()-t)/60}")
        page.reload(); page.wait_for_timeout(200); assert page.inner_text('#best') == '24,680'
        # goals and ships
        page.evaluate("()=>{localStorage['swarmfighter.goals']=JSON.stringify({rescue:true,stage5:true,s20:true,max:true,dazzle:true})}"); page.reload(); page.wait_for_timeout(200)
        page.tap('#title [data-open=goals]'); shot('goals'); assert page.locator('#goalRows .done').count() == 5; page.tap('#goals .done.go')
        page.tap('#title [data-open=ships]'); assert page.locator('.ship:disabled').count() == 1; page.tap('.ship[value=lance]'); page.wait_for_timeout(50); shot('ships'); page.tap('#ships .done')
        page.tap('#play'); assert page.evaluate("swarmfighter.g.hull") == 'lance'
        page.evaluate("()=>{swarmfighter.g.ev.push({e:'parade',hits:40,all:true})}"); page.wait_for_timeout(150); assert 'parade' in page.inner_text('#toast'); shot('toast')
        page.tap('#pause'); page.tap('#quit'); assert page.evaluate("swarmfighter.mode") == 'over' and 'parade' in page.inner_text('#won'); page.tap('#home')
        # the daily: one try, then practice that does not count
        page.wait_for_timeout(100); shot('home'); page.tap('#daily'); assert page.evaluate("swarmfighter.kind") == 'daily'; page.wait_for_timeout(100); shot('daily')
        page.evaluate("()=>{swarmfighter.g.score=4321}"); page.tap('#pause'); page.tap('#quit'); shot('dailyover'); assert 'Daily swarm' in page.inner_text('#record')
        page.tap('#again'); assert page.evaluate("swarmfighter.kind") == 'practice'; page.evaluate("()=>{swarmfighter.g.score=999999}"); page.tap('#pause'); page.tap('#quit'); page.tap('#home')
        page.reload(); page.wait_for_timeout(200); assert '4,321' in page.inner_text('#daily1') and page.inner_text('#best') == '24,680', 'practice never counts'
        # easy mode keeps its own best score, and clear view repaints the sky
        page.tap('#title [data-open=settings]'); page.tap('[data-set=level][value=easy]'); page.tap('[data-set=view][value=on]'); shot('settings2'); page.tap('#settings .done')
        assert page.inner_text('#best') == '0' and 'Easy' in page.inner_text('#bestNote'); page.tap('#play'); assert page.evaluate("[swarmfighter.g.easy, swarmfighter.g.lives]") == [True, 5]
        page.evaluate(SETTLE); page.evaluate("()=>{const g=swarmfighter.g;g.bolts=[[120,-90],[190,-160],[250,-60],[300,-220],[60,-250]].map(([x,y])=>({x,y:g.shipY+y,vx:0,vy:1}));g.bubbles=[{x:215,y:g.shipY-110,kind:'side',t:0}]}"); page.wait_for_timeout(60); shot('clear')
        page.tap('#pause'); page.wait_for_timeout(120); assert not page.evaluate("swarmfighter.ticking"), 'rests while paused'
        # a game controller: fly, flare, pause, resume, and walk the menus
        page.evaluate("()=>{window.P={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))};navigator.getGamepads=()=>[P];dispatchEvent(new Event('gamepadconnected'))}")
        press = lambda i: (page.evaluate("i=>{P.buttons[i].pressed=true}", i), page.wait_for_timeout(150), page.evaluate("i=>{P.buttons[i].pressed=false}", i), page.wait_for_timeout(150))
        press(9); assert page.evaluate("swarmfighter.mode") == 'play', 'Menu resumes'
        page.evaluate("()=>{const g=swarmfighter.g;g.bolts=[];g.lamp=7;P.axes[0]=-1;P.axes[1]=-1}"); x, f = page.evaluate("[swarmfighter.g.ship.x, swarmfighter.g.fired]"); page.wait_for_timeout(400)
        x2, f2, up = page.evaluate("[swarmfighter.g.ship.x, swarmfighter.g.fired, swarmfighter.g.shipY-swarmfighter.g.ship.y]"); assert x2 < x - 30 and f2 > f and up > 30, (x, x2, f, f2, up)
        page.evaluate("()=>{P.axes=[0,0]}"); press(1); assert page.evaluate("swarmfighter.g.lamp") < 7, 'a face button flares'
        press(9); assert page.evaluate("swarmfighter.mode") == 'paused'; press(13); press(13); assert page.evaluate("document.activeElement.id") == 'quit'; shot('pad'); press(0); assert page.evaluate("swarmfighter.mode") == 'over'
        page.evaluate("()=>{navigator.getGamepads=()=>[]}"); page.tap('#home')
        # nothing hangs off the screen
        for sub in ('settings', 'ships', 'goals'):
            page.tap(f'#title [data-open={sub}]'); box = page.locator(f'#{sub} .go').bounding_box(); top = page.locator(f'#{sub} h2').bounding_box(); assert box['y'] + box['height'] < h - 4 and top['y'] > 4, (sub, box, top); page.tap(f'#{sub} .go')
        assert not errs, errs
        print(name, 'ok', f'{ms:.1f} ms a frame')
        ctx.close()
    b.close()
