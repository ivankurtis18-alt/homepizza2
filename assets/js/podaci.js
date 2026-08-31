/* ============================================================
   HOME PIZZA — PODACI
   Sve što se menja bez diranja dizajna živi ovde.
   ============================================================ */


/* ------------------------------------------------------------
   1. KONTAKT

   ⚠ SVI PODACI ISPOD SU IZMIŠLJENI.
   Sajt još nema odobrenje klijenta, pa su telefon, adresa, mejl i
   društvene mreže privremeno zamenjeni. Zameni vrednosti ovde i
   menja se na celom sajtu — HTML nosi samo data- atribute.

   Tačni su i ostaju: ponuda, cene, radno vreme i besplatna dostava.
   ------------------------------------------------------------ */

const KONTAKT = {
  telefon:       "013/555-0180",
  telefonLink:   "tel:+38113555018",
  mobilni:       "065/555-0180",
  mobilniLink:   "tel:+38165555018",
  adresa:        "Kestenova 12",
  grad:          "26000 Pančevo",

  /* Za mapu u futeru. PLACEHOLDER — ovo je centar Pančeva, ne tačna adresa.
     Kad klijent potvrdi lokaciju, uzmi koordinate sa openstreetmap.org
     (desni klik na tačku → "Prikaži adresu") i upiši ih ovde; mapa i veza
     "otvori u mapama" se same povuku za njima. */
  gpsSirina:     44.8704,
  gpsDuzina:     20.6407,
  mejl:          "kontakt@homepizza-demo.rs",
  instagram:     "Instagram",
  instagramLink: "#",
  facebook:      "Facebook",
  facebookLink:  "#",
  radnoVreme:    "13:00 — 01:00",
  radniDani:     "Svaki dan",

  /* Isto radno vreme, ali u brojkama — odavde ga čita živi natpis
     "otvoreno / zatvoreno". Kad se promeni gore, promeni i ovde, i u
     JSON-LD bloku u index.html. Zatvaranje je posle ponoći, pa je manji
     broj od otvaranja; kod to očekuje. */
  otvaraSe:      13,
  zatvaraSe:     1
};


/* ------------------------------------------------------------
   3. TOČAK — 4 najprodavanije pice
   Redosled u nizu = redosled parčadi sleva nadesno.
     naziv    — mora postojati u kategoriji "pice" (odatle se čitaju cene)
     kratko   — rečenica ispod naziva
     ton      — boja pozadine sekcije dok je ta pica izabrana.
                Drži se krem porodice, sa blagim bordo ili žutim tonom —
                menja se vidno, ali paleta ostaje u dve boje.
     slika    — fotografija u krugu točka
     zum      — koliko se slika uveća unutar kruga. 1 = bez uvećanja,
                za slike na kojima kora već dodiruje ivice kadra.
                Ako se izostavi, koristi se podrazumevana vrednost iz main.js.
     pozadina — opciono: "assets/img/poz-prsuta.webp" (slika iza sekcije)
   ------------------------------------------------------------ */

const TOCAK = [
  {
    naziv: "Pršuta",
    ton: "#f2ddd4",                              /* bleda terakota */
    slika: "assets/img/prsuta3.webp",
    providna: true,                              /* bez kružnog reza — silueta je ivica */
    zum: 1.12,
    pozadina: "assets/img/poz-prsuta.webp",
    kratko: "Pršuta, čeri paradajz i parmezan na tankoj kori. Za one koji znaju šta traže."
  },
  {
    naziv: "Peperoni",
    ton: "#f5dbd5",                              /* bleda crvena */
    slika: "assets/img/peperoni3.webp",
    providna: true,
    zum: 1.12,
    pozadina: "assets/img/poz-peperoni.webp",
    kratko: "Domaći kulen i paprika. Ubedljivo prva po broju porudžbina, svake nedelje."
  },
  {
    naziv: "Vegeterijana",
    ton: "#e7edd9",                              /* bleda maslinasta */
    slika: "assets/img/vegetarijana3.webp",
    providna: true,
    zum: 1.12,
    pozadina: "assets/img/poz-vegeterijana.webp",
    kratko: "Pečurke, paprika, kukuruz i feta. Puna pica, samo bez mesa."
  },
  {
    naziv: "Home Special",
    ton: "#f4e6c6",                              /* bleda senf */
    slika: "assets/img/homespecijal3.webp",
    providna: true,
    zum: 1.12,
    pozadina: "assets/img/poz-home.webp",
    kratko: "Šunka, kulen, panceta i jaje. Kad ne možeš da se odlučiš, uzmi ovu."
  }
];


