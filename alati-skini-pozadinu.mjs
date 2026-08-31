/**
 * Skida "lažnu providnost" — sivo-belu šahovnicu koju je generator nacrtao
 * kao da je providna pozadina. Radi flood fill od ivica slike, pa briše samo
 * onaj deo šahovnice koji je povezan sa okvirom; svetle tačke unutar samog
 * predmeta (kapljice na listu) ostaju netaknute.
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ULAZ = process.argv.slice(2);
if (!ULAZ.length) { console.error("navedi slike"); process.exit(1); }

const b = await chromium.launch();
const p = await b.newPage();
await p.goto("about:blank");

for (const putanja of ULAZ) {
  const podaci = "data:image/jpeg;base64," + fs.readFileSync(putanja).toString("base64");

  const rezultat = await p.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();

    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    const slika = ctx.getImageData(0, 0, c.width, c.height);
    const d = slika.data, W = c.width, H = c.height;

    /* Piksel šahovnice: bez boje, to jest r≈g≈b.

       Svetlina se namerno NE proverava. Generatori crtaju lažnu providnost
       čas kao svetlosivu, čas kao tamnu šahovnicu — prva verzija je tražila
       samo svetle piksele i na tamnoj varijanti nije obrisala ništa. Hrana
       koju sečemo ima boju (žuto, crveno, zeleno), pa je uslov "bez boje"
       dovoljan da je razdvoji od pozadine, kakve god ona svetline bila. */
    const sahovnica = (i) => {
      const r = d[i], g = d[i + 1], bl = d[i + 2];
      return Math.abs(r - g) < 20 && Math.abs(g - bl) < 20 && Math.abs(r - bl) < 20;
    };

    const videno = new Uint8Array(W * H);
    const stek = [];
    for (let x = 0; x < W; x++) { stek.push(x, 0, x, H - 1); }
    for (let y = 0; y < H; y++) { stek.push(0, y, W - 1, y); }

    while (stek.length) {
      const y = stek.pop(), x = stek.pop();
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const k = y * W + x;
      if (videno[k]) continue;
      const i = k * 4;
      if (!sahovnica(i)) continue;
      videno[k] = 1;
      d[i + 3] = 0;                      // providno
      stek.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }

    /* Omekšavanje ivice: piksel koji je i sam svetao a dodiruje obrisano
       polje dobija delimičnu providnost, da rez ne ostane nazubljen. */
    const kopija = new Uint8Array(videno);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const k = y * W + x;
        if (kopija[k]) continue;
        const i = k * 4;
        if (!sahovnica(i)) continue;
        if (kopija[k - 1] || kopija[k + 1] || kopija[k - W] || kopija[k + W]) d[i + 3] = 90;
      }
    }

    ctx.putImageData(slika, 0, 0);
    const obrisano = videno.reduce((a, v) => a + v, 0);
    return { png: c.toDataURL("image/png"), udeo: (obrisano / (W * H) * 100).toFixed(1), w: W, h: H };
  }, podaci);

  const izlaz = putanja.replace(/\.jpe?g$/i, ".png");
  fs.writeFileSync(izlaz, Buffer.from(rezultat.png.split(",")[1], "base64"));
  const kb = (fs.statSync(izlaz).size / 1024).toFixed(0);
  console.log(`${path.basename(putanja)} -> ${path.basename(izlaz)}  obrisano ${rezultat.udeo}% povrsine, ${kb} KB`);
}

await b.close();
