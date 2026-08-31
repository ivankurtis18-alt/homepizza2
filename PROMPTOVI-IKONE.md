# Ikone za sekciju „Zašto baš mi"

Četiri ikone: **dostava**, **ništa smrznuto**, **pravimo tek kad zoveš**,
**radno vreme**.

---

## Pre nego što kreneš — jedno upozorenje

Uobičajeni generatori slika (Midjourney, DALL·E, Flux) prave **raster** —
PNG ili JPG. Za ikone to je loš format iz tri razloga:

1. Muti se pri uvećanju; na ekranima sa dvostrukom gustinom se vidi odmah
2. Ne može se bojiti iz CSS-a — trebalo bi po fajl za bordo i za krem verziju
   (u futeru i na tamnim podlogama)
3. Četiri PNG-a su 4 mrežna zahteva; četiri SVG-a mogu stajati u samom HTML-u

Sadašnje ikone su SVG ucrtan direktno u `index.html`, pa nasleđuju boju i
ostaju oštre na svakoj veličini.

**Zato:** ako ti je cilj brz i siguran rezultat — put A. Ako baš hoćeš
autorski crtež — put B, ali kroz alat koji izvozi SVG.

---

## Put A — gotova biblioteka (preporuka)

`ui-ux-pro-max` baza za ovaj projekat preporučuje **Phosphor**; **Lucide** je
jednako dobar i lakši za ručno preuzimanje pojedinačnih ikona.

Otvori [phosphoricons.com](https://phosphoricons.com) ili
[lucide.dev/icons](https://lucide.dev/icons), traži ovim imenima, izaberi
**Regular / outline** težinu i preuzmi kao SVG:

| stavka | Phosphor | Lucide |
|---|---|---|
| Dostava je besplatna | `moped-front`, `truck`, `package` | `bike`, `truck` |
| Ništa smrznuto | `snowflake` (pa precrtaj), `plant`, `grains` | `snowflake`, `wheat` |
| Pravimo tek kad zoveš | `flame`, `cooking-pot`, `fire` | `flame`, `cooking-pot` |
| Radimo do 01h | `clock`, `moon-stars` | `clock`, `moon` |

**Važno pri ubacivanju:** iz preuzetog SVG-a obriši svaki `fill="..."` i
`stroke="#..."` i zameni sa `stroke="currentColor"`. Tek tada ikona uzima
boju iz CSS-a. Zadrži `viewBox="0 0 24 24"` i debljinu linije oko 1.7.

Za „ništa smrznuto" nema gotove precrtane pahulje — uzmi `snowflake` i dodaj
kosu crtu preko nje:

```html
<path d="M4 20L20 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
```

---

## Put B — generisanje, ako hoćeš autorski set

**Koristi alat koji izvozi SVG**, ne obični generator slika:

- **Recraft.ai** — ima režim „Icon" i izvozi pravi SVG
- **Iconify Design** — generisanje po opisu
- **Adobe Illustrator (Text to Vector)** — ako ga već imaš

Ako generišeš rasterom, prevedi rezultat u vektor kroz
[vectorizer.ai](https://vectorizer.ai) ili Illustrator → *Image Trace*.

### Zajednički rep — dodaj na kraj svakog prompta

```
minimal line icon, single continuous stroke weight, 2px stroke on a 24x24 grid,
rounded line caps and joins, geometric construction, no fill, no shading,
no gradient, no text, no background, monochrome, centered with even padding,
flat vector icon suitable for SVG export
```

### 1. Dostava je besplatna

```
A delivery scooter seen from the side, simple silhouette with two wheels and a
square delivery box on the back, [rep]
```

Alternativa ako skuter ispadne prenatrpan:

```
A cardboard delivery box with a small arrow pointing toward a house outline, [rep]
```

### 2. Ništa smrznuto

```
A six-pointed snowflake with a single diagonal line struck through it,
the strike line slightly thicker than the snowflake, [rep]
```

Alternativa, ako više voliš pozitivnu poruku umesto negacije:

```
A single wheat stalk with grains along the stem, upright and symmetrical, [rep]
```

### 3. Pravimo tek kad zoveš

```
A flame with two contours, an outer flame and a smaller inner flame,
symmetrical and calm rather than wild, [rep]
```

Alternativa bliža temi peći:

```
A pizza peel with a round pizza on it, seen from above, handle pointing
down-left, [rep]
```

### 4. Radimo do 01h

```
A round analog clock face with two hands pointing to roughly one o'clock,
no numerals, thin bezel, [rep]
```

Alternativa koja naglašava kasni sat:

```
A crescent moon with two small four-pointed stars beside it, [rep]
```

---

## Da bi četiri ikone izgledale kao jedan set

Ovo je jedina stvar koja odvaja lep set od četiri nasumična crteža:

- **Ista debljina linije** na sve četiri, bez izuzetka
- **Ista optička težina** — ikona sa mnogo detalja (skuter) deluje tamnije od
  ikone sa malo linija (sat); ako se to desi, pojednostavi složeniju umesto
  da podebljaš jednostavniju
- **Isti stepen zaobljenosti** uglova i krajeva linija
- **Isti unutrašnji odmak** — nacrtaj sve unutar kvadrata 20×20 na gridu 24×24,
  da nijedna ne dodiruje ivicu

Kad ih ubaciš, pogledaj ih **zajedno u redu**, nikad pojedinačno — greška u
težini se vidi samo u poređenju.

---

## Gde idu

U `index.html`, sekcija `<section class="razlozi" id="zasto">`. Svaka ikona
stoji unutar `<span class="razlog__znak">`. Zameni postojeći `<svg>` novim,
zadrži klasu i `aria-hidden="true"` na omotaču.

Veličina i boja dolaze iz CSS-a (`.razlog__znak svg` — 27px, `currentColor`),
pa u samom SVG-u ne treba ni `width`, ni `height`, ni boja.
