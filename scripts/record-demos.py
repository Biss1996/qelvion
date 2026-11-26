"""
Re-record the Demo Lab preview videos (public/media/demos/*.mp4 + .jpg posters).
Kenya-mode videos: <demo>.mp4 · International-mode videos: <demo>-intl.mp4

Requirements: Python 3.9+, `pip install playwright && playwright install chromium`, and ffmpeg on PATH.
Usage:
  npm run build && npm start                    # in another terminal (serves http://localhost:8787)
  python scripts/record-demos.py                # everything
  python scripts/record-demos.py commerce commerce_intl
Set QELVION_URL to record from another address (e.g. staging).
"""
import sys, asyncio, os, shutil, glob, subprocess
from playwright.async_api import async_playwright
BASE=os.environ.get('QELVION_URL', 'http://localhost:8787').rstrip('/')
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT, 'recordings')
MEDIA=os.path.join(ROOT, 'public', 'media', 'demos')
CURSOR = """
window.addEventListener('DOMContentLoaded', () => {
  const c = document.createElement('div');
  c.style.cssText='position:fixed;z-index:2147483647;width:22px;height:22px;border-radius:50%;background:rgba(56,213,242,.35);border:2px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35);pointer-events:none;transform:translate(-50%,-50%);transition:width .12s,height .12s;left:-50px;top:-50px';
  document.body.appendChild(c);
  addEventListener('mousemove', e => { c.style.left=e.clientX+'px'; c.style.top=e.clientY+'px'; }, true);
  addEventListener('mousedown', () => { c.style.width='14px'; c.style.height='14px'; }, true);
  addEventListener('mouseup', () => { c.style.width='22px'; c.style.height='22px'; }, true);
});
localStorage.setItem('q_consent_v1', JSON.stringify({necessary:true,analytics:false,marketing:false,ts:1,v:1}));
"""
class D:
    def __init__(s, pg): s.pg = pg
    async def w(s, ms): await s.pg.wait_for_timeout(ms)
    async def click(s, sel, nth=0, pause=450):
        loc = s.pg.locator(sel).nth(nth)
        await loc.scroll_into_view_if_needed()
        b = await loc.bounding_box()
        await s.pg.mouse.move(b['x']+b['width']/2, b['y']+b['height']/2, steps=14)
        await s.w(160); await s.pg.mouse.down(); await s.w(70); await s.pg.mouse.up(); await s.w(pause)
    async def type(s, sel, text, nth=0):
        await s.click(sel, nth, 150)
        await s.pg.locator(sel).nth(nth).fill('')
        await s.pg.keyboard.type(text, delay=70)
    async def scroll(s, y, steps=10):
        for _ in range(steps): await s.pg.mouse.wheel(0, y/steps); await s.w(45)

async def commerce(d):
    await d.w(1500); await d.scroll(500); await d.w(700); await d.scroll(-500); await d.w(300)
    await d.type('[data-testid=shop-search]', 'head'); await d.w(900)
    await d.click('[data-testid=add-to-cart]', 0, 900)
    await d.click('[data-testid=checkout-button]', 0, 900)
    await d.click('[data-testid=to-payment]', 0, 900)
    await d.click('button:has-text("Pay")', 0, 200)
    await d.pg.wait_for_selector('text=Payment verified', timeout=15000); await d.w(400)
    await d.pg.wait_for_selector('text=confirmed', timeout=8000); await d.w(1800)
    await d.click('[data-testid=admin-tab]', 0, 1500); await d.scroll(250); await d.w(1500)

async def apexbuild(d):
    await d.w(1500); await d.scroll(700, 14); await d.w(800); await d.scroll(700, 14); await d.w(900)
    await d.click('nav >> text=Projects', 0, 900)
    await d.click('button:has-text("Infrastructure")', 0, 900)
    await d.click('[data-testid=project-card]', 0, 1600)
    await d.click('button:has-text("Close")', 0, 500)
    await d.click('nav >> text=Get a Quote', 0, 400) if await d.pg.locator('nav >> text=Get a Quote').count() else await d.click('button:has-text("Request a Quote")', 0, 800)
    await d.click('[data-testid=quote-next]', 0, 600)
    await d.type('input[placeholder^="e.g. 2,000"]', '4,500 m²')
    await d.type('textarea', 'Two-storey office block with basement parking.'); await d.w(300)
    await d.click('[data-testid=quote-next]', 0, 600)
    inputs = d.pg.locator('form input')
    await d.type('form input', 'Mary Wambui', 0); await d.type('form input', 'Wambui Holdings', 1); await d.type('form input', 'mary@example.com', 2); await d.type('form input', '0712345678', 3)
    await d.click('[data-testid=quote-next]', 0, 2200)