/* ------------------------------------------------------------
   4. SASTOJCI — red kružnih slika
   ------------------------------------------------------------ */

const SASTOJCI = [
  {
    naziv: "Testo",
    slika: "assets/img/testo.webp",
    providna: true,
    tekst: "Mesi se svakog jutra, od četiri sastojka. Odstoji dovoljno dugo da fermentacija odradi svoje, pa kora izađe lagana umesto teška. Smrznuta kora nikada nije ušla u ovu kuhinju."
  },
  {
    naziv: "Pelat",
    slika: "assets/img/pelat.webp",
    providna: true,
    tekst: "Sos se kuva, ne sipa iz tegle. Pelat, so, list bosiljka i vreme dok se sam ne zgusne. Bez šećera koji prikriva i bez zgušnjivača koji popravlja ono što nije trebalo pokvariti."
  },
  {
    naziv: "Kačkavalj",
    slika: "assets/img/kackavalj.webp",
    providna: true,
    tekst: "Renda se iz komada, tek kad zatreba. Onaj iz kesice ima dodatak protiv lepljenja, pa se topi drugačije i vuče se slabije. Razlika se vidi već pri prvom parčetu."
  },
  {
    naziv: "Kulen",
    slika: "assets/img/kulen.webp",
    providna: true,
    tekst: "Domaći, seče se na licu mesta. Na visokoj vatri mu se ivice podignu i skupe u čašicu, a u toj čašici ostane masnoća koja nosi ceo ukus."
  },
  {
    naziv: "Bosiljak",
    slika: "assets/img/bosiljak.webp",
    providna: true,
    tekst: "Svež, nikad sušen. Dodaje se poslednji, pošto pica već izađe iz peći — unutra bi izgoreo za nekoliko sekundi i ostavio samo gorak trag."
  }
];


/* ------------------------------------------------------------
   5. KORACI — kako poručiti

   ⚠ TRENUTNO SE NE KORISTI. Sekcija je uklonjena sa početne strane
   dok se ne osmisli drugačije. Tekst je zadržan da ne bi propao.
   ------------------------------------------------------------ */

const KORACI = [
  { boja: "zuta",   naslov: "Izaberi",  tekst: "Pogledaj meni i cene. Pice idu u tri veličine — 32, 40 i 50 cm. Sve piše, bez skrivenih doplata." },
  { boja: "bordo",  naslov: "Pozovi",   tekst: "Reci šta želiš i adresu. Okvirno vreme isporuke kažemo odmah, na telefonu. Bez aplikacije i bez naloga." },
  { boja: "zuta",  naslov: "Sačekaj",  tekst: "Donosimo na vrata, bilo gde u Pančevu. Dostava je besplatna, plaća se gotovinom pri preuzimanju." }
];


/* ------------------------------------------------------------
   6. DOSTAVA — tri činjenice

   ⚠ TRENUTNO SE NE KORISTI, iz istog razloga kao KORACI.
   ------------------------------------------------------------ */

const DOSTAVA = [
  { broj: "0 din",   naslov: "Dostava",     tekst: "Ne naplaćuje se. Bez zona, bez doplate za udaljenost i bez minimalne porudžbine." },
  { broj: "13—01",   naslov: "Radno vreme", tekst: "Svaki dan, uključujući vikend i praznike. Poslednja porudžbina do zatvaranja." },
  { broj: "Pančevo", naslov: "Područje",    tekst: "Cela teritorija grada, od centra do naselja. Plaćanje gotovinom pri preuzimanju." }
];


