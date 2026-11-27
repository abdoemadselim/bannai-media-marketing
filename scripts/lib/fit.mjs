// After a page with drawn pieces loads: wait for the fit script, then fail on any text past its card's edge.
export async function assertFits(page, what) {
  const hasGrid = await page.evaluate(() => !!document.querySelector('.grid'))
  if (!hasGrid) return
  await page.waitForFunction(() => window.__fitted === true, null, { timeout: 15000 })
  // Product pictures are CSS backgrounds: wait for them too.
  await page.evaluate(async () => {
    const urls = [...document.querySelectorAll('.piece [style*="background-image"]')].map((el) => getComputedStyle(el).backgroundImage.slice(5, -2))
    await Promise.all(urls.map((u) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = u })))
  })
  const clipped = await page.evaluate(() => window.__clipped || [])
  if (clipped.length) {
    console.error(`${what}: text runs past its card's edge, shorten it or fix the piece:\n- ${[...new Set(clipped)].join('\n- ')}`)
    process.exit(1)
  }
}
