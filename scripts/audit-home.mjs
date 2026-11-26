/**
 * Headless QA driver: opens a page in Chromium over CDP, runs checks, prints JSON.
 *
 * Usage: node scripts/audit-home.mjs [path] [width]
 */
const BASE = process.env.AUDIT_BASE || 'http://localhost:3000'
const path = process.argv[2] || '/'
const width = Number(process.argv[3] || 1440)
const height = Number(process.argv[4] || 900)

async function main() {
  const { spawn } = await import('node:child_process')
  const port = 9223
  const proc = spawn('/usr/bin/chromium-headless-shell', [
    `--remote-debugging-port=${port}`,
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=' + width + ',' + height,
    'about:blank',
  ], { stdio: 'ignore' })

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  let target = null
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`)
      const list = await res.json()
      target = list.find((t) => t.type === 'page')
      if (target) break
    } catch {}
    await sleep(200)
  }
  if (!target) throw new Error('no devtools target')

  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  const logs = []
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
    } else if (msg.method === 'Runtime.consoleAPICalled') {
      logs.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '))
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const mid = ++id
      pending.set(mid, { resolve, reject })
      ws.send(JSON.stringify({ id: mid, method, params }))
    })

  await send('Runtime.enable')
  await send('Page.enable')
  if (process.env.FORCE_FULL === '1') {
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
               Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });`,
    })
  }
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  })
  await send('Page.navigate', { url: BASE + path })
  await sleep(Number(process.env.WAIT || 3500))

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + JSON.stringify(r.result?.value))
    return r.result.value
  }

  const out = { width, height, path }

  // canvas + webgl audit
  out.canvases = await evaluate(`(() => {
    const cs = [...document.querySelectorAll('canvas')]
    return cs.map(c => {
      let gl = null
      for (const k of ['webgl2','webgl','experimental-webgl']) {
        try { gl = c.getContext(k); if (gl) break } catch {}
      }
      const r = c.getBoundingClientRect()
      const cls = typeof c.className === 'string' ? c.className : (c.className && c.className.baseVal) || ''
      return {
        w: Math.round(r.width), h: Math.round(r.height),
        context: gl ? 'webgl' : (c.getContext('2d') ? '2d' : 'none'),
        inDom: document.body.contains(c),
        parent: c.parentElement ? (c.parentElement.tagName + '.' + (typeof c.parentElement.className === 'string' ? c.parentElement.className : '').split(' ').slice(0,3).join('.')) : null,
        cls: cls.slice(0, 80),
        dataEngine: c.getAttribute('data-engine'),
      }
    })
  })()`)

  // rendered text
  out.text = await evaluate(`document.body.innerText`)

  // scroll through the walkthrough and sample state at each step
  const samples = []
  const offsets = await evaluate(`(() => {
    const sec = document.querySelector('#bean-to-bar')
    if (!sec) return []
    const top = sec.getBoundingClientRect().top + window.scrollY
    const h = sec.offsetHeight
    return [0, .16, .3, .44, .58, .72, .86].map(f => Math.round(top + h * f))
  })()`)
  for (const y of offsets) {
    await evaluate(`window.scrollTo(0, ${y})`)
    await sleep(700)
    const s = await evaluate(`(() => {
      const sec = document.querySelector('#bean-to-bar')
      if (!sec) return null
      const header = document.querySelector('header') || document.body
      const headerH = header.getBoundingClientRect().height
      const vis = (el) => {
        const r = el.getBoundingClientRect()
        return r.bottom > 0 && r.top < innerHeight && r.width > 0
      }
      const captions = [...sec.querySelectorAll('p')].filter(p => vis(p) && /uppercase|tracking/.test(p.className))
      const arch = sec.querySelector('.arch')
      const ar = arch?.getBoundingClientRect()
      const stickies = [...sec.querySelectorAll('.sticky')].map(s => Math.round(s.getBoundingClientRect().top))
      const activeImgs = [...sec.querySelectorAll('.arch img')].filter(i => Number(getComputedStyle(i.parentElement).opacity) > .5).length
      return {
        y: Math.round(window.scrollY),
        captionCount: activeImgs,
        archTop: ar ? Math.round(ar.top) : null,
        archBottom: ar ? Math.round(ar.bottom) : null,
        headerH: Math.round(headerH),
        stickyTops: stickies,
        underHeader: ar ? ar.top < headerH - 1 : null,
        archText: arch ? arch.innerText.replace(/\\s+/g,' ').trim() : null,
        visible: !!arch && vis(arch),
      }
    })()`)
    samples.push(s)
  }
  out.walkthrough = samples

  out.logs = logs.filter((l) => !/Download the React DevTools/.test(l))
  ws.close()
  proc.kill()
  console.log(JSON.stringify(out, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