/* ------------------------------------------------------------
   7. IZDVOJENO — kartice iz ostale ponude
   Referencira artikle po nazivu i kategoriji iz liste MENI.
   ------------------------------------------------------------ */

const IZDVOJENO = [
  { naziv: "Home Wings",            kategorija: "piletina", oznaka: "Hit",        boja: "bordo" },
  { naziv: "Home Box",              kategorija: "box",      oznaka: "Kompletno",  boja: "zuta" },
  { naziv: "Ćevapi kombo",          kategorija: "grill",    oznaka: "Za društvo", boja: "zuta" },
  { naziv: "Nutella Plazma Banana", kategorija: "palacinke",oznaka: "Slatko",     boja: "zuta" }
];


/* ------------------------------------------------------------
   8. MENI

   Kategorija:
     id     — sidro u URL-u (#pice) i vrednost filtera
     naziv  — prikazani naziv
     opis   — kratak podnaslov
     kolone — nazivi kolona sa cenama; [] znači jedna cena
     stavke — artikli

   Stavka:
     naziv, opis (sastojci), cene (niz; null = ne radi se), tag, slika
   ------------------------------------------------------------ */

const MENI = [
  {
    id: "pice",
    naziv: "Pice",
    opis: "Tri veličine — 32, 40 i 50 cm.",
    kolone: ["32 cm", "40 cm", "50 cm"],
    stavke: [
      { naziv: "Margarita",     opis: "Kačkavalj, zelene masline, origano",                         cene: [990, 1300, 1500] },
      { naziv: "Kaprićoza",     opis: "Kačkavalj, šunka, pečurke, origano",                         cene: [1050, 1350, 1550] },
      { naziv: "Peperoni",      opis: "Kačkavalj, kulen, paprika, origano",                         cene: [1100, 1500, 1650], tag: "Najtraženija" },
      { naziv: "Slanina",       opis: "Kačkavalj, panceta, paprika, jaje, origano",                 cene: [1240, 1620, 1850] },
      { naziv: "Pečenica",      opis: "Kačkavalj, pečenica, crne masline, feta, čeri paradajz",     cene: [1300, 1700, 1900] },
      { naziv: "Home Deluxe",   opis: "Kačkavalj, šunka, pavlaka, jaje, paprika, masline",          cene: [1300, 1800, 2050] },
      { naziv: "Vegeterijana",  opis: "Kačkavalj, pečurke, paprika, kukuruz, crni luk, feta",       cene: [1350, 1800, 2050] },
      { naziv: "Pršuta",        opis: "Kačkavalj, pršuta, čeri paradajz, parmezan, zelene masline", cene: [1500, 1900, 2150], tag: "Preporuka kuće" },
      { naziv: "Home Special",  opis: "Kačkavalj, šunka, kulen, panceta, jaje, paradajz, masline",  cene: [1500, 1900, 2150] },
      { naziv: "4 Sira",        opis: "Kačkavalj, mocarela, gorgonzola, parmezan",                  cene: [null, 1900, 2100] },
      { naziv: "4 Sobe",        opis: "Četiri pice u jednoj: kaprićoza, peperoni, šunka, pršuta",   cene: [null, 1850, 2050] },
      { naziv: "Cezar",         opis: "Kačkavalj, zelena salata, pileći file, slanina, tartar sos", cene: [null, 1600, 1800] },
      { naziv: "Sweet Home",    opis: "Kačkavalj, pomfrit, pileći file, slatko-ljuti sos, pavlaka",  cene: [null, 1550, 1750] },
      { naziv: "Bella",         opis: "Pavlaka, kačkavalj, pršuta, gorgonzola, parmezan",           cene: [null, null, 2050] },
      { naziv: "Home Calzone",  opis: "Kačkavalj, šunka, pečurke, pavlaka, origano",                cene: [null, null, 2050] }
    ]
  },

  {
    id: "piletina",
    naziv: "Piletina",
    opis: "Krilca, štapići i mešavine.",
    kolone: [],
    stavke: [
      { naziv: "Home Wings",               opis: "25 komada hrskavih krilaca",                           cene: [1750], tag: "Hit" , slika: "assets/img/homewings.webp"},
      { naziv: "Home Wings +",             opis: "25 komada, pomfrit, Coca-Cola 1.5L",                   cene: [1950] },
      { naziv: "Aroma Wings",              opis: "50 komada začinjenih pečenih krilaca",                 cene: [1750], tag: "Hit" },
      { naziv: "Aroma Wings +",            opis: "50 komada, začinjeni krompir, Coca-Cola 1.5L",         cene: [1950] },
      { naziv: "BBQ krilca",               opis: "50 komada u BBQ sosu",                                 cene: [1750] },
      { naziv: "Curry krilca",             opis: "50 komada u curry sosu",                               cene: [1750] },
      { naziv: "Sweet & Chilli krilca",    opis: "50 komada u slatko-ljutom sosu",                       cene: [1750], tag: "Ljuto" },
      { naziv: "Pileći štapići",           opis: "800g pohovanih pilećih štapića",                       cene: [1750] },
      { naziv: "Pileći štapići +",         opis: "800g štapića, pomfrit, Coca-Cola 1.5L",                cene: [1950] },
      { naziv: "Pileći štapići u lepinji", opis: "Pohovani file u lepinji",                              cene: [600] },
      { naziv: "Chicken Mix",              opis: "10 home wings, 15 aroma wings, 300g pilećih štapića",  cene: [1850] },
      { naziv: "Chicken Mix +",            opis: "Mešana krilca, 300g štapića, pomfrit, Coca-Cola 1.5L", cene: [2050] }
    ]
  },

  {
    id: "obroci",
    naziv: "Obroci",
    opis: "Glavno jelo, prilog i piće — jedna cena.",
    kolone: [],
    stavke: [
      { naziv: "Home Wings obrok",     opis: "6 krilaca, pomfrit, sweet chilli, Coca-Cola 0.33L",      cene: [1050] },
      { naziv: "Aroma Wings obrok",    opis: "10 krilaca, začinjeni krompir, chilli, Coca-Cola 0.33L", cene: [1050] },
      { naziv: "BBQ Wings obrok",      opis: "10 krilaca, onion rings, chilli, Coca-Cola 0.33L",       cene: [1050] },
      { naziv: "Curry krilca obrok",   opis: "10 krilaca, pomfrit, 2 sosa, Coca-Cola 0.33L",           cene: [1050] },
      { naziv: "Sweet & Chilli obrok", opis: "10 krilaca, pomfrit, 2 sosa, Coca-Cola 0.33L",           cene: [1050] },
      { naziv: "Hot Chilli obrok",     opis: "10 krilaca, pomfrit, 2 sosa, Coca-Cola 0.33L",           cene: [1050], tag: "Ljuto" },
      { naziv: "Flips Wings obrok",    opis: "7 flips krilaca, onion rings, BBQ sos, Coca-Cola 0.33L", cene: [1050] },
      { naziv: "Štapići obrok",        opis: "250g piletine, 250g pomfrita, sosevi, Coca-Cola 0.33L",  cene: [1050] },
      { naziv: "Pileći štapići obrok", opis: "Štapići u lepinji, pomfrit, Coca-Cola 0.33L",            cene: [1050] },
      { naziv: "Pljeskavica obrok",    opis: "Pljeskavica, pomfrit, Coca-Cola 0.33L",                  cene: [1050] },
      { naziv: "Gurmanska obrok",      opis: "Gurmanska pljeskavica, pomfrit, Coca-Cola 0.33L",        cene: [1050] },
      { naziv: "Filovana obrok",       opis: "Filovana pljeskavica, pomfrit, Coca-Cola 0.33L",         cene: [1100] },
      { naziv: "Ćevapi obrok",         opis: "Ćevapi, pomfrit, Coca-Cola 0.33L",                       cene: [1050] },
      { naziv: "Kobasica obrok",       opis: "Roštiljska kobasica, pomfrit, Coca-Cola 0.33L",          cene: [1050] },
      { naziv: "Rolovano belo obrok",  opis: "Rolovano belo meso, pomfrit, Coca-Cola 0.33L",           cene: [1050] },
      { naziv: "Batak obrok",          opis: "Pileći batak, pomfrit, Coca-Cola 0.33L",                 cene: [1050] }
    ]
  },

  {
    id: "burgeri",
    naziv: "Burgeri",
    opis: "Za jednog ili za celu ekipu.",
    kolone: [],
    stavke: [
      { naziv: "Pileći burger",   opis: "Burger sa sosom, salatom, kačkavaljem i povrćem",    cene: [1050] },
      { naziv: "Pileći burgeri",  opis: "4 burgera sa sosom, salatom, kačkavaljem i povrćem", cene: [2050] },
      { naziv: "Porodični obrok", opis: "4 burgera, sos, salata, kačkavalj, povrće, pomfrit, Coca-Cola 1.5L", cene: [2350], tag: "Za društvo" }
    ]
  },

  {
    id: "grill",
    naziv: "Grill",
    opis: "Sa roštilja. Kombo pakovanja za društvo.",
    kolone: [],
    stavke: [
      { naziv: "Ćevapi",                  opis: "5 komada u lepinji",                        cene: [550] },
      { naziv: "Ćevapi kombo",            opis: "30 komada, pomfrit, luk, začin, 3 sosa",    cene: [1950], tag: "Za društvo" , slika: "assets/img/cevapikombo.webp"},
      { naziv: "Ćevapi 1kg",              opis: "Kilogram ćevapa",                           cene: [2050] },
      { naziv: "Pljeskavica",             opis: "Lepinja, pljeskavica 200g",                 cene: [550] },
      { naziv: "Gurmanska pljeskavica",   opis: "Pljeskavica, kačkavalj, panceta, jaje",     cene: [600] },
      { naziv: "Filovana pljeskavica",    opis: "Punjena kačkavaljem, pancetom i jajetom",   cene: [700] },
      { naziv: "Roštiljska kobasica",     opis: "Dimljena kobasica u lepinji, 200g",         cene: [600] },
      { naziv: "Roštiljska kombo",        opis: "500g kobasice, wedges krompir, 5 sosova",   cene: [1950] },
      { naziv: "Roštiljska kobasica 1kg", opis: "Kilogram roštiljske kobasice",              cene: [2050] },
      { naziv: "Rolovano belo meso",      opis: "Rolnice od belog mesa sa slaninom, u lepinji", cene: [650] },
      { naziv: "Rolovano kombo",          opis: "600g rolovanog belog mesa, pomfrit, 4 sosa",  cene: [2100] },
      { naziv: "Rolovano belo 1kg",       opis: "Kilogram rolovanog belog mesa",               cene: [2300] },
      { naziv: "Batak",                   opis: "Pileći batak u lepinji",                      cene: [550] },
      { naziv: "Pileći batak 1kg",        opis: "Kilogram pilećeg bataka",                     cene: [1850] },
      { naziv: "Mešano meso 1kg",         opis: "Kilogram mešanog mesa uz 2 lepinje",          cene: [2250] }
    ]
  },

  {
    id: "box",
    naziv: "Box",
    opis: "Kompletan obrok u jednoj kutiji — sve po 1.950 din.",
    kolone: [],
    stavke: [
      { naziv: "Classic Box", opis: "Pica, 250g piletine, 250g pomfrita, sosevi, Coca-Cola 1.5L", cene: [1950] },
      { naziv: "Home Box",    opis: "Pica 32cm, home wings, sweet chilli, Coca-Cola 1.5L",        cene: [1950], tag: "Hit" , slika: "assets/img/homebox.webp"},
      { naziv: "Aroma Box",   opis: "Pica 32cm, aroma wings, začinjeni krompir, Coca-Cola 1.5L",  cene: [1950] },
      { naziv: "Flips Box",   opis: "Pica, flips wings, onion rings, sosevi, Coca-Cola 1.5L",     cene: [1950] }
    ]
  },

  {
    id: "palacinke",
    naziv: "Palačinke",
    opis: "Prave se po porudžbini.",
    kolone: [],
    stavke: [
      { naziv: "Marmelada kajsija",       opis: "Kajsija marmelada",                                          cene: [250] },
      { naziv: "Nutella",                 opis: "Nutella",                                                    cene: [350] },
      { naziv: "Nutella Plazma Banana",   opis: "Nutella, mlevena plazma, banana",                            cene: [450], tag: "Hit" , slika: "assets/img/nutellaplazmabanana.webp"},
      { naziv: "Vanila Malina",           opis: "Vanila, fil od maline, toping malina, sveža malina",         cene: [450] },
      { naziv: "Narandža Tamna čokolada", opis: "Narandža, tamna čokolada, cimet",                            cene: [500] },
      { naziv: "Pistaći Malina",          opis: "Krem od pistaća, fil od maline, toping pistaći, sveža malina", cene: [600] }
    ]
  },

  {
    id: "deserti",
    naziv: "Deserti",
    opis: "",
    kolone: [],
    stavke: [
      { naziv: "Slatki uštipci", opis: "Domaći uštipci sa šećerom", cene: [400] }
    ]
  },

  {
    id: "salate",
    naziv: "Salate",
    opis: "Sveže, pravljene na licu mesta.",
    kolone: [],
    stavke: [
      { naziv: "Šopska salata", opis: "Paradajz, krastavac, crni luk, sir",               cene: [300] },
      { naziv: "Grčka salata",  opis: "Paradajz, krastavac, crni luk, masline, feta sir", cene: [300] },
      { naziv: "Srpska salata", opis: "Paradajz, krastavac, crni luk, ljuta papričica",   cene: [250] },
      { naziv: "Kupus salata",  opis: "250g",                                             cene: [200] }
    ]
  },

  {
    id: "dodaci",
    naziv: "Dodaci",
    opis: "Prilozi i dodaci uz palačinke.",
    kolone: [],
    stavke: [
      { naziv: "Pomfrit",               opis: "",                       cene: [280] },
      { naziv: "Aroma krompir",         opis: "Začinjeni krompir",      cene: [280] },
      { naziv: "Onion Rings",           opis: "Prstenovi luka",         cene: [280] },
      { naziv: "Garlic Sticks",         opis: "Štapići sa belim lukom", cene: [250] },
      { naziv: "Lepinja",               opis: "",                       cene: [75] },
      { naziv: "Tortilja",              opis: "",                       cene: [75] },
      { naziv: "Nutella",               opis: "100g",                   cene: [200] },
      { naziv: "Mlevena plazma",        opis: "50g",                    cene: [50] },
      { naziv: "Banana",                opis: "",                       cene: [50] },
      { naziv: "Višnja",                opis: "",                       cene: [100] },
      { naziv: "Malina",                opis: "",                       cene: [100] },
      { naziv: "Toping malina",         opis: "",                       cene: [50] },
      { naziv: "Toping pistaći",        opis: "",                       cene: [100] },
      { naziv: "Toping čokolada",       opis: "",                       cene: [75] },
      { naziv: "Toping tamna čokolada", opis: "",                       cene: [75] }
    ]
  },

  {
    id: "pica-napitci",
    naziv: "Pića",
    opis: "",
    kolone: [],
    stavke: [
      { naziv: "Coca-Cola 1.5L",       opis: "", cene: [200] },
      { naziv: "Coca-Cola Zero 1.5L",  opis: "", cene: [200] },
      { naziv: "Coca-Cola 0.33L",      opis: "", cene: [150] },
      { naziv: "Coca-Cola Zero 0.33L", opis: "", cene: [150] }
    ]
  }
];