async def suite(d):
    await d.w(2200); await d.scroll(400); await d.w(900); await d.scroll(-400); await d.w(300)
    await d.click('aside >> text=New sale', 0, 900)
    for i in (0, 1, 1, 6): await d.click('[data-testid=sale-product]', i, 350)
    await d.w(500); await d.click('[data-testid=complete-sale]', 0, 1400)
    await d.click('text=View invoices', 0, 1000)
    await d.click('tbody tr', 0, 1500)
    await d.click('button[aria-label=Close]', 0, 500)
    await d.click('main button:has-text("Unpaid")', 0, 900)
    await d.click('tbody tr', 0, 1200)
    await d.click('[data-testid="pay-M-Pesa"]', 0, 900)
    await d.click('aside >> text=Reports', 0, 1800); await d.scroll(400); await d.w(900)
    await d.pg.select_option('[data-testid=role-switch]', 'Cashier'); await d.w(1600)

async def taskpilot(d):
    await d.w(1500); await d.click('[data-testid=tp-login]', 0, 1500)
    await d.click('[data-testid=move-right]', 3, 700)
    await d.click('[data-testid=move-right]', 2, 900)
    await d.click('[data-testid=task-card] >> nth=0 >> button >> nth=0', 0, 900)
    await d.type('input[placeholder^="Write a comment"]', 'Looks great — shipping today 🚀'); await d.pg.keyboard.press('Enter'); await d.w(900)
    await d.click('button[aria-label=Close]', 0, 600)
    await d.click('aside >> text=Analytics', 0, 1800)
    await d.click('aside >> text=Billing', 0, 900)
    await d.click('[data-testid=upgrade-pro]', 0, 900)
    await d.click('button:has-text("Pay")', 0, 200)
    await d.pg.wait_for_selector('text=Current plan', timeout=15000); await d.w(1800)

async def mobile(d):
    await d.w(1200)
    for k in '1234': await d.click(f'[data-testid=pin-{k}]', 0, 180)
    await d.w(1300)
    await d.click('[data-testid=action-send]', 0, 700)
    await d.click('[data-testid=contact]', 0, 600)
    await d.pg.keyboard.type('1500', delay=120); await d.w(400)
    await d.click('[data-testid=continue]', 0, 700)
    for k in '1234': await d.click(f'[data-testid=pin-{k}]', 0, 160)
    await d.w(1500); await d.click('[data-testid=done]', 0, 1000)
    await d.click('[data-testid=tab-rewards]', 0, 900)
    await d.click('[data-testid=redeem]', 0, 1400)
    await d.click('[data-testid=tab-txs]', 0, 1500)

async def flowsync(d):
    await d.w(1200)
    await d.click('button:has-text("Settings")', 0, 600) if await d.pg.locator('button:has-text("Settings")').count() else None
    await d.click('label:has-text("Simulate low stock")', 0, 400)
    await d.click('label:has-text("email provider outage")', 0, 500)
    await d.pg.select_option('select[aria-label=Speed]', '2'); await d.w(300)
    await d.click('[data-testid=run-workflow]', 0, 300)
    await d.pg.wait_for_selector('text=completed in', timeout=30000); await d.w(1200)
    await d.click('[data-testid=step-invoice]', 0, 1500)
    await d.click('[data-testid=step-reorder]', 0, 1800)

async def commerce_intl(d):
    await d.w(1500); await d.scroll(500); await d.w(600); await d.scroll(-500); await d.w(300)
    await d.click('[data-testid=add-to-cart]', 0, 700)
    await d.click('button[aria-label="Close cart"]', 0, 500)
    await d.click('[data-testid=add-to-cart]', 3, 900)
    await d.click('[data-testid=checkout-button]', 0, 900)
    await d.click('[data-testid=to-payment]', 0, 900)
    await d.pg.select_option('[data-testid=test-card]', index=1); await d.w(600)
    await d.click('[data-testid=card-pay]', 0, 900)
    await d.click('[data-testid="3ds-approve"]', 0, 300)
    await d.pg.wait_for_selector('text=Payment successful', timeout=15000); await d.w(400)
    await d.pg.wait_for_selector('text=confirmed', timeout=8000); await d.w(1800)
    await d.click('[data-testid=admin-tab]', 0, 1500); await d.w(1200)

