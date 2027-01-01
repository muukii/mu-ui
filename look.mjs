import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("look/out", { recursive: true });
const shots = [
  ["desk", { width: 1440, height: 1000 }, {}], ["phone", { width: 390, height: 844 }, {}], ["tablet", { width: 820, height: 1100 }, {}],
];
for (const [kind, engine] of [["chromium", chromium], ["webkit", webkit]].filter(([k]) => k === process.env.KIND)) {
  const browser = await engine.launch(kind === "chromium" ? { channel: "chrome" } : {});
  await Promise.all(shots.flatMap(([name, viewport]) => ["light", "dark"].map(async (colorScheme) => {
    const page = await browser.newPage({ viewport, colorScheme, deviceScaleFactor: name === "phone" ? 2 : 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto("http://127.0.0.1:8123/#grid");
    await page.waitForTimeout(800);
    const gs = page.locator(".gs"), press = async (word) => { await page.locator(".gs ui-segmented-control-item", { hasText: new RegExp(`^${word}$`) }).click(); await page.waitForTimeout(500); };
    const shot = (what) => gs.screenshot({ path: `look/out/${kind}-${name}-${colorScheme}-${what}.png` });
    await shot("plain");
    await press("Shown");
    await shot("lines");
    if (name === "desk" && colorScheme === "light") {
      for (const room of ["Phone", "Tablet", "Desktop"]) { await press(room); await shot(`lines-${room}`); }
      await press("Here");
      for (const size of ["150%", "200%"]) { await page.evaluate((s) => { document.documentElement.style.fontSize = s; }, size); await page.waitForTimeout(400); await shot(`lines-${size.slice(0, 3)}`); }
      await page.evaluate(() => { document.documentElement.style.fontSize = ""; });
    }
    if (name === "phone" && colorScheme === "light") { await press("Desktop"); await shot("lines-Desktop"); await press("Here"); await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; }); await page.waitForTimeout(400); await shot("lines-200"); console.log("scrolls", kind, await page.evaluate(() => { const s = [...document.querySelectorAll(".gs-controls ui-segmented-control")].at(-1); s.scrollLeft = 999; return [s.clientWidth, s.scrollWidth, s.scrollLeft, getComputedStyle(s).overflowX]; })); await page.evaluate(() => { document.documentElement.style.fontSize = ""; }); }
    await page.waitForTimeout(300);
    await page.screenshot({ path: `look/out/${kind}-${name}-${colorScheme}-page.png`, fullPage: true });
    // Where the letters really begin, against the first column.
    console.log(kind, name, colorScheme, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(".gs .gr")].map((g) => { const r = (n) => n.getBoundingClientRect(); const s = r(g.querySelector(".gr-sheet")); const t = g.querySelector("h3"); return { sheet: [s.width, s.height].map(Math.round), title: getComputedStyle(t).fontSize, hang: t.style.marginInlineStart, over: [...g.querySelectorAll(".gr-cell")].filter((c) => c.scrollWidth > c.clientWidth + 8 || r(c).bottom > s.bottom + 1).map((c) => c.textContent.slice(0, 20)) }; }))), "wide:", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors.slice(0, 3));
    await page.close();
  })));
  await browser.close();
}
