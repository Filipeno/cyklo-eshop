'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const kc = n => n.toLocaleString('cs-CZ').replace(/\s/g, '\u00a0') + '\u00a0Kč';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bez = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/×/g, 'x').replace(/[″"]/g, '').replace(/,/g, '.');
const sklo = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
const uloz = (k, h) => { try { localStorage.setItem('cyklo-' + k, JSON.stringify(h)); } catch (e) {} };
const nacti = (k, h) => { try { return JSON.parse(localStorage.getItem('cyklo-' + k)) ?? h; } catch (e) { return h; } };
const produkt = id => PRODUKTY.find(p => p.id === id), kategorie = id => KATEGORIE.find(k => k.id === id);
/* košík drží kód varianty, ne pořadí, aby se po změně nabídky nespletl rozměr */
let kosik = [nacti('kosik2', [])].flat().filter(r => r?.n > 0 && produkt(r.id)?.v.some(x => x.kod === r.kod)), filtr = {}, vzhled = 'a';
const varianta = r => produkt(r.id).v.find(x => x.kod === r.kod);
/* uložené kolo; starší verze ukázky ukládala počet koleček jako „prevody“ */
let moje = (m => ({ kola: ROZMERY[m.kola] ? m.kola : '', kolecka: KOLECKA.includes(+(m.kolecka || m.prevody)) ? +(m.kolecka || m.prevody) : 0 }))(nacti('kolo', {}) || {});

/* 3 = sedí, 2 = sedí, ale je potřeba ověřit ještě něco, 1 = stejný ráfek, jiný typ kola, 0 = nesedí, null = nevíme nebo nezáleží */
function sediV(x) {
  if (x.kola) return !moje.kola ? null : x.kola.includes(moje.kola) ? 2 : x.kola.some(k => ROZMERY[k] === ROZMERY[moje.kola]) ? 1 : 0;
  if (x.kolecka) return !moje.kolecka ? null : !x.kolecka.includes(moje.kolecka) ? 0 : x.over ? 2 : 3;
  return null;
}
const nej = l => { const s = l.map(sediV).filter(x => x !== null); return s.length ? Math.max(...s) : null; };
const kolecek = n => n + (n === 1 ? ' kolečko' : n < 5 ? ' kolečka' : ' koleček');
const popisKola = () => [moje.kola && `kola ${moje.kola}″`, moje.kolecka && `${kolecek(moje.kolecka)} vzadu`].filter(Boolean).join(', ');
const stav = n => n ? `<span class="stav">Skladem${n > 5 ? '' : ' ' + n + ' ks'}</span>` : '<span class="stav ne">Na objednávku, asi 5 dní</span>';
function znakSedi(l) {
  const s = nej(l); if (s === null) return ''; const x = l.find(x => sediV(x) === s);
  if (x.kola) return `<p class="sedi ${['ne', 'over', 'over'][s]}">${[`Není na kola ${moje.kola}″`, `Stejný ráfek jako ${moje.kola}″, ale jiná šířka`, `Sedí průměr ${moje.kola}″, ověřte šířku`][s]}</p>`;
  return `<p class="sedi ${['ne', '', 'over', ''][s]}">${s === 0 ? `Není pro ${kolecek(moje.kolecka)} vzadu` : s === 3 ? `Pro ${kolecek(moje.kolecka)} vzadu` : `${kolecek(moje.kolecka)} sedí, ověřte ${x.orech === 'zavit' ? 'závit' : x.orech ? 'ořech' : 'značku pohonu'}`}</p>`;
}
const cenaOd = l => Math.min(...(l.some(x => x.sklad) ? l.filter(x => x.sklad) : l).map(x => x.cena));
/* varianty, o kterých má karta mluvit: nejdřív filtr nebo hledání, pak uložené kolo */
function vyber(p, vyhovi) { const l = vyhovi ? p.v.filter(x => vyhovi(p, x)) : p.v, m = l.filter(x => sediV(x) >= 2); return m.length ? m : l; }

function karta(p, vyhovi) {
  const l = vyber(p, vyhovi), na = l.filter(x => x.sklad), chybi = l.filter(x => !x.sklad), cen = new Set(l.map(x => x.cena));
  const jmena = a => a.map(x => x.nazev).join('; '), sklad = l.length === 1 ? stav(l[0].sklad) : !na.length ? stav(0) : `<span class="stav">Skladem${!chybi.length ? '' : na.length <= chybi.length ? ': ' + jmena(na) : ' kromě ' + jmena(chybi)}</span>`;
  const uzsi = l.length < p.v.length, odkaz = `#/zbozi/${p.id}${uzsi && l.length === 1 ? '/' + l[0].kod : ''}`;
  return `<li class="zbozi"><div class="obr">${kresba(p)}</div><div><h3><a href="${odkaz}">${p.nazev}</a></h3><p>${p.k}</p>${uzsi ? `<p class="rozm">${jmena(l)}</p>` : ''}${znakSedi(l)}</div>
  <div class="dole"><div><p class="cena">${cen.size > 1 ? 'od ' : ''}${kc(cenaOd(l))}</p>${sklad}</div>${p.v.length === 1 ? `<button type="button" data-pridej="${p.id}" aria-label="Přidat do košíku: ${p.nazev}">Do košíku</button>` : '<span class="vyber" aria-hidden="true">Vybrat</span>'}</div></li>`;
}

