// Ukázková data. Názvy, ceny, sklad i kódy jsou vymyšlené, skutečné zboží se převezme ze stávajícího e-shopu.
// Kategorie: h = větev ve stromu kategorií Heureky, bod = místo na nákresu kola.
const H = 'Heureka.cz | Sport a outdoor | Sporty | Cyklistika | ';
const KATEGORIE = [
  { id: 'gripy', nazev: 'Gripy a omotávky', bod: [560, 78], h: H + 'Komponenty na kolo | Ovládání na kolo | Cyklistické gripy a omotávky' },
  { id: 'svetla', nazev: 'Světla', bod: [672, 108], h: H + 'Příslušenství na kolo | Světla na kolo' },
  { id: 'sedla', nazev: 'Sedla', bod: [338, 62], h: H + 'Komponenty na kolo | Sedla na kolo' },
  { id: 'brasny', nazev: 'Brašny', bod: [165, 190], h: H + 'Příslušenství na kolo | Brašny na kolo' },
  { id: 'lahve', nazev: 'Láhve', bod: [492, 218], h: H + 'Příslušenství na kolo | Láhve na kolo' },
  { id: 'plaste', nazev: 'Pláště', bod: [850, 340], h: H + 'Komponenty na kolo | Pláště na kolo' },
  { id: 'duse', nazev: 'Duše', bod: [792, 232], h: H + 'Komponenty na kolo | Duše na kolo' },
  { id: 'brzdy', nazev: 'Brzdové destičky', bod: [700, 340], h: H + 'Komponenty na kolo | Ovládání na kolo | Brzdy na kolo | Brzdové destičky na kolo' },
  { id: 'pedaly', nazev: 'Pedály', bod: [462, 440], h: H + 'Komponenty na kolo | Komponenty pro pohon kol | Pedály na kolo' },
  { id: 'retezy', nazev: 'Řetězy', bod: [305, 392], h: H + 'Komponenty na kolo | Komponenty pro pohon kol | Řetězy na kolo' },
  { id: 'kazety', nazev: 'Kazety', bod: [200, 340], h: H + 'Komponenty na kolo | Převody na kolo | Kazety na kolo' },
  { id: 'helmy', nazev: 'Helmy', h: H + 'Oblečení a boty na kolo | Helmy na kolo' },
  { id: 'zamky', nazev: 'Zámky', h: H + 'Příslušenství na kolo | Zámky na kolo' },
  { id: 'hustilky', nazev: 'Hustilky', h: H + 'Nářadí na kolo a údržba | Hustilky' },
  { id: 'naradi', nazev: 'Nářadí', h: H + 'Nářadí na kolo a údržba | Nářadí na kolo' }
];
// v: varianty [popis, cena, kusů skladem, na co pasuje]; kola = průměr kola, prevody = počet koleček vzadu
const v = (nazev, cena, sklad, pro = {}) => ({ nazev, cena, sklad, ...pro });
const PRODUKTY = [
  { id: 'plast-korinek', kat: 'plaste', nazev: 'Plášť Kořínek', k: 'Na lesní cesty a kořeny', barva: 'cerna', vzor: 'hruby',
    popis: 'Vyšší vzorek drží v hlíně i na mokrých kořenech. Na delší přesuny po asfaltu je lepší plášť Úvoz.',
    par: { 'Patka': 'kevlarová', 'Bezdušové použití': 'ano' }, var: 'Rozměr',
    v: [v('27,5 × 2,25', 749, 6, { kola: ['27,5'] }), v('29 × 2,25', 790, 11, { kola: ['29'] }), v('29 × 2,40', 840, 0, { kola: ['29'] })] },
  { id: 'plast-uvoz', kat: 'plaste', nazev: 'Plášť Úvoz', k: 'Na šotolinu a cyklostezky', barva: 'hneda', vzor: 'jemny',
    popis: 'Hladký střed jede lehce po asfaltu, boky podrží v zatáčce na šotolině.',
    par: { 'Patka': 'kevlarová', 'Bezdušové použití': 'ano' }, var: 'Rozměr',
    v: [v('28 × 1,60', 690, 8, { kola: ['28'] }), v('28 × 1,75', 690, 3, { kola: ['28'] })] },
  { id: 'plast-dojizdka', kat: 'plaste', nazev: 'Plášť Dojížďka', k: 'Do města, s reflexním pruhem', barva: 'cerna', vzor: 'hladky',
    popis: 'Vrstva proti průpichu a reflexní pruh na boku. Je těžší, zato vydrží.',
    par: { 'Patka': 'drátová', 'Bezdušové použití': 'ne' }, var: 'Rozměr',
    v: [v('28 × 1,50', 429, 14, { kola: ['28'] }), v('27,5 × 1,75', 449, 5, { kola: ['27,5'] })] },
  { id: 'duse-galuskovy', kat: 'duse', nazev: 'Duše s galuskovým ventilkem', k: 'Úzký ventilek, délka 42 mm', popis: 'Náhradní duše do brašny. Rozměr vyberte podle čísla na boku pláště.',
    par: { 'Ventilek': 'galuskový, 42 mm', 'Materiál': 'butyl' }, var: 'Rozměr',
    v: [v('27,5″', 129, 22, { kola: ['27,5'] }), v('28″', 119, 31, { kola: ['28'] }), v('29″', 129, 40, { kola: ['29'] })] },
  { id: 'duse-auto', kat: 'duse', nazev: 'Duše s autoventilkem', k: 'Nahustíte i na benzince', popis: 'Široký ventilek, na který pasuje běžná autopumpička.',
    par: { 'Ventilek': 'auto, 40 mm', 'Materiál': 'butyl' }, var: 'Rozměr',
    v: [v('28″', 115, 18, { kola: ['28'] }), v('29″', 125, 0, { kola: ['29'] })] },
  { id: 'retez-tah', kat: 'retezy', nazev: 'Řetěz Tah', k: 'Se spojkou v balení', popis: 'Počet převodů musí odpovídat počtu koleček na kazetě. Přebytečné články se zkrátí nýtovačem.',
    par: { 'Počet článků': '118', 'Spojka': 'v balení' }, var: 'Převody',
    v: [v('9 převodů', 349, 9, { prevody: [9] }), v('10 převodů', 399, 7, { prevody: [10] }), v('11 převodů', 549, 12, { prevody: [11] }), v('12 převodů', 690, 4, { prevody: [12] })] },
  { id: 'kazeta-kopec', kat: 'kazety', nazev: 'Kazeta Kopec', k: 'Lehký převod do stoupání', popis: 'Velké největší kolečko pomůže v kopci. Ověřte, že ho zvládne vaše přehazovačka.',
    par: { 'Materiál': 'ocel, největší kolečko hliník' }, var: 'Rozsah',
    v: [v('10 převodů, 11–42', 1290, 3, { prevody: [10] }), v('11 převodů, 11–46', 1690, 5, { prevody: [11] }), v('12 převodů, 11–50', 2290, 2, { prevody: [12] })] },
  { id: 'kazeta-rovina', kat: 'kazety', nazev: 'Kazeta Rovina', k: 'Jemné odstupňování', popis: 'Malé skoky mezi převody pro plynulé šlapání na silnici a trekovém kole.',
    par: { 'Materiál': 'ocel' }, var: 'Rozsah',
    v: [v('9 převodů, 11–32', 690, 8, { prevody: [9] }), v('10 převodů, 11–34', 890, 6, { prevody: [10] })] },
  { id: 'desticky-ticho', kat: 'brzdy', nazev: 'Brzdové destičky Ticho', k: 'Organické, na kotoučové brzdy', popis: 'Měkčí směs brzdí tiše a šetří kotouč. V blátě se opotřebí rychleji než kovová.',
    par: { 'Směs': 'organická', 'Balení': '1 pár s pružinou' }, var: 'Tvar', v: [v('Tvar A', 219, 26), v('Tvar B', 239, 17)] },
  { id: 'desticky-sjezd', kat: 'brzdy', nazev: 'Brzdové destičky Sjezd', k: 'Kovové, do bláta a dlouhých klesání', popis: 'Kovová směs vydrží vyšší teplotu a mokro. Může být hlučnější.',
    par: { 'Směs': 'kovová', 'Balení': '1 pár s pružinou' }, var: 'Tvar', v: [v('Tvar A', 289, 9), v('Tvar B', 299, 0)] },
  { id: 'pedaly-plosina', kat: 'pedaly', nazev: 'Pedály Plošina', k: 'Široké, s vyměnitelnými piny', popis: 'Na běžné boty. Piny drží podrážku i za mokra.',
    par: { 'Materiál': 'hliník', 'Závit': '9/16″' }, v: [v('', 890, 7)] },
  { id: 'sedlo-vylet', kat: 'sedla', nazev: 'Sedlo Výlet', k: 'Na celodenní ježdění', popis: 'Středně měkké sedlo s odlehčením uprostřed. Šířku vybírejte podle rozteče sedacích kostí.',
    par: { 'Ližiny': 'ocelové, 7 mm' }, var: 'Šířka', v: [v('145 mm', 990, 5), v('160 mm', 990, 4)] },
  { id: 'gripy-objimka', kat: 'gripy', nazev: 'Gripy s objímkou', k: 'Neprotáčejí se', popis: 'Utahují se jedním šroubem, nasadíte je bez lepidla.',
    par: { 'Délka': '130 mm', 'Průměr řídítek': '22,2 mm' }, v: [v('', 329, 19)] },
  { id: 'svetlo-predni', kat: 'svetla', nazev: 'Přední světlo 600 lm', k: 'Nabíjení přes USB-C', popis: 'Na neosvětlenou cestu i do města. Držák jde sundat bez nářadí.',
    par: { 'Výkon': '600 lm', 'Výdrž': '2 h naplno, 9 h úsporně' }, v: [v('', 1090, 13)] },
  { id: 'svetlo-zadni', kat: 'svetla', nazev: 'Zadní světlo s brzdovým režimem', k: 'Při brzdění se rozsvítí víc', popis: 'Připnete ho na sedlovku nebo brašnu.', vzor: 'zadni',
    par: { 'Výkon': '50 lm', 'Výdrž': '12 h' }, v: [v('', 590, 0)] },
  { id: 'brasna-nosic', kat: 'brasny', nazev: 'Brašna na nosič 20 l', k: 'Vodotěsná, rolovací uzávěr', popis: 'Zavěsíte ji jednou rukou, ucho slouží k nošení.',
    par: { 'Objem': '20 l', 'Uchycení': 'háčky 8–16 mm' }, v: [v('', 1490, 6)] },
  { id: 'lahev-litr', kat: 'lahve', nazev: 'Láhev 0,75 l', k: 'Do běžného košíku', popis: 'Široké hrdlo se dobře myje.',
    par: { 'Objem': '0,75 l', 'Mytí': 'v myčce' }, v: [v('', 199, 35)] },
  { id: 'helma-stezka', kat: 'helmy', nazev: 'Helma Stezka', k: 'S kšiltem a otočným kolečkem', popis: 'Obvod hlavy změřte dva prsty nad obočím.',
    par: { 'Hmotnost': '310 g', 'Norma': 'EN 1078' }, var: 'Velikost', v: [v('S/M, 54–58 cm', 1590, 4), v('L/XL, 58–62 cm', 1590, 2)] },
  { id: 'zamek-podkova', kat: 'zamky', nazev: 'Zámek Podkova', k: 'Pevný oblouk, dva klíče', popis: 'Obepne rám i stojan. Držák na rám je v balení.',
    par: { 'Tloušťka oblouku': '13 mm', 'Hmotnost': '1,1 kg' }, v: [v('', 890, 8)] },
  { id: 'pumpa-dilna', kat: 'hustilky', nazev: 'Dílenská pumpa', k: 'S manometrem, na oba ventilky', popis: 'Stojí pevně a tlak přečtete ve stoje.',
    par: { 'Nejvyšší tlak': '11 bar', 'Ventilky': 'galuskový, auto' }, v: [v('', 790, 10)] },
  { id: 'multiklic', kat: 'naradi', nazev: 'Multiklíč 14 funkcí', k: 'S nýtovačem řetězu', popis: 'Imbusy 2–8 mm, torx T25 a nýtovač. Vejde se do kapsy.',
    par: { 'Hmotnost': '165 g' }, v: [v('', 490, 21)] }
];
const DOPRAVA = [
  { id: 'ZASILKOVNA', nazev: 'Zásilkovna, výdejní místo', cena: 79, dobirka: 118 },
  { id: 'PPL', nazev: 'PPL na adresu', cena: 109, dobirka: 148 },
  { id: 'osobne', nazev: 'Vyzvednu v prodejně', cena: 0 }
];
const PLATBA = [{ id: 'karta', nazev: 'Kartou online', cena: 0 }, { id: 'prevod', nazev: 'Převodem', cena: 0 }, { id: 'dobirka', nazev: 'Při převzetí', cena: 39 }];
if (typeof module !== 'undefined') module.exports = { KATEGORIE, PRODUKTY, DOPRAVA };
