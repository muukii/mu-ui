import { chromium, webkit } from "playwright";
const kind = process.env.KIND, browser = await { chromium, webkit }[kind].launch(kind === "chromium" ? { channel: "chrome" } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on("pageerror", (e) => console.log("error", String(e)));
await page.goto("http://127.0.0.1:8123/#grid");
await page.waitForTimeout(800);
const press = async (word) => { await page.locator(".gs ui-segmented-control-item", { hasText: new RegExp(`^${word}$`) }).click(); await page.waitForTimeout(500); };
const sheet = page.locator(".gs .gr").first();
const measure = () => sheet.evaluate((g) => { const s = g.querySelector(".gr-sheet").getBoundingClientRect(); return { sheet: [s.width, s.height].map(Math.round), cells: [...g.querySelectorAll(".gr-cell")].map((c) => { const r = c.getBoundingClientRect(), w = c.firstElementChild.getBoundingClientRect(); return [c.textContent.slice(0, 8) || "picture", ...[r.left - s.left, r.top - s.top, r.bottom - s.top, w.bottom - s.top].map(Math.round)].join(" "); }) }; });
const picture = async (name) => { const jpg = (await sheet.screenshot({ type: "jpeg", quality: 55 })).toString("base64"); for (let i = 0; i < jpg.length; i += 4000) console.log(`PIC ${name} ${jpg.slice(i, i + 4000)}`); };
await press("Shown");
for (const room of ["Phone", "Tablet", "Desktop"]) { await press(room); console.log(kind, room, JSON.stringify(await measure())); await picture(`${kind}-${room}`); }
await press("Phone");
// The finding: a smallest size of 28 for all letters, as a browser setting would give.
await page.addStyleTag({ content: ".gs .gs-note, .gs .gs-label { font-size: 28px !important; line-height: 1.35 !important; }" });
await page.waitForTimeout(400);
console.log(kind, "28px", JSON.stringify(await measure())); await picture(`${kind}-28`);
await browser.close();
