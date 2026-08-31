# Promptovi za slike — Home Pizza

Promptovi su na engleskom jer generatori (Midjourney, DALL·E, Flux, Nano Banana)
daju osetno bolje rezultate na engleskom. Objašnjenja su na srpskom.

**Zajedničko za sve:** paleta sajta je krem `#fbf3e4`, bordo `#841a1e`, žuta
`#e6a92e`. Svetlo mora biti isto na svim slikama iz iste grupe — toplo,
bočno, kao kasno popodne kroz prozor kuhinje. Bez ljudi u kadru osim gde je
izričito traženo, bez teksta, bez logotipa, bez vodenih žigova.

---

## 1. HERO — sastojci koji sleću oko pice

Trenutno ih je tri (`bosiljak.png`, `kulen.png`, `pelat.png`), a animacija u
`main.js` ima pripremljenih pet položaja. Napravi **pet komada**, pa ćemo
dodati preostala dva u `index.html`.

**Format:** kvadrat 1024×1024, **PNG sa providnom pozadinom**, predmet
popunjava oko 80% kadra.

> **Zašto baš providna pozadina:** slike lete preko heroja i preko naslova.
> JPEG sa belom pozadinom bi ovde ostavio beo pravougaonik — trik sa
> `mix-blend-mode` koji sajt koristi za picu ne radi kad element ima
> transform, a ovi sastojci se rotiraju dok slећu.

### 1.1 Bosiljak
```
Three fresh basil leaves, vibrant deep green, slight curl at the edges,
tiny water droplets on the surface, floating in mid-air, photographed from a
three-quarter top angle, soft warm directional light from the left, crisp
focus, food photography, transparent background, isolated subject, PNG cutout,
no shadow, 1:1
```

### 1.2 Kriška kulena
```
A single slice of Serbian kulen sausage, deep brick-red with visible white fat
marbling and coarse paprika texture, slightly curled edge, floating in mid-air,
three-quarter top angle, soft warm directional light from the left, crisp
focus, food photography, transparent background, isolated subject, PNG cutout,
no shadow, 1:1
```

### 1.3 Polovina čeri paradajza
```
One cherry tomato cut in half, glossy wet inner flesh with seeds visible,
saturated red skin, a drop of juice on the cut surface, floating in mid-air,
three-quarter top angle, soft warm directional light from the left, crisp
focus, food photography, transparent background, isolated subject, PNG cutout,
no shadow, 1:1
```

### 1.4 Kriška pečurke
```
Two thin slices of fresh white champignon mushroom, pale cream color with a
soft brown cap edge, delicate gills visible, floating in mid-air, three-quarter
top angle, soft warm directional light from the left, crisp focus, food
photography, transparent background, isolated subject, PNG cutout, no shadow,
1:1
```

### 1.5 Kačkavalj — ZAMENA

Prva verzija je bila rastopljen sir sa razvučenim nitima. Ne radi na ovoj
veličini: niti zrače na sve strane, silueta se raspada u krake i sa dva metra
razdaljine se čita kao cvet, ne kao sir. Sličice u herou su oko 100px i vide
se u prolazu — oblik mora da bude prepoznatljiv pre nego što se detalji uopšte
razaznaju.

Zato kriška, ne rastopljen sir. Trougao je oblik po kome se sir prepoznaje
i kad je sitan.

**Glavni predlog — kriška sa strane:**
```
A single wedge of semi-hard yellow cheese, clean triangular shape with a
straight rind edge, smooth surface without holes, deep butter-yellow color,
floating in mid-air, three-quarter top angle, soft warm directional light from
the left, crisp focus, food photography, transparent background, isolated
subject, PNG cutout, no shadow, 1:1
```

**Alternativa — kriška i tanak listić uz nju**, ako sam trougao deluje prazno:
```
A wedge of yellow cheese with one thin slice leaning against it, both with
clean straight edges, smooth surface without holes, warm golden tone, floating
in mid-air, three-quarter top angle, soft warm directional light from the left,
crisp focus, food photography, transparent background, isolated subject,
PNG cutout, no shadow, 1:1
```

**Ne traži rupe u siru.** Rupe su odlika ementalera; kačkavalj je pun i
gladak. Uz to su rupe na sličici od 100px samo tamne tačke koje mute obris —
a ako generator pozadinu "naslika" umesto da je napravi, u njima ostaju sivi
kvadratići koje je teško očistiti jer ne dodiruju ivicu slike.

**Gde ide:** `assets/img/` — imenuj ih `hero-bosiljak.png`, `hero-kulen.png`,
`hero-ceri.png`, `hero-pecurka.png`, `hero-kackavalj.png`. Javi kad su tu, da
proširim `.hero__sastojci` na svih pet i rasporedim ih po obodu pice.

---

## 2. KAKO NASTAJE PICA — šest koraka

