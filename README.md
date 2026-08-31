# Home Pizza — sajt

Statični sajt: HTML, CSS i osnovni JS. Bez build procesa i bez zavisnosti.
Otvara se duplim klikom na `index.html`.

```
homepizza.novi/
├── index.html          početna
├── meni.html           ceo cenovnik sa pretragom
└── assets/
    ├── css/style.css   ceo dizajn sistem
    ├── js/podaci.js    KONTAKT, TRAKA, TOCAK, SASTOJCI, KORACI, DOSTAVA, IZDVOJENO, MENI
    ├── js/main.js      logika
    └── img/            slike (za sada samo hero.jpg)
```

## Dokle smo stigli

Ova faza je **struktura, CSS i onoliko JS-a koliko treba da sajt radi.**
Animacije na skrol namerno nisu ubačene — dolaze u sledećem koraku.
Postoje samo hover prelazi na dugmadima i karticama.

## Dizajn

- **Boje:** krem `#fbf3e4` · tamna `#1b1410` · crvena `#e63329` · žuta `#f5c518` · zelena `#1e7a3c`
- **Tipografija:** Anton (krupni verzalni naslovi) + Inter (tekst)
- **Forma:** debele crne ivice od 2px, zaobljene kartice, pilule za dugmad i oznake
- **Ritam:** sekcije se smenjuju po boji — krem → crvena traka → krem → topli
  preliv → krem → tamna → žuta → crvena → tamni futer

Sve boje i razmaci su promenljive na vrhu `style.css`, u bloku `:root`.

## Redosled sekcija na početnoj

1. **Hero** — naslov levo, pica u krugu desno, na toplom prelivu
2. **Crvena traka** — šest kratkih poruka razdvojenih zvezdicama
3. **Najprodavanije** — točak sa 4 pice; klik na parče menja picu, oznaku, opis i cene
4. **Iz ostale ponude** — 4 kartice sa kružnim slikama
5. **Sastojci** — red od 5 kružnih slika
6. **Kako se poručuje** — tamna sekcija sa 3 numerisane kartice (žuta, crvena, zelena)
7. **Dostava** — žuta sekcija sa 3 kartice
8. **Poruči** — crvena sekcija sa kontaktom
9. **Futer** — tamni

## ⚠ Izmišljeni podaci

Sajt još nema odobrenje klijenta, pa su **telefon, adresa, mejl, Instagram i
Facebook privremeno izmišljeni**. Svi su u objektu `KONTAKT` na vrhu
`assets/js/podaci.js` — zameni vrednosti tamo i menja se na celom sajtu.
HTML nosi samo `data-` atribute.

U futeru obe strane stoji vidljiva napomena; obriši blok `<p class="napomena">`
kad podaci postanu pravi.

**Tačni su i ostaju:** ponuda, sve cene, radno vreme 13—01h svaki dan i
besplatna dostava na celoj teritoriji Pančeva.

## Slike

Trenutno postoji samo `hero.jpg`. Sve ostalo su placeholder blokovi.

Slike se dodaju **samo u podacima**, nigde u HTML-u:

```js
// pica u točku
{ naziv: "Peperoni", ..., slika: "assets/img/peperoni.jpg" }

// artikal u meniju i na karticama
{ naziv: "Home Wings", ..., slika: "assets/img/wings.jpg" }

// sastojak
{ naziv: "Bosiljak", opis: "...", slika: "assets/img/bosiljak.jpg" }
```

Sve slike su u krugovima, pa traži **kvadratne fotografije (1:1)**.
Prikazuju se na oko 170px, pa je 800×800 sasvim dovoljno.

## Kako menjati ponudu i cene

Sve je u `assets/js/podaci.js`, u listi `MENI`.

```js
{ naziv: "Margarita",
  opis:  "Kačkavalj, zelene masline, origano",
  cene:  [990, 1300, 1500],   // redom: 32, 40, 50 cm
  tag:   "Najtraženija" }     // opciono
```

- `null` u nizu cena znači da se ta veličina ne radi — prikazuje se „—".
- Kategorije bez veličina imaju `kolone: []` i jednu cenu: `cene: [550]`.
- Brojači stavki i dugmad kategorija računaju se sami.

## Strana menija

Cenovnik stoji u velikom zelenom panelu. Otvorena je jedna kategorija; klik na
kategoriju menja prikaz. Kategorije sa jednom cenom idu u dve kolone, pice u
jednu jer imaju tri cene.

Pretraga traži kroz ceo meni i ignoriše kvačice — „cevapi" nalazi „Ćevapi".
Tokom pretrage kategorije sa pogotkom postaju crvene i pokazuju broj pronađenog,
a klik na njih sužava rezultat na tu kategoriju.

Linkovi tipa `meni.html#grill` otvaraju tačno tu kategoriju.

## Sledeći korak

Efekti i animacije: pomeranje crvene trake, pojavljivanje sekcija pri skrolu,
pretapanje u točku, podizanje kartica, odbrojavanje brojeva u sekciji dostave.
