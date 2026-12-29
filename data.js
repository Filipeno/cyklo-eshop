// Ukázková data. Názvy, ceny, sklad i kódy jsou vymyšlené, skutečné zboží se převezme ze stávajícího e-shopu.
// Kategorie: h = větev ve stromu kategorií Heureky (produkt může mít vlastní), bod = místo na nákresu kola.
const H = 'Heureka.cz | Sport a outdoor | Sporty | Cyklistika | ';
const KATEGORIE = [
  { id: 'gripy', nazev: 'Gripy a omotávky', bod: [560, 78], h: H + 'Komponenty na kolo | Ovládání na kolo | Cyklistické gripy a omotávky' },
  { id: 'svetla', nazev: 'Světla', bod: [672, 108], h: H + 'Příslušenství na kolo | Světla na kolo' },
  { id: 'sedla', nazev: 'Sedla', bod: [338, 62], h: H + 'Komponenty na kolo | Sedla na kolo' },
  { id: 'brasny', nazev: 'Brašny', bod: [165, 190], h: H + 'Příslušenství na kolo | Brašny na kolo' },
  { id: 'lahve', nazev: 'Láhve', bod: [492, 218], h: H + 'Příslušenství na kolo | Láhve na kolo' },
  { id: 'plaste', nazev: 'Pláště', bod: [850, 340], h: H + 'Komponenty na kolo | Pláště na kolo' },
  { id: 'duse', nazev: 'Duše', bod: [771, 269], h: H + 'Komponenty na kolo | Duše na kolo' },
  { id: 'brzdy', nazev: 'Destičky a špalky', bod: [700, 340], h: H + 'Komponenty na kolo | Ovládání na kolo | Brzdy na kolo | Brzdové destičky na kolo' },
  { id: 'pedaly', nazev: 'Pedály', bod: [462, 440], h: H + 'Komponenty na kolo | Komponenty pro pohon kol | Pedály na kolo' },
  { id: 'retezy', nazev: 'Řetězy', bod: [305, 392], h: H + 'Komponenty na kolo | Komponenty pro pohon kol | Řetězy na kolo' },
  { id: 'kazety', nazev: 'Kazety', nadpis: 'Kazety a vícekolečka', bod: [200, 340], h: H + 'Komponenty na kolo | Převody na kolo | Kazety na kolo' },
  { id: 'helmy', nazev: 'Helmy', h: H + 'Oblečení a boty na kolo | Helmy na kolo' },
  { id: 'zamky', nazev: 'Zámky', h: H + 'Příslušenství na kolo | Zámky na kolo' },
  { id: 'hustilky', nazev: 'Hustilky', h: H + 'Nářadí na kolo a údržba | Hustilky' },
  { id: 'naradi', nazev: 'Nářadí', h: H + 'Nářadí na kolo a údržba | Nářadí na kolo' }
];
// Rozměry kol: označení na plášti -> průměr ráfku v mm (ETRTO). 28″ a 29″ mají stejný ráfek, liší se šířkou plášťů.
const ROZMERY = { '20': 406, '24': 507, '26': 559, '27,5': 584, '28': 622, '29': 622 };
const PRO_KOLA = { '20': 'dětská a skládací', '24': 'dětská', '26': 'starší horská', '27,5': 'horská', '28': 'treková, městská a silniční', '29': 'horská' };
// Počet koleček na zadním kole, ne počet všech převodů
const KOLECKA = [1, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const ORECHY = { hg: 'Ořech HG', hg7: 'Ořech HG kratší (7 koleček)', hgs: 'Ořech HG silniční (11 koleček)', ms: 'Ořech Micro Spline', xd: 'Ořech XD', zavit: 'Závit na náboji' };

// slova: další výrazy, pod kterými to zákazník hledá; na stránce se neukazují
// v: varianta (kód, popis, cena, kusů skladem, údaje)
// kola = označení průměru, etrto = šířka-průměr ráfku v mm (u duší rozsah šířek), kolecka = počty koleček vzadu,
// orech = uchycení kazety, pohon = systém u 12 koleček, over = sedět musí ještě něco dalšího
const v = (kod, nazev, cena, sklad, pro = {}) => ({ kod, nazev, cena, sklad, ...pro });
const PRODUKTY = [
  { id: 'plast-korinek', kat: 'plaste', nazev: 'Plášť Kořínek', k: 'Horský, na lesní cesty a kořeny', barva: 'cerna', vzor: 'hruby', slova: 'mtb',
    popis: 'Vyšší vzorek drží v hlíně i na mokrých kořenech. Na delší přesuny po asfaltu se nehodí.',
    par: { 'Patka': 'kevlarová, skládací', 'Bezdušové použití': 'ano, s bezdušovým ráfkem' }, var: 'Rozměr',
    v: [v('26x210', '26 × 2,10', 690, 4, { kola: ['26'], etrto: '54-559' }), v('275x225', '27,5 × 2,25', 749, 6, { kola: ['27,5'], etrto: '57-584' }), v('29x225', '29 × 2,25', 790, 11, { kola: ['29'], etrto: '57-622' }), v('29x240', '29 × 2,40', 840, 0, { kola: ['29'], etrto: '62-622' })] },
  { id: 'plast-uvoz', kat: 'plaste', nazev: 'Plášť Úvoz', k: 'Na šotolinu a cyklostezky', barva: 'hneda', vzor: 'jemny', slova: 'trekový krosový gravel',
    popis: 'Hladký střed jede lehce po asfaltu, boky podrží v zatáčce na šotolině.',
    par: { 'Patka': 'kevlarová, skládací', 'Bezdušové použití': 'ano, s bezdušovým ráfkem' }, var: 'Rozměr',
    v: [v('28x160', '28 × 1,60', 690, 8, { kola: ['28'], etrto: '42-622' }), v('28x175', '28 × 1,75', 690, 3, { kola: ['28'], etrto: '47-622' })] },
  { id: 'plast-dojizdka', kat: 'plaste', nazev: 'Plášť Dojížďka', k: 'Do města, s reflexním pruhem', barva: 'cerna', vzor: 'hladky', slova: 'městský trekový',
    popis: 'Vrstva proti průpichu a reflexní pruh na boku. Je těžší, zato vydrží.',
    par: { 'Patka': 'drátová', 'Bezdušové použití': 'ne' }, var: 'Rozměr',
    v: [v('26x175', '26 × 1,75', 399, 7, { kola: ['26'], etrto: '47-559' }), v('275x200', '27,5 × 2,00', 449, 5, { kola: ['27,5'], etrto: '50-584' }), v('28x150', '28 × 1,50', 429, 14, { kola: ['28'], etrto: '40-622' })] },
  { id: 'plast-asfalt', kat: 'plaste', nazev: 'Plášť Asfalt', k: 'Úzký, na silniční kolo', barva: 'cerna', vzor: 'uzky',
    popis: 'Hladký plášť na asfalt. Na trekové nebo horské kolo je příliš úzký.',
    par: { 'Patka': 'kevlarová, skládací', 'Bezdušové použití': 'ne' }, var: 'Rozměr',
    v: [v('700x25', '700 × 25C', 649, 9, { kola: ['28'], etrto: '25-622' }), v('700x28', '700 × 28C', 669, 6, { kola: ['28'], etrto: '28-622' })] },
  { id: 'plast-hriste', kat: 'plaste', nazev: 'Plášť Hřiště', k: 'Na dětské kolo', barva: 'cerna', vzor: 'jemny',
    popis: 'Univerzální vzorek na chodník, trávu i polní cestu.',
    par: { 'Patka': 'drátová', 'Bezdušové použití': 'ne' }, var: 'Rozměr',
    v: [v('20x175', '20 × 1,75', 249, 8, { kola: ['20'], etrto: '47-406' }), v('24x175', '24 × 1,75', 279, 6, { kola: ['24'], etrto: '47-507' })] },
  { id: 'duse-galuskovy', kat: 'duse', nazev: 'Duše s galuskovým ventilkem', slova: 'galuskový ventilek', k: 'Úzký ventilek (Presta), délka 40 mm', popis: 'Úzký ventilek mají hlavně silniční a novější horská kola. V ráfku s velkým otvorem pro autoventilek se může vytrhnout, použijte redukci nebo duši s autoventilkem.',
    par: { 'Ventilek': 'galuskový (Presta), 40 mm', 'Otvor v ráfku': 'asi 6,5 mm', 'Materiál': 'butyl' }, var: 'Na pláště',
    v: [v('26', '26 × 1,50–2,40', 129, 12, { kola: ['26'], etrto: '40/62-559' }), v('275', '27,5 × 1,50–2,40', 129, 22, { kola: ['27,5'], etrto: '40/62-584' }), v('28s', '700 × 18–28C', 119, 16, { kola: ['28'], etrto: '18/28-622' }), v('28t', '28 × 1,10–1,75', 119, 31, { kola: ['28'], etrto: '28/47-622' }), v('29', '29 × 1,50–2,40', 129, 40, { kola: ['29'], etrto: '40/62-622' })] },
  { id: 'duse-auto', kat: 'duse', nazev: 'Duše s autoventilkem', slova: 'autoventilek auto ventilek', k: 'Široký ventilek jako u auta', popis: 'Dofouknete ji i na benzince. Do ráfku s malým otvorem pro galuskový ventilek neprojde.',
    par: { 'Ventilek': 'auto (Schrader), 40 mm', 'Otvor v ráfku': 'asi 8,5 mm', 'Materiál': 'butyl' }, var: 'Na pláště',
    v: [v('20', '20 × 1,50–2,40', 109, 10, { kola: ['20'], etrto: '40/62-406' }), v('24', '24 × 1,50–2,40', 109, 9, { kola: ['24'], etrto: '40/62-507' }), v('26', '26 × 1,50–2,40', 115, 15, { kola: ['26'], etrto: '40/62-559' }), v('28t', '28 × 1,10–1,75', 115, 18, { kola: ['28'], etrto: '28/47-622' }), v('29', '29 × 1,50–2,40', 125, 0, { kola: ['29'], etrto: '40/62-622' })] },
  { id: 'retez-tah', kat: 'retezy', nazev: 'Řetěz Tah', k: 'Na kola s přehazovačkou', popis: 'Řetěz se vybírá podle počtu koleček na zadním kole. U 12 koleček záleží i na značce pohonu. Přebytečné články se zkrátí nýtovačem.',
    par: { 'Spojka': 'v balení' }, var: 'Počet koleček vzadu',
    v: [v('8', '5–8 koleček', 249, 20, { kolecka: [5, 6, 7, 8], par: { 'Šířka řetězu': 'asi 7,1 mm', 'Počet článků': '116' } }), v('9', '9 koleček', 349, 9, { kolecka: [9], par: { 'Šířka řetězu': 'asi 6,6 mm', 'Počet článků': '116' } }), v('10', '10 koleček', 399, 7, { kolecka: [10], par: { 'Šířka řetězu': 'asi 6 mm', 'Počet článků': '116' } }), v('11', '11 koleček', 549, 12, { kolecka: [11], par: { 'Šířka řetězu': 'asi 5,5 mm', 'Počet článků': '118' } }),
      v('12s', '12 koleček, Shimano HG+', 790, 4, { kolecka: [12], pohon: 'Shimano HG+', over: 1, par: { 'Šířka řetězu': 'asi 5,3 mm', 'Počet článků': '126' } }), v('12e', '12 koleček, SRAM Eagle', 690, 5, { kolecka: [12], pohon: 'SRAM Eagle', over: 1, par: { 'Šířka řetězu': 'asi 5,3 mm', 'Počet článků': '126' } })] },
  { id: 'retez-mesto', kat: 'retezy', nazev: 'Řetěz Město', k: 'Pro 1 kolečko vzadu', slova: 'singlespeed torpédo', popis: 'Na kola bez přehazovačky a na řazení v náboji. K přehazovačce se nehodí, je na ni moc široký.', barva: 'jeden',
    par: { 'Rozměr': '1/2 × 1/8″', 'Počet článků': '112', 'Spojka': 'v balení' }, v: [v('1', '', 199, 11, { kolecka: [1] })] },
  { id: 'kazeta-kopec', kat: 'kazety', nazev: 'Kazeta Kopec', k: 'Horská, lehký převod do stoupání', popis: 'Velké největší kolečko pomůže v kopci. Musí ho ale zvládnout vaše přehazovačka, najděte si její největší povolený počet zubů.',
    par: { 'Materiál': 'ocel, největší kolečko hliník' }, var: 'Počet koleček a zubů',
    v: [v('10', '10 koleček, 11–42 zubů', 1290, 3, { kolecka: [10], orech: 'hg', over: 1 }), v('11', '11 koleček, 11–46 zubů', 1690, 5, { kolecka: [11], orech: 'hg', over: 1 }), v('12', '12 koleček, 11–50 zubů', 2290, 2, { kolecka: [12], orech: 'hg', pohon: 'SRAM Eagle', over: 1 })] },
  { id: 'kazeta-vrchol', kat: 'kazety', nazev: 'Kazeta Vrchol', k: 'Horská, 12 koleček od 10 zubů', popis: 'Nejmenší kolečko s 10 zuby se na běžný ořech HG nevejde. Před objednáním se podívejte, jaký ořech má váš náboj.',
    par: { 'Materiál': 'ocel a hliník' }, var: 'Ořech a počet zubů',
    v: [v('ms', 'Micro Spline, 10–51 zubů', 2690, 3, { kolecka: [12], orech: 'ms', pohon: 'Shimano HG+', over: 1 }), v('xd', 'XD, 10–52 zubů', 5490, 1, { kolecka: [12], orech: 'xd', pohon: 'SRAM Eagle', over: 1 })] },
  { id: 'kazeta-rovina', kat: 'kazety', nazev: 'Kazeta Rovina', k: 'Treková a silniční, jemné odstupňování', popis: 'Malé skoky mezi převody pro plynulé šlapání na silnici a trekovém kole.',
    par: { 'Materiál': 'ocel' }, var: 'Počet koleček a zubů',
    v: [v('7', '7 koleček, 11–28 zubů', 449, 4, { kolecka: [7], orech: 'hg7', over: 1 }), v('8', '8 koleček, 11–32 zubů', 549, 9, { kolecka: [8], orech: 'hg', over: 1 }), v('9', '9 koleček, 11–32 zubů', 690, 8, { kolecka: [9], orech: 'hg', over: 1 }), v('10', '10 koleček, 11–34 zubů', 890, 6, { kolecka: [10], orech: 'hg', over: 1 }), v('11', '11 koleček, 11–32 zubů', 1490, 3, { kolecka: [11], orech: 'hgs', over: 1 })] },
  { id: 'vicekolecko', kat: 'kazety', nazev: 'Vícekolečko Pohoda', slova: 'freewheel', k: 'Šroubovací, na starší a dětská kola', popis: 'Šroubuje se na závit náboje. Na náboj s ořechem pro kazetu nepatří.',
    par: { 'Materiál': 'ocel' }, var: 'Počet koleček a zubů',
    v: [v('6', '6 koleček, 14–28 zubů', 329, 6, { kolecka: [6], orech: 'zavit', over: 1 }), v('7', '7 koleček, 14–28 zubů', 349, 8, { kolecka: [7], orech: 'zavit', over: 1 })] },
  { id: 'desticky-ticho', kat: 'brzdy', nazev: 'Brzdové destičky Ticho', k: 'Organické, na kotoučové brzdy', popis: 'Měkčí směs brzdí tiše a šetří kotouč. V blátě se opotřebí rychleji než kovová.',
    par: { 'Směs': 'organická', 'Balení': '1 pár na jednu brzdu, s pružinou' }, var: 'Tvar podle třmenu',
    v: [v('b', 'Shimano, tvar B', 219, 26, { par: { 'Třmeny': 'například BR-MT200, BR-MT400' } }), v('j', 'Shimano, tvar J', 239, 17, { par: { 'Třmeny': 'například BR-M8100, BR-M785' } })] },
  { id: 'desticky-sjezd', kat: 'brzdy', nazev: 'Brzdové destičky Sjezd', k: 'Kovové, do bláta a dlouhých klesání', popis: 'Kovová směs vydrží vyšší teplotu a mokro, může být hlučnější. Na kotouč s nápisem „resin pad only“ nepatří, rychle by ho zničila.',
    par: { 'Směs': 'kovová', 'Balení': '1 pár na jednu brzdu, s pružinou' }, var: 'Tvar podle třmenu',
    v: [v('j', 'Shimano, tvar J', 389, 9, { par: { 'Třmeny': 'například BR-M8100, BR-M785' } }), v('n', 'Shimano, tvar N', 449, 0, { par: { 'Třmeny': 'čtyřpístové, například BR-M8120, BR-M7120' } })] },
  { id: 'spalky-v', kat: 'brzdy', nazev: 'Brzdové špalky na V-brzdy', k: 'Na ráfkové brzdy, 70 mm', popis: 'Na kola, kde brzda svírá ráfek. Na kotoučové brzdy a silniční čelisti se nehodí.',
    h: H + 'Komponenty na kolo | Ovládání na kolo | Brzdy na kolo | Brzdové špalky na kolo',
    par: { 'Délka': '70 mm', 'Uchycení': 'závitový čep s maticí', 'Balení': '1 pár na jednu brzdu' }, v: [v('1', '', 129, 24)] },
  { id: 'pedaly-plosina', kat: 'pedaly', nazev: 'Pedály Plošina', k: 'Široké, s vyměnitelnými piny', popis: 'Na běžné boty, piny drží podrážku i za mokra. Levý pedál má levý závit. Některá dětská kola mají menší závit 1/2″, na ta nepasují.',
    par: { 'Materiál': 'hliník', 'Závit': '9/16″', 'Balení': 'pár' }, v: [v('1', '', 890, 7)] },
  { id: 'sedlo-vylet', kat: 'sedla', nazev: 'Sedlo Výlet', k: 'Na celodenní ježdění', popis: 'Středně měkké sedlo s odlehčením uprostřed. Šířku vybírejte podle rozteče sedacích kostí.',
    par: { 'Ližiny': 'ocelové, 7 mm' }, var: 'Šířka', v: [v('145', '145 mm', 990, 5), v('160', '160 mm', 990, 4)] },
  { id: 'gripy-objimka', kat: 'gripy', nazev: 'Gripy s objímkou', k: 'Na rovná řídítka, neprotáčejí se', popis: 'Utahují se jedním šroubem, nasadíte je bez lepidla. K otočnému řazení potřebujete kratší gripy.',
    par: { 'Délka': '130 mm', 'Průměr řídítek': '22,2 mm', 'Balení': 'pár' }, v: [v('1', '', 329, 19)] },
  { id: 'omotavka', kat: 'gripy', nazev: 'Omotávka Korek', k: 'Na silniční řídítka (berany)', popis: 'Tlumí vibrace a nelepí se na dlaně. Na rovná řídítka patří gripy.',
    par: { 'Tloušťka': '2,5 mm', 'Balení': '2 pásky, zátky a lepicí pásky' }, v: [v('1', '', 299, 8)] },
  { id: 'svetlo-predni', kat: 'svetla', nazev: 'Přední světlo 600 lm', k: 'Nabíjení přes USB-C', popis: 'Na neosvětlenou cestu i do města. Držák jde sundat bez nářadí.',
    par: { 'Výkon': '600 lm', 'Výdrž': '2 h naplno, 9 h úsporně' }, v: [v('1', '', 1090, 13)] },
  { id: 'svetlo-zadni', kat: 'svetla', nazev: 'Zadní světlo s brzdovým režimem', k: 'Při brzdění se rozsvítí víc', popis: 'Připnete ho na sedlovku nebo brašnu.', vzor: 'zadni',
    par: { 'Výkon': '50 lm', 'Výdrž': '12 h' }, v: [v('1', '', 590, 0)] },
  { id: 'brasna-nosic', kat: 'brasny', nazev: 'Brašna na nosič 20 l', k: 'Vodotěsná, rolovací uzávěr', popis: 'Zavěsíte ji jednou rukou, ucho slouží k nošení. Potřebujete nosič s trubkou do 16 mm.',
    par: { 'Objem': '20 l', 'Uchycení': 'háčky na trubku 8–16 mm', 'Balení': '1 kus' }, v: [v('1', '', 1490, 6)] },
  { id: 'lahev-litr', kat: 'lahve', nazev: 'Láhev 0,75 l', k: 'Do běžného košíku', popis: 'Široké hrdlo se dobře myje. Košík na láhev není součástí.',
    par: { 'Objem': '0,75 l', 'Průměr': '74 mm', 'Mytí': 'v myčce' }, v: [v('1', '', 199, 35)] },
  { id: 'helma-stezka', kat: 'helmy', nazev: 'Helma Stezka', k: 'S kšiltem a otočným kolečkem', popis: 'Obvod hlavy změřte asi 2 cm nad obočím.',
    par: { 'Hmotnost': '310 g', 'Norma': 'EN 1078' }, var: 'Velikost', v: [v('sm', 'S/M, 54–58 cm', 1590, 4), v('lxl', 'L/XL, 58–62 cm', 1590, 2)] },
  { id: 'zamek-podkova', kat: 'zamky', nazev: 'Zámek Podkova', k: 'Pevný oblouk, dva klíče', popis: 'Obepne rám i stojan. Držák na rám je v balení.',
    par: { 'Tloušťka oblouku': '13 mm', 'Hmotnost': '1,1 kg' }, v: [v('1', '', 890, 8)] },
  { id: 'pumpa-dilna', kat: 'hustilky', nazev: 'Dílenská pumpa', k: 'S manometrem, na galuskový i autoventilek', popis: 'Stojí pevně a tlak přečtete ve stoje.',
    par: { 'Nejvyšší tlak': '11 bar', 'Ventilky': 'galuskový, auto' }, v: [v('1', '', 790, 10)] },
  { id: 'multiklic', kat: 'naradi', nazev: 'Multiklíč 14 funkcí', k: 'S nýtovačem řetězu', popis: 'Vejde se do kapsy a zvládne běžné seřízení na cestě.',
    par: { 'Imbusy': '2; 2,5; 3; 4; 5; 6 a 8 mm', 'Torx': 'T10 a T25', 'Další': 'křížový a plochý šroubovák, nýtovač, dva klíče na niple', 'Hmotnost': '165 g' }, v: [v('1', '', 490, 21)] }
];
const DOPRAVA = [
  { id: 'ZASILKOVNA', nazev: 'Zásilkovna, výdejní místo', cena: 79, dobirka: 118 },
  { id: 'PPL', nazev: 'PPL na adresu', cena: 109, dobirka: 148 },
  { id: 'osobne', nazev: 'Vyzvednu v prodejně', cena: 0, dobirka: 0 }
];
const PLATBA = [{ id: 'karta', nazev: 'Kartou online', cena: 0 }, { id: 'prevod', nazev: 'Převodem', cena: 0 }, { id: 'dobirka', nazev: 'Při převzetí', cena: 39 }];
if (typeof module !== 'undefined') module.exports = { KATEGORIE, PRODUKTY, DOPRAVA, ROZMERY, KOLECKA, ORECHY };