async def suite_intl(d):
    await d.w(2200); await d.scroll(400); await d.w(800); await d.scroll(-400); await d.w(300)
    await d.click('aside >> text=New sale', 0, 900)
    for i in (2, 3, 3, 7): await d.click('[data-testid=sale-product]', i, 350)
    await d.w(400); await d.click('[data-testid=complete-sale]', 0, 1300)
    await d.click('text=View invoices', 0, 900)
    await d.click('main button:has-text("Unpaid")', 0, 900)
    await d.click('tbody tr', 0, 1200)
    await d.click('[data-testid="pay-Card"]', 0, 900)
    await d.click('aside >> text=Reports', 0, 1800); await d.scroll(400); await d.w(1200)

async def taskpilot_intl(d):
    await d.w(1500); await d.click('[data-testid=tp-login]', 0, 1500)
    await d.click('[data-testid=move-right]', 3, 700)
    await d.click('aside >> text=Analytics', 0, 1500)
    await d.click('aside >> text=Billing', 0, 1200)
    await d.click('[data-testid=upgrade-pro]', 0, 900)
    await d.click('[data-testid=card-pay]', 0, 300)
    await d.pg.wait_for_selector('text=Current plan', timeout=15000); await d.w(2000)

async def mobile_intl(d):
    await d.w(1200)
    for k in '1234': await d.click(f'[data-testid=pin-{k}]', 0, 180)
    await d.w(1300)
    await d.click('[data-testid=action-send]', 0, 700)
    await d.click('[data-testid=contact]', 1, 600)
    await d.pg.keyboard.type('25', delay=150); await d.w(500)
    await d.click('[data-testid=continue]', 0, 700)
    for k in '1234': await d.click(f'[data-testid=pin-{k}]', 0, 160)
    await d.w(1500); await d.click('[data-testid=done]', 0, 1000)
    await d.click('[data-testid=tab-shop]', 0, 900)
    await d.click('[data-testid=tab-rewards]', 0, 900)
    await d.click('[data-testid=redeem]', 0, 1400)
    await d.click('[data-testid=tab-txs]', 0, 1500)

FLOWS = dict(commerce_intl=commerce_intl, suite_intl=suite_intl, taskpilot_intl=taskpilot_intl, mobile_intl=mobile_intl, flowsync_intl=flowsync, commerce=commerce, apexbuild=apexbuild, suite=suite, taskpilot=taskpilot, mobile=mobile, flowsync=flowsync)

async def main():
    names = sys.argv[1:] or [k for k in FLOWS]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n in names:
            vd = f'{OUT}/{n}'; shutil.rmtree(vd, ignore_errors=True)
            ctx = await b.new_context(viewport={'width':1280,'height':720}, record_video_dir=vd, record_video_size={'width':1280,'height':720})
            await ctx.add_init_script(CURSOR)
            pg = await ctx.new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)))
            slug, intl = n.replace('_intl', ''), n.endswith('_intl')
            await pg.goto(f"{BASE}/demos/{slug}/app?region={'intl' if intl else 'ke'}", wait_until='networkidle')
            try:
                await FLOWS[n](D(pg)); status='ok'
            except Exception as e:
                status=f'FAIL {e}'.split('\n')[0]
                await pg.screenshot(path=f'{OUT}/{n}-fail.png')
            await ctx.close()
            print(n, status, 'pageerrors:', errs[:3])
            if status == 'ok':
                webm = glob.glob(f'{vd}/*.webm')[0]
                out = n.replace('_intl', '-intl')
                mp4 = os.path.join(MEDIA, f'{out}.mp4')
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '0.9', '-i', webm, '-vf', 'scale=1280:720:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-movflags', '+faststart', '-an', mp4], check=True)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '2.2', '-i', mp4, '-frames:v', '1', '-q:v', '4', os.path.join(MEDIA, f'{out}.jpg')], check=True)
                print('  →', mp4)
        await b.close()
asyncio.run(main())