const KONTAKT = '<a href="tel:+420000000000">Zavolejte nám</a>, poradíme nebo díl objednáme.';
/* co pro uložené kolo v nabídce není; mlčet by bylo matoucí */
function chybiProKolo() {
  const ma = k => PRODUKTY.some(p => p.kat === k && nej(p.v) >= 2), o = [];
  if (moje.kola) { const c = ['plaste', 'duse'].filter(k => !ma(k)).map(k => ({ plaste: 'pláště', duse: 'duše' }[k])); if (c.length) o.push(`Na kola ${moje.kola}″ teď nemáme ${c.join(' ani ')}. ${KONTAKT}`); }
  if (moje.kolecka === 1) o.push('Kolo s jedním kolečkem vzadu kazetu nemá, vyměňuje se jen samotné kolečko.');
  else if (moje.kolecka) { const c = ['retezy', 'kazety'].filter(k => !ma(k)).map(k => ({ retezy: 'řetěz', kazety: moje.kolecka < 8 ? 'kazetu ani vícekolečko' : 'kazetu' }[k])); if (c.length) o.push(`Pro ${kolecek(moje.kolecka)} vzadu teď nemáme ${c.join(' ani ')}. ${KONTAKT}`); }
  return o.map(t => `<p class="chybi">${t}</p>`).join('');
}
const napoveda = () => `<details class="napoveda"><summary>Jak to na kole zjistím?</summary><div>
  <p><b>Průměr kol</b> najdete na boku pláště, třeba 29 × 2,25 nebo 57-622. Rozhoduje poslední číslo:</p>
  <table><tbody>${[[406, '20″'], [507, '24″'], [559, '26″'], [584, '27,5″ (také 650B)'], [622, '28″ nebo 29″ (také 700C)']].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
  <p>28″ mají treková, městská a silniční kola, 29″ horská. Ráfek je stejně velký, pláště jsou jinak široké. Máte jiné číslo, třeba 590 nebo 635? ${KONTAKT}</p>
  <p><b>Kolečka vzadu</b> spočítejte jen na zadním kole. Údaj „27 převodů“ znamená 3 kolečka vpředu × 9 vzadu, 24 převodů bývá 3 × 8 a 21 převodů 3 × 7. Kolo bez přehazovačky nebo s řazením v náboji má vzadu 1 kolečko.</p></div></details>`;