Ovih šest **mora izgledati kao jedna serija**: isto svetlo, isti sto, isti
ugao. Ako se generišu jedan po jedan, u svaki prompt ubaci istu rečenicu o
svetlu i podlozi (dole je već uključena).

**Format:** kvadrat 1200×1200, **PNG sa providnom pozadinom** za korake 1–4
(sastojci lebde u krugu), a korake 5 i 6 može i JPEG jer se prikazuju kao
fotografija u okviru.

**Zajednički rep prompta** (dodaj na kraj svakog):
```
warm side light from the left, flour-dusted dark wooden table, shallow depth of
field, authentic pizzeria kitchen, natural colors, no text, no logo, no people
```

### Korak 01 — Testo
```
A round ball of freshly kneaded pizza dough being stretched by hand into a
disc, soft and airy, visible flour dust in the air, top-down view, [rep]
```

### Korak 02 — Sos
```
A small copper pot of simmering tomato sauce made from San Marzano peeled
tomatoes, deep red, a wooden spoon lifting a thick strand, steam rising,
dried oregano and garlic beside the pot, top-down view, [rep]
```

### Korak 03 — Kačkavalj
```
A generous handful of shredded yellow cheese falling onto a sauced pizza base,
mid-air motion, the cheese covering the base edge to edge, top-down view, [rep]
```

### Korak 04 — Sastojci
```
Fresh pizza toppings arranged on a cutting board — sliced kulen sausage, thin
prosciutto, sliced mushrooms, red and green peppers, cherry tomatoes — a chef's
knife resting beside them, everything freshly cut, top-down view, [rep]
```

### Korak 05 — Peć
```
A pizza inside a hot stone oven, flames visible at the back, the crust puffed
and blistered with golden and dark spots, cheese bubbling, a wooden peel just
pulling back, glowing orange light on the crust, three-quarter angle, [rep]
```

### Korak 06 — Kutija
```
A whole freshly baked pizza being placed into an open cardboard delivery box,
steam still rising from the surface, the box plain brown kraft cardboard with
no printing, hands in the frame only as a blur at the edge, three-quarter
angle, [rep]
```

**Gde ide:** `assets/img/korak-01.png` … `korak-06.png` (ili `.jpg` za 05 i 06).
Zamena je jedan red po slici u `index.html`, u `.pecenje__slike`.

---

## 3. KO STOJI IZA KUTIJE — sekcija „O nama"

Tekst uz sliku kaže: mala kuhinja, jedna peć na početku, ceo meni kroz iste
ruke, ništa smrznuto, pica kreće tek kad naručiš. Slika treba da **potvrdi
priču o malom mestu i ljudima**, a ne da bude još jedna fotografija hrane —
sada tu stoji `cevapikombo.jpg`, koja o tome ne govori ništa.

**Format:** portret 3:4 ili 4:5, JPEG, 1200px po kraćoj strani.

### Glavni predlog — pizzaiolo kod peći
```
A pizzaiolo in a small neighborhood pizzeria kitchen, sliding a pizza into a
stone oven with a wooden peel, seen from the side, warm orange glow from the
oven falling on the face and forearms, flour on the apron, a modest and well-used
kitchen in the background with steel counters and stacked dough trays, candid
documentary photograph, natural warm color grading, shallow depth of field,
no text, no logo, 4:5 portrait
```

### Alternativa A — ruke, bez lica
Ako klijent ne želi prepoznatljivo lice (a najčešće ne želi, jer se ljudi
menjaju, a slika ostaje):
```
Close-up of a baker's hands stretching pizza dough on a flour-dusted steel
counter in a small pizzeria kitchen, forearms dusted with flour, warm side
light, a stone oven glowing softly out of focus in the background, candid
documentary photograph, natural warm color grading, no faces visible, no text,
no logo, 4:5 portrait
```

### Alternativa B — dvoje u smeni
```
Two cooks working side by side in a small pizzeria kitchen at night, one
stretching dough and one boxing a finished pizza, seen from a slight distance,
warm practical lighting, cluttered but clean working counter, candid
documentary photograph, natural warm color grading, no text, no logo, 4:5
portrait
```

**Preporuka:** uzmi **Alternativu A**. Ruke i testo govore isto što i tekst
(„svaka porudžbina prolazi kroz iste ruke"), a slika ne zastareva kad se
ekipa promeni.

**Gde ide:** `assets/img/o-nama.jpg`, pa se zameni `src` u `.onama__slika`.

---

## Napomena o generisanju

Ako generator ne ume da izbaci providnu pozadinu (DALL·E često ne ume),
traži **čistu belu pozadinu** i pozadinu skini naknadno — `remove.bg`,
Photoshop `Select Subject`, ili Photopea besplatno. Za slike koje na sajtu
idu preko `mix-blend-mode: multiply` (pica u herou, sastojci u sekciji
„Sve je u sastojcima") bela pozadina je čak i u redu i ne mora da se skida.