const mojePas = () => `<section class="pas"><div class="sirka"><h2>${popisKola() ? 'Vaše kolo: ' + popisKola() : 'Sedí to na moje kolo?'}</h2><div>${popisKola() ? `<p>U plášťů a duší porovnáváme průměr kol, u řetězů a kazet počet koleček vzadu.</p>${chybiProKolo()}` : '<p>Zadejte průměr kol a počet koleček vzadu. U plášťů, duší, řetězů a kazet pak uvidíte, co jim odpovídá.</p>'}</div><button type="button" class="hlavni" data-kolo>${popisKola() ? 'Změnit kolo' : 'Zadat moje kolo'}</button></div></section>`;
/* doporučení: nic, o čem víme, že na uložené kolo nepatří */
const doporuc = (ids, n = 4) => ids.map(produkt).filter(p => { const s = nej(p.v); return s === null || s >= 2; }).slice(0, n).map(p => karta(p)).join('');
const jaro = () => `<section class="sekce sirka"><h2>Než na jaře vyjedete</h2><ul class="mriz">${doporuc(['retez-tah', 'desticky-ticho', 'duse-galuskovy', 'pumpa-dilna', 'svetlo-predni', 'multiklic'])}</ul></section>`;
const rejstrik = () => `<ul class="rejstrik">${KATEGORIE.map(k => { const l = PRODUKTY.filter(p => p.kat === k.id); return `<li><a href="#/kategorie/${k.id}">${kresba(l[0])}<span>${k.nazev}</span></a></li>`; }).join('')}</ul>`;
/* B: rozměrová tabulka. Sloupce vznikají z nabídky a každé pole vede na výpis jen s tím rozměrem. */
function tabulka(kat, pole, vse, jedn, popis) {
  const l = (k, h) => PRODUKTY.filter(p => p.kat === k).flatMap(p => p.v).filter(x => x[pole]?.includes(h)), hodnoty = vse.filter(h => kat.some(k => l(k, h).length));
  return `<table class="rozmery" role="table" style="--n:${hodnoty.length}"><caption>${popis}</caption><thead role="rowgroup"><tr role="row"><td role="cell"></td>${hodnoty.map(h => `<th role="columnheader" scope="col">${h}${jedn}</th>`).join('')}</tr></thead><tbody role="rowgroup">${kat.map(k => `<tr role="row"><th role="rowheader" scope="row">${kategorie(k).nazev}</th>${hodnoty.map(h => { const c = PRODUKTY.filter(p => p.kat === k).map(p => p.v.filter(x => x[pole]?.includes(h))).filter(a => a.length).map(cenaOd), od = c.length && kc(Math.min(...c)); return `<td role="cell">${c.length ? `<a href="#/kategorie/${k}/${h}" aria-label="${kategorie(k).nazev} ${h}${jedn}, od ${od}">od ${od}</a>` : '<span aria-label="nemáme">–</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}
const uvodB = () => `<section class="sirka uvodB"><h1>Díly podle rozměru</h1><p>Vyberte rozměr a uvidíte jen zboží, které ho má.</p><div class="dveTab">${tabulka(['plaste', 'duse'], 'kola', VELIKOSTI, '″', 'Průměr kol')}${tabulka(['retezy', 'kazety'], 'kolecka', KOLECKA, '', 'Počet koleček vzadu')}</div>
  <p class="podTab">Jiné rozměry teď v nabídce nemáme. ${KONTAKT}</p>${napoveda()}<h2>Všechny kategorie</h2>${rejstrik()}</section>`;
/* C: nejdřív kolo, pod ním rovnou odpovídající díly */
const VELIKOSTI = Object.keys(ROZMERY).sort((a, b) => parseFloat(a.replace(',', '.')) - parseFloat(b.replace(',', '.')));
function uvodC() {
  const vol = (j, l, jedn) => [...l, ''].map(h => `<label><input type="radio" name="c-${j}" value="${h}"${String(moje[j] || '') === String(h) ? ' checked' : ''}><span>${h === '' ? 'Nevím' : h + jedn}</span></label>`).join('');
  const l = PRODUKTY.filter(p => nej(p.v) >= 2);
  return `<section class="uvodC"><div class="sirka"><h1>Jaké máte kolo?</h1><div class="otazky"><fieldset class="varianty"><legend>Průměr kol</legend><div>${vol('kola', VELIKOSTI, '″')}</div></fieldset><fieldset class="varianty"><legend>Počet koleček vzadu</legend><div>${vol('kolecka', KOLECKA, '')}</div></fieldset></div><p>Stačí vyplnit jen jedno. 28″ mají treková, městská a silniční kola, 29″ horská. Kolečka počítejte jen na zadním kole.</p>${napoveda()}</div></section>
  ${popisKola() ? `<section class="sekce sirka"><h2>K vašemu kolu: ${popisKola()}</h2>${chybiProKolo()}${l.length ? `<ul class="mriz">${l.map(p => karta(p)).join('')}</ul>` : ''}</section>` : ''}${l.length ? '' : jaro()}
  <section class="sekce sirka"><h2>Kategorie</h2>${rejstrik()}</section>`;
}
function uvod() {
  if (vzhled === 'b') return uvodB(); if (vzhled === 'c') return uvodC();
  const na = KATEGORIE.filter(k => k.bod), mimo = KATEGORIE.filter(k => !k.bod);
  return `<section class="uvod"><div class="sirka"><h1>Který díl na kole řešíte?</h1><p>Klepněte na něj v nákresu nebo ho vyberte v seznamu.</p>
  <div class="nakres"><div class="platno">${kolo()}${na.map((k, i) => `<a class="bod" data-k="${k.id}" href="#/kategorie/${k.id}" aria-label="${k.nazev}" style="left:${((k.bod[0] - 20) / 8.6).toFixed(2)}%;top:${((k.bod[1] - 20) / 4.8).toFixed(2)}%">${i + 1}</a>`).join('')}</div>
  <ul class="klic">${na.map((k, i) => `<li><a data-k="${k.id}" href="#/kategorie/${k.id}"><b>${i + 1}</b>${k.nazev}</a></li>`).join('')}</ul></div>
  <p class="mimo">Mimo kolo:${mimo.map(k => `<a href="#/kategorie/${k.id}">${k.nazev}</a>`).join('')}</p></div></section>
  ${mojePas()}${jaro()}`;
}

/* Hledá se po variantách, aby „řetěz 11“ ukázal cenu a sklad řetězu pro 11 koleček. Čísla musí sedět celá, slova stačí začít psát a na koncovce nezáleží.
   Krátká čísla z parametrů se nehledají, jinak by „řetěz 6“ našel i řetěz široký 6 mm. */
const slova = q => bez(q).replace(/(\d)\s*x\s*(?=\d)/g, '$1 ').replace(/(\d+)-(\d+)/g, '$1 $2').split(/[\s/–;]+/).filter(Boolean);
const TEXTY = new Map(PRODUKTY.flatMap(p => p.v.map(x => {
  const k = kategorie(p.kat), jine = { '27,5': '650b', '28': '700c' };
  return [x, slova([p.nazev, p.k, k.nazev, k.nadpis || '', p.slova || '', p.kat === 'plaste' ? 'pneumatika guma' : '', x.nazev, x.etrto || '', x.orech ? ORECHY[x.orech] : '', x.pohon || '', ...(x.kola || []).map(h => `${h} ${jine[h] || ''} ${+h < 26 ? 'dětská' : ''}`), ...(x.kolecka || []).map(n => `${n} ${n}s ${n}k koleček kolečko kolečka rychlosti převodů speed`)].join(' ').replace(/[(),]\s/g, ' ').replace(/[()]/g, ' ')).concat(slova(Object.values({ ...p.par, ...x.par }).join(' ').replace(/[(),]\s/g, ' ')).filter(t => !/^\d{1,2}$/.test(t)))];
})));
/* Dotaz zákazníka: bez vaty („řetěz pro 9 koleček vzadu“, „plášť 26 palců“). U duší se šířka pláště hledá v rozsahu duše, takže „duše 29 × 2,25“ najde 29 × 1,50–2,40. */
const VATA = new Set('na pro do s se k ke v ve z ze a i nebo mi moje vzadu zadnim kolo kola kole palec palce palcu palcovy palcova palcove'.split(' ')), CISLA = { jedno: 1, pet: 5, sest: 6, sedm: 7, osm: 8, devet: 9, deset: 10, jedenact: 11, dvanact: 12, peti: 5, sesti: 6, sedmi: 7, osmi: 8, deviti: 9, desiti: 10, deseti: 10, jedenacti: 11, dvanacti: 12 };
function rozeber(q) {
  let s = slova(bez(q).replace(/(\d)\s*-?\s*(?:ti|mi)(?![a-z])/g, '$1').replace(/(\d)er(?![a-z])/g, '$1').replace(/([a-z]+ti|sedmi|osmi)(?=kolec)/g, '$1 ')).map(t => String(CISLA[t] || t)), sirky = null; const b = s.filter(t => !VATA.has(t)); if (b.length) s = b;
  if (s.some(t => /^dus(e|i|im|em|emi|ich)?$/.test(t))) {
    sirky = []; const l = s.filter(t => !/^dus(e|i|im|em|emi|ich)?$/.test(t));
    s = l.filter((t, i) => { const mm = /^\d\.\d+$/.test(t) ? t * 25.4 : /^\d\dc$/.test(t) || /^\d\d$/.test(t) && (l[i - 1] === '700' || Object.values(ROZMERY).includes(+l[i + 1])) ? parseInt(t) : 0; if (mm) sirky.push(mm); return !mm; });
  }
  return { s, sirky };
}
const vRozsahu = (x, mm) => { const m = x.etrto?.match(/^(\d+)\/(\d+)-/); return m && mm.every(w => w > m[1] - 2 && w < +m[2] + 1); };
const sediText = (x, { s, sirky }) => (!sirky || vRozsahu(x, sirky)) && s.every(q => TEXTY.get(x).some(t => /^[\d.]+$/.test(q) ? t === q || t.replace('c', '') === q : t.includes(q.length > 4 ? q.replace(/[aeiouy]$/, '') : q)));
const hledej = q => { const s = rozeber(q); return PRODUKTY.filter(p => p.v.some(x => sediText(x, s))); };
/* „řetěz 21 převodů“: zákazník počítá všechny převody, zboží se ale řadí podle koleček vzadu */
const PREVODY = { 14: [7], 15: [5], 16: [8], 18: [6, 9], 20: [10], 21: [7], 22: [11], 24: [8, 12], 27: [9], 30: [10], 33: [11] };
function radaPrevody(q) {
  const m = bez(q).match(/(\d+)\s*(?:-?ti\s*)?(?:prevod|rychlost)/), n = m && PREVODY[m[1]]; if (!n) return '';
  return `<p>Kolo s ${m[1]} převody má vzadu nejčastěji ${n.map(kolecek).join(' nebo ')}. Zkuste ${n.map(k => `<a href="#/hledat/${encodeURIComponent('řetěz ' + k)}">řetěz ${k}</a> nebo <a href="#/hledat/${encodeURIComponent('kazeta ' + k)}">kazeta ${k}</a>`).join(', ')}.</p>`;
}
function vypis(zaklad, nadpis, id) {
  if (filtr.pro !== id) filtr = { pro: id, razeni: 'dop' };
  const ze = j => [...new Set(zaklad.flatMap(p => p.v.flatMap(x => x[j] || [])))], kola = VELIKOSTI.filter(h => ze('kola').includes(h)), kol = ze('kolecka').sort((a, b) => a - b), ore = Object.keys(ORECHY).filter(o => ze('orech').includes(o));
  const ch = (j, h, t) => `<label class="volba"><input type="checkbox" data-f="${j}" value="${h}"${(filtr[j] || []).includes(String(h)) ? ' checked' : ''}>${t}</label>`;
  /* filtr podle kola jen tehdy, když o kole víme to, na čem u tohoto zboží záleží */
  const vim = [kola.length && moje.kola && `kola ${moje.kola}″`, kol.length && moje.kolecka && `${kolecek(moje.kolecka)} vzadu`].filter(Boolean), nevim = [kola.length && !moje.kola && 'průměr kol', kol.length && !moje.kolecka && 'počet koleček'].filter(Boolean);
  if (!vim.length) delete filtr.moje;
  return `<div class="sirka"><p class="drob"><a href="#/">Úvod</a> / ${esc(nadpis)}</p><div class="vypis"><aside class="filtry" aria-label="Filtry"><h2>Filtry</h2>
  <fieldset><legend>Dostupnost</legend>${ch('sklad', 1, 'Jen skladem')}</fieldset>
  ${kola.length || kol.length ? `<fieldset><legend>Moje kolo</legend>${vim.length ? ch('moje', 1, 'Jen podle mého kola') + `<p class="mala">${vim.join(', ')}</p>` : ''}${nevim.length ? `<button type="button" data-kolo>${popisKola() ? 'Doplnit ' + nevim.join(' a ') : 'Zadat moje kolo'}</button>` : ''}</fieldset>` : ''}
  ${kola.length ? `<fieldset><legend>Průměr kol</legend>${kola.map(x => ch('kola', x, x + '″')).join('')}</fieldset>` : ''}
  ${kol.length ? `<fieldset><legend>Počet koleček vzadu</legend>${kol.map(x => ch('kolecka', x, x)).join('')}</fieldset>` : ''}
  ${ore.length ? `<fieldset><legend>Uchycení na náboj</legend>${ore.map(x => ch('orech', x, ORECHY[x])).join('')}</fieldset>` : ''}
  <fieldset><legend>Cena</legend>${ch('cena', '0-500', 'do 500 Kč')}${ch('cena', '500-1000', '501–1 000 Kč')}${ch('cena', '1000-99999', 'nad 1 000 Kč')}</fieldset>
  <button type="button" class="hlavni zavriF">Zobrazit zboží</button></aside>
  <div><h1>${esc(nadpis)}</h1><div class="lista"><p role="status" id="kolik"></p><button type="button" class="otevriF">Filtry</button><label><span>Řadit</span><select id="razeni" aria-label="Řazení"><option value="dop">Doporučené</option><option value="lev">Od nejlevnějšího</option><option value="dra">Od nejdražšího</option></select></label></div><div id="vysledky"></div></div></div></div>`;
}
let zakladVypisu = [], dotaz = null, posledni = null;
function prekresli() {
  const f = filtr, m = (j, x) => !(f[j] || []).length || f[j].some(x);
  // Všechny filtry musí splnit jedna a táž varianta, jinak by „29″ + skladem“ ukázalo i vyprodaný rozměr.
  const dotazS = dotaz && rozeber(dotaz), vyhovi = (p, x) => (!dotaz || sediText(x, dotazS)) && m('sklad', () => x.sklad > 0) && m('moje', () => { const s = sediV(x); return s === null || s >= 2; }) && m('kola', h => x.kola?.includes(h)) && m('kolecka', h => x.kolecka?.includes(+h)) && m('orech', h => x.orech === h) && m('cena', h => { const [a, b] = h.split('-'); return x.cena > +a && x.cena <= +b; });
  let l = zakladVypisu.filter(p => p.v.some(x => vyhovi(p, x)));
  const c = p => cenaOd(vyber(p, vyhovi));
  if (f.razeni !== 'dop') l = [...l].sort((a, b) => (c(a) - c(b)) * (f.razeni === 'lev' ? 1 : -1));
  $('#kolik').textContent = `${l.length} ${sklo(l.length, 'položka', 'položky', 'položek')} v\u00a0ukázce`;
  $('.zavriF').textContent = l.length ? `Zobrazit ${l.length} ${sklo(l.length, 'položku', 'položky', 'položek')}` : 'Nic neodpovídá, upravte filtry';
  const filtruje = Object.keys(f).some(j => Array.isArray(f[j]) && f[j].length), rada = dotaz ? radaPrevody(dotaz) : '';
  $('#vysledky').innerHTML = l.length ? `<h2 class="skryte">Zboží</h2><ul class="mriz">${l.map(p => karta(p, vyhovi)).join('')}</ul>` : `<div class="prazdno"><h2>${(f.moje || []).length ? 'Pro vaše kolo tu nic nemáme' : filtruje ? 'Tomuhle výběru nic neodpovídá' : 'Nic jsme nenašli'}</h2>${rada || `<p>${filtruje ? 'Zkuste ubrat některý filtr.' : 'Zkuste kratší slovo nebo jen rozměr, třeba 29 × 2,25.'} ${KONTAKT}</p>`}${filtruje ? '<button type="button" id="zrus">Zrušit filtry</button>' : ''}</div>`;
  $('#razeni').value = f.razeni; pevne($('#vysledky'));
}

const PRED = {
  plaste: 'Než objednáte: plášť musí mít stejný průměr jako ten starý a jeho šířka se musí vejít do rámu, vidlice a pod blatníky.',
  duse: 'Než objednáte: šířka vašeho pláště má být v rozsahu duše a ventilek má projít otvorem v ráfku.',
  kazety: 'Než objednáte: kromě počtu koleček musí sedět uchycení na náboj a přehazovačka musí zvládnout největší kolečko.',
  brzdy: 'Než objednáte: porovnejte tvar se starými destičkami nebo typ třmenu na brzdě.'
};
const RADI = ['multiklic', 'pumpa-dilna', 'lahev-litr', 'zamek-podkova', 'svetlo-predni', 'helma-stezka'];
const HODI = { svetla: ['svetlo-predni', 'svetlo-zadni', 'helma-stezka', 'multiklic', 'zamek-podkova'], helmy: ['svetlo-predni', 'svetlo-zadni', 'lahev-litr', 'zamek-podkova'], brasny: ['lahev-litr', 'svetlo-zadni', 'zamek-podkova', 'multiklic'], duse: ['pumpa-dilna', 'multiklic', 'lahev-litr', 'zamek-podkova'] };
function detail(p, kod) {
  // Rozměr předvybereme jen tehdy, když je jasný: z odkazu, nebo když na uložené kolo sedí jediný. Jinak by si zákazník snadno objednal špatný.
  const k = kategorie(p.kat), s = p.v.filter(x => sediV(x) >= 2), i = p.v.length === 1 ? 0 : p.v.findIndex(x => kod ? x.kod === kod : s.length === 1 && x === s[0]);
  return `<div class="sirka"><p class="drob"><a href="#/">Úvod</a> / <a href="#/kategorie/${k.id}">${k.nazev}</a></p><article class="detail" data-id="${p.id}"><div class="obr">${kresba(p)}</div><div><h1>${p.nazev}</h1><p class="kratce">${p.k}</p>
  ${p.v.length > 1 ? `<fieldset class="varianty" aria-describedby="vybErr"><legend>${p.var}</legend><div>${p.v.map((x, j) => `<label><input type="radio" name="var" value="${j}"${j === i ? ' checked' : ''}><span>${x.nazev}</span></label>`).join('')}</div><p class="err" id="vybErr"></p></fieldset>` : ''}
  <div id="info" aria-live="polite"></div><div class="koupe"><span class="cena" id="cena"></span><button type="button" class="hlavni" id="koupit">Do košíku</button></div>
  <p>${p.popis}</p>${PRED[p.kat] && p.id !== 'spalky-v' ? `<p class="pred">${PRED[p.kat]}</p>` : ''}<table class="par"><caption class="skryte">Parametry</caption><tbody id="par"></tbody></table></div></article>
  <section class="sekce" style="padding-top:0"><h2>Mohlo by se hodit</h2><ul class="mriz">${doporuc((HODI[p.kat] || RADI).filter(x => x !== p.id))}</ul></section></div>`;
}
const vybrana = p => { const i = $('input[name=var]:checked')?.value; return p.v.length === 1 ? p.v[0] : i === undefined ? null : p.v[+i]; };
/* duše se stejným označením průměru, do jejíhož rozsahu šířek plášť patří; řetěz pro stejný počet koleček a stejný pohon */
const dusePro = x => { const [s, r] = x.etrto.split('-').map(Number); return PRODUKTY.filter(p => p.kat === 'duse').flatMap(p => p.v.filter(d => { const [a, b, c] = d.etrto.split(/[/-]/).map(Number); return c === r && s >= a && s <= b && d.kola[0] === x.kola[0]; }).map(d => [p, d])); };
const retezPro = x => PRODUKTY.filter(p => p.kat === 'retezy').flatMap(p => p.v.filter(d => x.kolecka.every(n => d.kolecka.includes(n)) && (!x.pohon || d.pohon === x.pohon)).map(d => [p, d]));
function patriK(p, x) {
  const l = p.kat === 'plaste' ? dusePro(x) : p.kat === 'kazety' ? retezPro(x) : []; if (!l.length) return '';
  return `<p>${p.kat === 'plaste' ? 'Duše k tomuto rozměru' : p.id === 'vicekolecko' ? 'Řetěz k tomuto vícekolečku' : 'Řetěz k této kazetě'}: ${l.map(([q, d]) => `<a href="#/zbozi/${q.id}/${d.kod}">${p.kat === 'plaste' ? `${q.id === 'duse-auto' ? 'autoventilek' : 'galuskový ventilek'}, ${d.nazev}` : `${q.nazev}, ${d.nazev}`}</a>`).join(' nebo ')}</p>`;
}
function obnovDetail() {
  const e = $('.detail'); if (!e) return; const p = produkt(e.dataset.id), x = vybrana(p);
  $('#cena').textContent = x ? kc(x.cena) : (new Set(p.v.map(y => y.cena)).size > 1 ? 'od ' : '') + kc(cenaOd(p.v));
  $('#info').innerHTML = x ? `${stav(x.sklad)}${znakSedi([x])}<p>${x.sklad ? 'Odešleme následující pracovní den.' : 'Můžete objednat, ozveme se s přesným termínem.'}</p>${patriK(p, x)}` : `${znakSedi(p.v)}<p>Vyberte variantu, uvidíte cenu a dostupnost.</p>`;
  if (x && $('#vybErr')) $('#vybErr').textContent = '';
  const u = { ...p.par, ...(x?.etrto && { [p.kat === 'duse' ? 'Na pláště (ETRTO)' : 'ETRTO']: x.etrto }), ...(x?.orech && { 'Uchycení': ORECHY[x.orech].toLowerCase().replace('hg', 'HG').replace('micro spline', 'Micro Spline').replace('xd', 'XD') }), ...(x?.pohon && { 'Pohon': x.pohon }), ...x?.par };
  $('#par').innerHTML = Object.entries(u).map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
  pevne($('.detail'));
}
function koupit() {
  const p = produkt($('.detail').dataset.id), x = vybrana(p); if (x) return pridej(p.id, x.kod);
  $('#vybErr').textContent = 'Nejdřív vyberte variantu.'; $('.varianty').scrollIntoView({ block: 'center' }); $('input[name=var]').focus({ preventScroll: true });
}

function pridej(id, kod) {
  const r = kosik.find(x => x.id === id && x.kod === kod); r ? r.n++ : kosik.push({ id, kod, n: 1 }); ulozKosik();
  hlas(`${produkt(id).nazev} je v košíku.<a href="#/kosik">Zobrazit košík</a>`);
}
function ulozKosik() { uloz('kosik2', kosik); $('#pocet').textContent = kosik.reduce((s, r) => s + r.n, 0); }
const zaZbozi = () => kosik.reduce((s, r) => s + varianta(r).cena * r.n, 0);
let casovac; function hlas(t) { $('#hlaska').innerHTML = t; clearTimeout(casovac); casovac = setTimeout(() => $('#hlaska').innerHTML = '', 5000); }

const prazdnyKosik = `<div class="sirka text"><h1>Košík je prázdný</h1><p>Vyberte si díl na úvodní stránce nebo ho najděte v hledání.</p><p><a class="hlavni" href="#/">Vybrat díl</a></p></div>`;
/* víc kusů, než je skladem: říct to dřív než po objednávce */
const stavKusu = (sklad, n) => sklad && n > sklad ? `<span class="stav ne">Skladem ${sklad} ks, zbytek asi za 5 dní</span>` : stav(sklad);
function kosikV() {
  if (!kosik.length) return prazdnyKosik;
  return `<div class="sirka kosik"><div><h1>Košík</h1>${kosik.map((r, j) => { const p = produkt(r.id), x = varianta(r); return `<div class="radek"><div class="obr">${kresba(p)}</div><div><a href="#/zbozi/${p.id}${p.v.length > 1 ? '/' + x.kod : ''}">${p.nazev}</a>${x.nazev ? `<p>${x.nazev}</p>` : ''}<p>${stavKusu(x.sklad, r.n)}</p>${sediV(x) < 2 ? znakSedi([x]) : ''}<button type="button" class="odeber" data-odeber="${j}" aria-label="Odebrat ${p.nazev}">Odebrat</button></div><div class="kusy"><button type="button" data-kus="${j},-1" aria-label="Ubrat kus: ${p.nazev}">−</button><output>${r.n}</output><button type="button" data-kus="${j},1" aria-label="Přidat kus: ${p.nazev}">+</button></div><b>${kc(x.cena * r.n)}</b></div>`; }).join('')}</div>
  <aside class="souhrn"><h2>Souhrn</h2><dl><dt>Zboží</dt><dd>${kc(zaZbozi())}</dd><dt>Doprava</dt><dd>podle výběru</dd></dl><a class="hlavni" href="#/pokladna">Pokračovat k objednávce</a></aside></div>`;
}
const POLE = [['jmeno', 'Jméno a příjmení', 'name', 'text', x => x.trim().split(/\s+/).length > 1, 'Napište jméno i příjmení.'], ['email', 'E-mail', 'email', 'email', x => /^\S+@\S+\.\S{2,}$/.test(x.trim()), 'E-mail má mít tvar jmeno@domena.cz.'], ['telefon', 'Telefon', 'tel', 'tel', x => /^((\+|00)42[01])?\d{9}$/.test(x.replace(/\s/g, '')), 'Telefon má mít 9 číslic.'], ['ulice', 'Ulice a číslo', 'street-address', 'text', x => /\d/.test(x), 'Doplňte ulici i číslo domu.'], ['mesto', 'Město', 'address-level2', 'text', x => x.trim().length > 1, 'Doplňte město.'], ['psc', 'PSČ', 'postal-code', 'text', x => /^\d{3}\s?\d{2}$/.test(x.trim()), 'PSČ má mít 5 číslic.']];
function pokladna() {
  if (!kosik.length) return prazdnyKosik;
  const mo = (j, l, n) => `<fieldset class="moznosti"><legend>${n}</legend>${l.map((x, i) => `<label><input type="radio" name="${j}" value="${x.id}"${i ? '' : ' checked'}><span>${x.nazev}</span><b>${x.cena ? kc(x.cena) : 'zdarma'}</b></label>${x.id === 'ZASILKOVNA' ? '<p class="mala">Výdejní místo se ve skutečném e-shopu vybírá na mapě.</p>' : ''}`).join('')}</fieldset>`;
  return `<form class="sirka kosik" id="objednavka" novalidate><div><h1>Objednávka</h1>${mo('doprava', DOPRAVA, 'Doprava')}${mo('platba', PLATBA, 'Platba')}<h2>Kontakt</h2><div class="pole">${POLE.map(([id, n, ac, t], i) => `<div class="${i === 0 || id === 'ulice' ? 'cele' : ''}"${i > 2 ? ' data-adresa' : ''}><label for="${id}">${n}</label><input id="${id}" name="${id}" type="${t}" autocomplete="${ac}"${id === 'psc' ? ' inputmode="numeric"' : ''} aria-describedby="${id}-e"><p class="err" id="${id}-e"></p></div>`).join('')}</div></div>
  <aside class="souhrn"><h2>Souhrn</h2><dl id="soucet"></dl><button class="hlavni">Objednat s povinností platby</button><p class="mala" style="margin-top:12px">Ukázka: nic se neodešle a nic nezaplatíte.</p></aside></form>`;
}
function soucet() {
  const f = $('#objednavka'); if (!f) return; const d = DOPRAVA.find(x => x.id === f.doprava.value), p = PLATBA.find(x => x.id === f.platba.value), platba = p.id === 'dobirka' ? d.dobirka - d.cena : p.cena;
  $('[name=platba][value=dobirka]').closest('label').querySelector('b').innerHTML = d.dobirka - d.cena ? kc(d.dobirka - d.cena) : 'zdarma';
  $$('[data-adresa]').forEach(e => e.hidden = d.id !== 'PPL');
  $('#soucet').innerHTML = `${kosik.map(r => `<dt>${produkt(r.id).nazev}${varianta(r).nazev ? ' ' + varianta(r).nazev : ''}, ${r.n} ks</dt><dd>${kc(varianta(r).cena * r.n)}</dd>`).join('')}<dt>Doprava</dt><dd>${kc(d.cena)}</dd><dt>Platba</dt><dd>${kc(platba)}</dd><dt class="celkem">Celkem</dt><dd class="celkem">${kc(zaZbozi() + d.cena + platba)}</dd>`; pevne($('#soucet'));
}
function odesli(f) {
  let prvni; POLE.forEach(([id, , , , ok, t]) => { const e = f[id], zle = !e.closest('[hidden]') && !ok(e.value); e.setAttribute('aria-invalid', zle); $('#' + id + '-e').textContent = zle ? t : ''; if (zle) prvni ??= e; });
  if (prvni) return prvni.focus();
  kosik = []; ulozKosik(); nakresli(`<div class="sirka text"><h1>Takhle by objednávka prošla</h1><p>V ukázce se nic neodeslalo a nic se neplatí. Vaše údaje zůstaly jen v tomto okně a nikam se neuložily.</p><p>Ve skutečném e-shopu přijde zákazníkovi e-mail s potvrzením a vám nová objednávka do WooCommerce.</p><p><a class="hlavni" href="#/">Zpět na úvod</a></p></div>`, 'Objednávka');
}

function oUkazce() {
  const p = produkt('plast-korinek'), x = p.v.find(x => x.kod === '29x225');
  return `<div class="sirka text"><h1>Co si v ukázce vyzkoušet</h1><p>Je to návrh vzhledu a nákupu, ne hotový WordPress. Skutečný e-shop by zůstal na vašem WooCommerce. </p>
  <table><tbody>
  <tr><td>Přehlednost</td><td>Na <a href="#/">úvodní stránce</a> každá varianta hledá díl jinak. Můžete také <a href="#/hledat/29">hledat „29“</a>.</td></tr>
  <tr><td>Díly podle kola</td><td><button type="button" data-kolo>Zadejte kolo</button> a otevřete třeba <a href="#/kategorie/kazety">kazety</a>. E-shop porovná průměr kol a počet koleček vzadu. Co jen z toho nepozná, třeba šířku pláště nebo typ ořechu, připomene zákazníkovi k ověření.</td></tr>
  <tr><td>Mobil</td><td>Otevřete ukázku v telefonu. Cena a tlačítko „Do košíku“ zůstávají u zboží pořád po ruce.</td></tr>
  <tr><td>Nákup</td><td>Vložte něco do košíku a projděte objednávku. Nic se neodešle.</td></tr>
  <tr><td>Vzhled</td><td>Nahoře přepnete tři varianty. Liší se úvodní stránkou, výpisem, písmem i barvou. Barvy se doladí podle vašeho loga.</td></tr></tbody></table>
  <h2>Co je potřeba mít u produktů</h2><p>Porovnání s kolem funguje jen u zboží, které má vyplněné údaje: pláště a duše průměr a šířku, řetězy a kazety počet koleček, kazety také uchycení na náboj. Kde údaj chybí, e-shop nic netvrdí.</p>
  <h2>Propojení s Heurekou</h2><p>Heureka si zboží pravidelně stahuje ze souboru, který e-shop vytváří sám. Cenu nebo sklad tak měníte jen ve WooCommerce. Z ukázkového zboží vznikl tento <a href="heureka.xml">soubor pro Heureku</a>. Jedna položka v něm vypadá takto:</p>
  <pre tabindex="0" aria-label="Ukázka položky pro Heureku">${esc(`<SHOPITEM>\n  <ITEM_ID>${p.id}-${x.kod}</ITEM_ID>\n  <PRODUCTNAME>${p.nazev} ${x.nazev}</PRODUCTNAME>\n  <PRICE_VAT>${x.cena}</PRICE_VAT>\n  <CATEGORYTEXT>${kategorie(p.kat).h}</CATEGORYTEXT>\n  <DELIVERY_DATE>1</DELIVERY_DATE>\n  …\n</SHOPITEM>`)}</pre>
  <p>Adresy v souboru jsou ukázkové, takže ho Heureka v této podobě nepřijme. Kategorie odpovídají skutečnému stromu Heureky.</p>
  <h2>Co se stane s produkty a zákazníky</h2><p>Nový vzhled vznikne na neveřejné kopii e-shopu, starý mezitím prodává dál. Před spuštěním se udělá úplná záloha.</p><p>Na ostrém e-shopu se pak vymění vzhled, data se nestěhují ani nepřepisují. Produkty, zákaznické účty i objednávky přijaté během prací proto zůstanou na místě a adresy produktů se nezmění.</p>
  <h2>Obrázky</h2><p>Díly i kolo jsou nakreslené pro tuto ukázku. V e-shopu by byly vaše stávající fotky produktů.</p></div>`;
}

/* pevné mezery za jednopísmennými předložkami */
function pevne(e) { const t = document.createTreeWalker(e, 4); let n; while (n = t.nextNode()) if (n.parentElement.closest('pre') === null) n.nodeValue = n.nodeValue.replace(/(^|[\s(„])([kKsSvVzZoOuUaAiI]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (Kč|ks|h|mm|cm|lm|l|g|kg|bar|dní|dny|převodů|převody|funkcí|koleček|kolečko|kolečka|zubů)(?![\wá-ž])/g, '$1\u00a0$2').replace(/ ([×–]) ?/g, (m, z) => z === '×' ? '\u00a0×\u00a0' : m); }
function nakresli(h, titul) { $('#obsah').innerHTML = h; document.title = titul + ' – ukázka e-shopu'; pevne($('#obsah')); scrollTo(0, 0); }
const cti = t => { try { return decodeURIComponent(t); } catch (e) { return t; } };
let poprve = true;
function smer() {
  const [, co, id = '', par] = location.hash.split('/'); let h, t;
  if (location.hash && !location.hash.startsWith('#/')) return;
  const p = co === 'zbozi' && produkt(id), k = co === 'kategorie' && kategorie(id);
  if (!co) [h, t] = [uvod(), 'Cyklistické díly a doplňky'];
  else if (k) { zakladVypisu = PRODUKTY.filter(x => x.kat === id); dotaz = null; if (par && posledni !== location.hash) filtr = { pro: id, razeni: 'dop', [id === 'plaste' || id === 'duse' ? 'kola' : 'kolecka']: [cti(par)] }; [h, t] = [vypis(zakladVypisu, k.nadpis || k.nazev, id), k.nadpis || k.nazev]; }
  else if (co === 'hledat') { const q = cti(id); dotaz = q; zakladVypisu = hledej(q); [h, t] = [vypis(zakladVypisu, `Hledání: ${q}`, 'q' + q), 'Hledání']; }
  else if (p) [h, t] = [detail(p, par), p.nazev];
  else if (co === 'kosik') [h, t] = [kosikV(), 'Košík'];
  else if (co === 'pokladna') [h, t] = [pokladna(), 'Objednávka'];
  else if (co === 'ukazka') [h, t] = [oUkazce(), 'Co si vyzkoušet'];
  else [h, t] = [`<div class="sirka text"><h1>Tahle stránka tu není</h1><p>Díl najdete na úvodní stránce nebo v hledání.</p><p><a class="hlavni" href="#/">Na úvod</a></p></div>`, 'Nenalezeno'];
  posledni = location.hash; nakresli(h, t); document.body.classList.toggle('maLista', !!p);
  if ($('#vysledky')) prekresli(); obnovDetail(); soucet(); zavriNas();
  const kat = k ? id : p ? p.kat : ''; $$('#menu a').forEach(a => a.dataset.k === kat ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const m = $('#menu'), ak = $('[aria-current]', m); m.scrollLeft = ak ? ak.offsetLeft - m.offsetLeft - 40 : 0;
  if (!poprve) $('#obsah').focus({ preventScroll: true }); poprve = false;
}

/* hledání s našeptávačem */
const pole = $('#hledej'), nas = $('#naseptavac'); let vyb = -1;
const nalez = (p, s) => p.v.filter(x => sediText(x, s));
function zavriNas() { nas.hidden = true; vyb = -1; pole.setAttribute('aria-expanded', 'false'); pole.removeAttribute('aria-activedescendant'); }
pole.addEventListener('input', () => {
  if (pole.value.trim().length < 2) return zavriNas(); const s = rozeber(pole.value), l = hledej(pole.value).slice(0, 5); vyb = -1;
  nas.innerHTML = l.length ? l.map((p, i) => `<a role="option" id="n${i}" aria-selected="false" tabindex="-1" href="#/zbozi/${p.id}${nalez(p, s).length === 1 && p.v.length > 1 ? '/' + nalez(p, s)[0].kod : ''}">${kresba(p).replace('class="kresba"', 'width="44"')}<span>${p.nazev}${nalez(p, s).length === 1 && p.v.length > 1 ? ' ' + nalez(p, s)[0].nazev : ''}</span><b>${new Set(nalez(p, s).map(x => x.cena)).size > 1 ? 'od ' : ''}${kc(cenaOd(nalez(p, s)))}</b></a>`).join('') : radaPrevody(pole.value) || '<p>Nic jsme nenašli. Zkuste kratší slovo.</p>'; pevne(nas);
  nas.hidden = false; pole.setAttribute('aria-expanded', 'true');
});
pole.addEventListener('keydown', e => {
  const l = $$('a', nas); if (e.key === 'Escape') zavriNas();
  if (nas.hidden || !l.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault();
  vyb = (vyb + (e.key === 'ArrowDown' ? 1 : vyb < 0 ? 0 : -1) + l.length) % l.length; l.forEach((a, i) => { a.classList.toggle('vyb', i === vyb); a.setAttribute('aria-selected', i === vyb); }); pole.setAttribute('aria-activedescendant', 'n' + vyb);
});
$('.hledani').addEventListener('submit', e => { e.preventDefault(); const a = $$('a', nas)[vyb], q = pole.value.trim(); if (a && !nas.hidden) location.hash = a.getAttribute('href'); else if (q) location.hash = '#/hledat/' + encodeURIComponent(q); zavriNas(); pole.blur(); });

function otevriKolo() { $('#mkKola').value = moje.kola || ''; $('#mkPrev').value = moje.kolecka || ''; $('#dlgKolo').returnValue = ''; $('#dlgKolo').showModal(); }
$('#dlgKolo').addEventListener('close', e => {
  const r = e.target.returnValue; if (r !== 'ulozit' && r !== 'smazat') return;
  moje = r === 'smazat' ? { kola: '', kolecka: 0 } : { kola: $('#mkKola').value, kolecka: +$('#mkPrev').value || 0 }; if (!popisKola()) delete filtr.moje;
  uloz('kolo', moje); popisTl(); const y = scrollY; if (!$('#objednavka')) { smer(); scrollTo(0, y); } hlas(popisKola() ? `Uloženo: ${popisKola()}` : 'Kolo není zadané');
});
const popisTl = () => $('#mojeKolo').textContent = popisKola() ? 'Moje kolo ✓' : 'Moje kolo';

document.addEventListener('click', e => {
  const t = e.target, b = s => t.closest(s); let x;
  if (!b('.hledani')) zavriNas();
  if (b('.preskoc')) { e.preventDefault(); $('#obsah').focus(); }
  if (b('#mojeKolo,[data-kolo]')) otevriKolo();
  if (x = b('[data-pridej]')) pridej(x.dataset.pridej, produkt(x.dataset.pridej).v[0].kod);
  if (b('#koupit')) koupit();
  if (x = b('[data-b]')) { barva(x.dataset.b); if (location.hash.split('/')[1]) scrollTo(0, 0); else smer(); }
  if (b('.otevriF')) { $('#hlaska').innerHTML = ''; $('.filtry').classList.add('je'); $('.filtry input').focus(); document.body.style.overflow = 'hidden'; }
  if (b('.zavriF')) zavriF();
  if (b('#zrus')) { filtr = { pro: filtr.pro, razeni: filtr.razeni }; $$('.filtry input').forEach(i => i.checked = false); prekresli(); }
  if (x = b('[data-odeber]')) { kosik.splice(+x.dataset.odeber, 1); ulozKosik(); smer(); }
  if (x = b('[data-kus]')) { const [j, d] = x.dataset.kus.split(',').map(Number); kosik[j].n += d; if (kosik[j].n < 1) kosik.splice(j, 1); ulozKosik(); smer(); $(`[data-kus="${j},${d}"]`)?.focus(); }
});
function zavriF() { if (!$('.filtry.je')) return; $('.filtry').classList.remove('je'); document.body.style.overflow = ''; $('.otevriF').focus(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') zavriF(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f) { filtr[t.dataset.f] = $$(`[data-f=${t.dataset.f}]:checked`).map(i => i.value); prekresli(); }
  if (t.id === 'razeni') { filtr.razeni = t.value; prekresli(); }
  if (t.name?.startsWith('c-')) { const j = t.name.slice(2); moje = { ...moje, [j]: j === 'kola' ? t.value : +t.value }; uloz('kolo', moje); popisTl(); const y = scrollY; smer(); scrollTo(0, y); $(`[name=${t.name}]:checked`).focus({ preventScroll: true }); }
  if (t.name === 'var') { obnovDetail(); } if (t.closest('.moznosti')) soucet();
});
document.addEventListener('submit', e => { if (e.target.id === 'objednavka') { e.preventDefault(); odesli(e.target); } });
/* najetí na díl v nákresu zvýrazní i řádek v seznamu */
const zvyr = (e, z) => { const a = e.target.closest?.('.nakres [data-k]'); if (a) $$(`.nakres [data-k=${a.dataset.k}]`).forEach(x => x.classList.toggle('je', z)); };
['mouseover', 'focusin'].forEach(u => document.addEventListener(u, e => zvyr(e, true))); ['mouseout', 'focusout'].forEach(u => document.addEventListener(u, e => zvyr(e, false)));

function barva(b) { vzhled = document.documentElement.dataset.vzhled = b; uloz('vzhled', b); $$('[data-b]').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === b)); }
$('#mkKola').innerHTML = '<option value="">Nevím nebo tu není</option>' + VELIKOSTI.map(h => `<option value="${h}">${h}″ ${PRO_KOLA[h]} (${ROZMERY[h]})</option>`).join('');
$('#mkPrev').innerHTML = '<option value="">Nevím nebo tu není</option>' + KOLECKA.map(n => `<option value="${n}">${n}${n === 1 ? ' (bez přehazovačky nebo řazení v náboji)' : ''}</option>`).join('');
$('#napoveda').innerHTML = napoveda();
$('#menu').innerHTML = KATEGORIE.map(k => `<a data-k="${k.id}" href="#/kategorie/${k.id}">${k.nazev}</a>`).join('');
barva(new URLSearchParams(location.search).get('v') || nacti('vzhled', 'a')); popisTl(); ulozKosik(); pevne(document.body);
addEventListener('hashchange', () => { document.body.style.overflow = ''; smer(); }); smer();
