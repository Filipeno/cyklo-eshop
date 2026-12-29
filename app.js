'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const kc = n => n.toLocaleString('cs-CZ').replace(/\s/g, '\u00a0') + '\u00a0Kč';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bez = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/×/g, 'x').replace(/[″"]/g, '').replace(/,/g, '.');
const sklo = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
const uloz = (k, h) => { try { localStorage.setItem('cyklo-' + k, JSON.stringify(h)); } catch (e) {} };
const nacti = (k, h) => { try { return JSON.parse(localStorage.getItem('cyklo-' + k)) ?? h; } catch (e) { return h; } };
const produkt = id => PRODUKTY.find(p => p.id === id), kategorie = id => KATEGORIE.find(k => k.id === id);
let kosik = nacti('kosik', []).filter(r => produkt(r.id)?.v[r.i]), moje = nacti('kolo', {}), filtr = {}, vzhled = 'a';

/* pasuje díl na uložené kolo? true / false / null = nezáleží nebo nevíme */
const RAFEK = { '27,5': 584, '28': 622, '29': 622 }; // 28″ (700C) a 29″ mají stejný ráfek
function sediV(x) {
  if (x.kola && moje.kola) return x.kola.some(k => RAFEK[k] === RAFEK[moje.kola]);
  if (x.prevody && moje.prevody) return x.prevody.includes(moje.prevody);
  return null;
}
const sedi = p => { const s = p.v.map(sediV); return s.includes(true) ? true : s.every(x => x === false) ? false : null; };
const vychozi = p => { const b = x => (sediV(x) ? 4 : 0) + (x.sklad ? 2 : 0) + (x.kola?.includes(moje.kola) ? 1 : 0), s = p.v.map(b); return s.indexOf(Math.max(...s)); };
const popisKola = () => [moje.kola && `kola ${moje.kola}″`, moje.prevody && `${moje.prevody} převodů`].filter(Boolean).join(', ');
const stav = (n, jen = '') => n ? `<span class="stav">Skladem${jen || (n > 5 ? '' : ' ' + n + ' ks')}</span>` : '<span class="stav ne">Na objednávku, asi 5 dní</span>';
const znakSedi = (s, kat) => s === null ? '' : `<p class="sedi${s ? '' : ' ne'}">${s ? 'Sedí' : 'Jiný'} ${kat === 'plaste' || kat === 'duse' ? 'průměr ráfku' : 'počet převodů'}</p>`;
const OVERTE = { plaste: 'Ověřte ještě, jakou šířku pustí váš rám.', duse: 'Ověřte ještě šířku pláště a typ ventilku.', kazety: 'Ověřte ještě typ ořechu a kapacitu přehazovačky.', retezy: 'Ověřte ještě značku pohonu.' };

function karta(p) {
  // se zadaným kolem platí cena i sklad jen pro varianty, které k němu sedí
  const moz = p.v.filter(x => sediV(x)), l = moz.length ? moz : p.v, min = Math.min(...l.map(x => x.cena)), max = Math.max(...l.map(x => x.cena)), n = Math.max(...l.map(x => x.sklad)), naS = l.filter(x => x.sklad), jen = n && naS.length < p.v.length && p.v.length > 1 ? ': ' + naS.map(x => x.nazev).join('; ') : '';
  return `<li class="zbozi"><div class="obr">${kresba(p)}</div><div><h3><a href="#/zbozi/${p.id}">${p.nazev}</a></h3><p>${p.k}</p>${znakSedi(sedi(p), p.kat)}</div>
  <div class="dole"><div><p class="cena">${min < max ? 'od ' : ''}${kc(min)}</p>${stav(n, jen)}</div>${p.v.length === 1 ? `<button type="button" data-pridej="${p.id}" aria-label="Přidat do košíku: ${p.nazev}">Do košíku</button>` : '<span class="vyber" aria-hidden="true">Vybrat</span>'}</div></li>`;
}

const mojePas = () => `<section class="pas"><div class="sirka"><h2>${popisKola() ? 'Vaše kolo: ' + popisKola() : 'Sedí to na moje kolo?'}</h2><p>${popisKola() ? 'U plášťů a duší vidíte, jestli sedí průměr ráfku, u řetězů a kazet počet převodů.' : 'Zadejte průměr kol a počet převodů. U plášťů, duší, řetězů a kazet pak uvidíte, co jim odpovídá.'}</p><button type="button" class="hlavni" data-kolo>${popisKola() ? 'Změnit kolo' : 'Zadat moje kolo'}</button></div></section>`;
const jaro = () => `<section class="sekce sirka"><h2>Než na jaře vyjedete</h2><ul class="mriz">${['retez-tah', 'desticky-ticho', 'duse-galuskovy', 'pumpa-dilna'].map(i => karta(produkt(i))).join('')}</ul></section>`;
const rejstrik = () => `<ul class="rejstrik">${KATEGORIE.map(k => { const l = PRODUKTY.filter(p => p.kat === k.id); return `<li><a href="#/kategorie/${k.id}">${kresba(l[0])}<span>${k.nazev}</span></a></li>`; }).join('')}</ul>`;
/* B: rozměrová tabulka, každé pole vede rovnou na vyfiltrovaný výpis */
function tabulka(kat, pole, hodnoty, jedn, popis) {
  return `<table class="rozmery"><caption>${popis}</caption><thead><tr><td></td>${hodnoty.map(h => `<th scope="col">${h}${jedn}</th>`).join('')}</tr></thead><tbody>${kat.map(k => `<tr><th scope="row">${kategorie(k).nazev}</th>${hodnoty.map(h => { const c = PRODUKTY.filter(p => p.kat === k).flatMap(p => p.v).filter(x => (x[pole] || []).includes(h)).map(x => x.cena); return `<td>${c.length ? `<a href="#/kategorie/${k}/${h}" aria-label="${kategorie(k).nazev} ${h}${jedn}, od ${kc(Math.min(...c))}">od ${kc(Math.min(...c))}</a>` : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}
const uvodB = () => `<section class="sirka uvodB"><h1>Díly podle rozměru</h1><p>Vyberte rozměr a uvidíte jen zboží, které ho má.</p><div class="dveTab">${tabulka(['plaste', 'duse'], 'kola', ['27,5', '28', '29'], '″', 'Průměr kol')}${tabulka(['retezy', 'kazety'], 'prevody', [9, 10, 11, 12], '', 'Počet koleček vzadu')}</div><h2>Všechny kategorie</h2>${rejstrik()}</section>`;
/* C: nejdřív kolo, pod ním rovnou odpovídající díly */
function uvodC() {
  const vol = (j, l, jedn) => l.map(h => `<label><input type="radio" name="c-${j}" value="${h}"${String(moje[j] || '') === String(h) ? ' checked' : ''}><span>${h}${jedn}</span></label>`).join('');
  const l = PRODUKTY.filter(p => sedi(p));
  return `<section class="uvodC"><div class="sirka"><h1>Jaké máte kolo?</h1><div class="otazky"><fieldset class="varianty"><legend>Průměr kol</legend><div>${vol('kola', ['27,5', '28', '29'], '″')}</div></fieldset><fieldset class="varianty"><legend>Počet koleček vzadu</legend><div>${vol('prevody', [9, 10, 11, 12], '')}</div></fieldset></div><p>Průměr najdete na boku pláště. Stačí vyplnit i jen jedno.</p></div></section>
  ${l.length ? `<section class="sekce sirka"><h2>K vašemu kolu: ${popisKola()}</h2><ul class="mriz">${l.map(karta).join('')}</ul></section>` : jaro()}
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

function hledej(q) {
  const s = bez(q).split(/\s+/).filter(Boolean);
  return PRODUKTY.filter(p => { const t = bez([p.nazev, p.k, kategorie(p.kat).nazev, ...p.v.map(x => x.nazev), ...Object.values(p.par)].join(' ')); return s.every(x => t.includes(x)); });
}
function vypis(zaklad, nadpis, id) {
  if (filtr.pro !== id) filtr = { pro: id, razeni: 'dop' };
  const kola = [...new Set(zaklad.flatMap(p => p.v.flatMap(x => x.kola || [])))].sort(), prev = [...new Set(zaklad.flatMap(p => p.v.flatMap(x => x.prevody || [])))].sort((a, b) => a - b);
  const ch = (j, h, t) => `<label class="volba"><input type="checkbox" data-f="${j}" value="${h}"${(filtr[j] || []).includes(String(h)) ? ' checked' : ''}>${t}</label>`;
  return `<div class="sirka"><p class="drob"><a href="#/">Úvod</a> / ${esc(nadpis)}</p><div class="vypis"><aside class="filtry" aria-label="Filtry"><h2>Filtry</h2>
  <fieldset><legend>Dostupnost</legend>${ch('sklad', 1, 'Jen skladem')}</fieldset>
  ${kola.length || prev.length ? `<fieldset><legend>Moje kolo</legend>${popisKola() ? ch('moje', 1, 'Jen podle mého kola') + `<p class="mala">${popisKola()}</p>` : '<button type="button" data-kolo>Zadat moje kolo</button>'}</fieldset>` : ''}
  ${kola.length ? `<fieldset><legend>Průměr kol</legend>${kola.map(x => ch('kola', x, x + '″')).join('')}</fieldset>` : ''}
  ${prev.length ? `<fieldset><legend>Počet převodů</legend>${prev.map(x => ch('prevody', x, x)).join('')}</fieldset>` : ''}
  <fieldset><legend>Cena</legend>${ch('cena', '0-500', 'do 500 Kč')}${ch('cena', '500-1000', '500–1 000 Kč')}${ch('cena', '1000-99999', 'nad 1 000 Kč')}</fieldset>
  <button type="button" class="hlavni zavriF">Zobrazit zboží</button></aside>
  <div><h1>${esc(nadpis)}</h1><div class="lista"><p role="status" id="kolik"></p><button type="button" class="otevriF">Filtry</button><label><span>Řadit</span><select id="razeni" aria-label="Řazení"><option value="dop">Doporučené</option><option value="lev">Od nejlevnějšího</option><option value="dra">Od nejdražšího</option></select></label></div><div id="vysledky"></div></div></div></div>`;
}
let zakladVypisu = [];
function prekresli() {
  const f = filtr, m = (j, x) => !(f[j] || []).length || f[j].some(x);
  // Všechny filtry musí splnit jedna a táž varianta, jinak by „29″ + skladem“ ukázalo i vyprodaný rozměr.
  let l = zakladVypisu.filter(p => p.v.some(x => m('sklad', () => x.sklad > 0) && m('moje', () => sediV(x) !== false) && m('kola', h => (x.kola || []).includes(h)) && m('prevody', h => (x.prevody || []).includes(+h)) && m('cena', h => { const [a, b] = h.split('-'); return x.cena > +a && x.cena <= +b; })));
  const c = p => Math.min(...p.v.map(x => x.cena));
  if (f.razeni !== 'dop') l = [...l].sort((a, b) => (c(a) - c(b)) * (f.razeni === 'lev' ? 1 : -1));
  $('#kolik').textContent = `${l.length} ${sklo(l.length, 'položka', 'položky', 'položek')} v\u00a0ukázce`;
  $('.zavriF').textContent = l.length ? `Zobrazit ${l.length} ${sklo(l.length, 'položku', 'položky', 'položek')}` : 'Nic neodpovídá, upravte filtry';
  $('#vysledky').innerHTML = l.length ? `<h2 class="skryte">Zboží</h2><ul class="mriz">${l.map(karta).join('')}</ul>` : `<div class="prazdno"><h2>Tomuhle výběru nic neodpovídá</h2><p>Zkuste ubrat některý filtr nebo hledat kratší slovo.</p><button type="button" id="zrus">Zrušit filtry</button></div>`;
  $('#razeni').value = f.razeni; pevne($('#vysledky'));
}

function detail(p) {
  const i = vychozi(p), k = kategorie(p.kat);
  const dalsi = { plaste: 'duse-galuskovy', duse: 'pumpa-dilna', retezy: 'kazeta-kopec', kazety: 'retez-tah', brzdy: 'multiklic', svetla: 'helma-stezka', helmy: 'svetlo-predni' };
  const d = [dalsi[p.kat] || 'multiklic', ...PRODUKTY.filter(x => x.kat === p.kat && x !== p).map(x => x.id), 'lahev-litr', 'zamek-podkova', 'gripy-objimka'].filter((x, j, a) => x !== p.id && a.indexOf(x) === j).slice(0, 4);
  return `<div class="sirka"><p class="drob"><a href="#/">Úvod</a> / <a href="#/kategorie/${k.id}">${k.nazev}</a></p><article class="detail" data-id="${p.id}"><div class="obr">${kresba(p)}</div><div><h1>${p.nazev}</h1><p class="kratce">${p.k}</p>
  ${p.v.length > 1 ? `<fieldset class="varianty"><legend>${p.var}</legend><div>${p.v.map((x, j) => `<label><input type="radio" name="var" value="${j}"${j === i ? ' checked' : ''}><span>${x.nazev}</span></label>`).join('')}</div></fieldset>` : ''}
  <div id="info" aria-live="polite"></div><div class="koupe"><span class="cena" id="cena"></span><button type="button" class="hlavni" id="koupit">Do košíku</button></div>
  <p>${p.popis}</p><table class="par"><caption class="skryte">Parametry</caption><tbody>${Object.entries(p.par).map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div></article>
  <section class="sekce" style="padding-top:0"><h2>Hodí se k tomu</h2><ul class="mriz">${d.map(x => karta(produkt(x))).join('')}</ul></section></div>`;
}
const vybrana = () => +($('input[name=var]:checked')?.value ?? 0);
function obnovDetail() {
  const e = $('.detail'); if (!e) return; const p = produkt(e.dataset.id), x = p.v[vybrana()];
  $('#cena').textContent = kc(x.cena); $('#info').innerHTML = stav(x.sklad) + znakSedi(sediV(x), p.kat) + (sediV(x) ? `<p>${OVERTE[p.kat]}</p>` : '') + `<p>${x.sklad ? 'Odešleme následující pracovní den.' : 'Můžete objednat, ozveme se s přesným termínem.'}</p>`; pevne($('#info'));
}

function pridej(id, i) {
  const r = kosik.find(x => x.id === id && x.i === i); r ? r.n++ : kosik.push({ id, i, n: 1 }); ulozKosik();
  hlas(`${produkt(id).nazev} je v košíku.<a href="#/kosik">Zobrazit košík</a>`);
}
function ulozKosik() { uloz('kosik', kosik); $('#pocet').textContent = kosik.reduce((s, r) => s + r.n, 0); }
const zaZbozi = () => kosik.reduce((s, r) => s + produkt(r.id).v[r.i].cena * r.n, 0);
let casovac; function hlas(t) { $('#hlaska').innerHTML = t; clearTimeout(casovac); casovac = setTimeout(() => $('#hlaska').innerHTML = '', 5000); }

const prazdnyKosik = `<div class="sirka text"><h1>Košík je prázdný</h1><p>Vyberte si díl na úvodní stránce nebo ho najděte v hledání.</p><p><a class="hlavni" href="#/">Vybrat díl</a></p></div>`;
function kosikV() {
  if (!kosik.length) return prazdnyKosik;
  return `<div class="sirka kosik"><div><h1>Košík</h1>${kosik.map((r, j) => { const p = produkt(r.id), x = p.v[r.i]; return `<div class="radek"><div class="obr">${kresba(p)}</div><div><a href="#/zbozi/${p.id}">${p.nazev}</a>${x.nazev ? `<p>${x.nazev}</p>` : ''}<p>${stav(x.sklad)}</p><button type="button" class="odeber" data-odeber="${j}" aria-label="Odebrat ${p.nazev}">Odebrat</button></div><div class="kusy"><button type="button" data-kus="${j},-1" aria-label="Ubrat kus: ${p.nazev}">−</button><output>${r.n}</output><button type="button" data-kus="${j},1" aria-label="Přidat kus: ${p.nazev}">+</button></div><b>${kc(x.cena * r.n)}</b></div>`; }).join('')}</div>
  <aside class="souhrn"><h2>Souhrn</h2><dl><dt>Zboží</dt><dd>${kc(zaZbozi())}</dd><dt>Doprava</dt><dd>podle výběru</dd></dl><a class="hlavni" href="#/pokladna">Pokračovat k objednávce</a></aside></div>`;
}
const POLE = [['jmeno', 'Jméno a příjmení', 'name', 'text', x => x.trim().split(/\s+/).length > 1, 'Napište jméno i příjmení.'], ['email', 'E-mail', 'email', 'email', x => /^\S+@\S+\.\S{2,}$/.test(x.trim()), 'E-mail má mít tvar jmeno@domena.cz.'], ['telefon', 'Telefon', 'tel', 'tel', x => /^(\+420)?\d{9}$/.test(x.replace(/\s/g, '')), 'Telefon má mít 9 číslic.'], ['ulice', 'Ulice a číslo', 'street-address', 'text', x => /\d/.test(x), 'Doplňte ulici i číslo domu.'], ['mesto', 'Město', 'address-level2', 'text', x => x.trim().length > 1, 'Doplňte město.'], ['psc', 'PSČ', 'postal-code', 'text', x => /^\d{3}\s?\d{2}$/.test(x.trim()), 'PSČ má mít 5 číslic.']];
function pokladna() {
  if (!kosik.length) return prazdnyKosik;
  const mo = (j, l, n) => `<fieldset class="moznosti"><legend>${n}</legend>${l.map((x, i) => `<label><input type="radio" name="${j}" value="${x.id}"${i ? '' : ' checked'}><span>${x.nazev}</span><b>${x.cena ? kc(x.cena) : 'zdarma'}</b></label>${x.id === 'ZASILKOVNA' ? '<p class="mala">Výdejní místo se ve skutečném e-shopu vybírá na mapě.</p>' : ''}`).join('')}</fieldset>`;
  return `<form class="sirka kosik" id="objednavka" novalidate><div><h1>Objednávka</h1>${mo('doprava', DOPRAVA, 'Doprava')}${mo('platba', PLATBA, 'Platba')}<h2>Kontakt</h2><div class="pole">${POLE.map(([id, n, ac, t], i) => `<div class="${i === 0 || id === 'ulice' ? 'cele' : ''}"${i > 2 ? ' data-adresa' : ''}><label for="${id}">${n}</label><input id="${id}" name="${id}" type="${t}" autocomplete="${ac}"${id === 'psc' ? ' inputmode="numeric"' : ''} aria-describedby="${id}-e"><p class="err" id="${id}-e"></p></div>`).join('')}</div></div>
  <aside class="souhrn"><h2>Souhrn</h2><dl id="soucet"></dl><button class="hlavni">Objednat a zaplatit</button><p class="mala" style="margin-top:12px">Ukázka: nic se neodešle a nic nezaplatíte.</p></aside></form>`;
}
function soucet() {
  const f = $('#objednavka'); if (!f) return; const d = DOPRAVA.find(x => x.id === f.doprava.value), p = PLATBA.find(x => x.id === f.platba.value);
  $$('[data-adresa]').forEach(e => e.hidden = d.id !== 'PPL');
  $('#soucet').innerHTML = `${kosik.map(r => `<dt>${produkt(r.id).nazev}, ${r.n} ks</dt><dd>${kc(produkt(r.id).v[r.i].cena * r.n)}</dd>`).join('')}<dt>Doprava</dt><dd>${kc(d.cena)}</dd><dt>Platba</dt><dd>${kc(p.cena)}</dd><dt class="celkem">Celkem</dt><dd class="celkem">${kc(zaZbozi() + d.cena + p.cena)}</dd>`; pevne($('#soucet'));
}
function odesli(f) {
  let prvni; POLE.forEach(([id, , , , ok, t]) => { const e = f[id], zle = !e.closest('[hidden]') && !ok(e.value); e.setAttribute('aria-invalid', zle); $('#' + id + '-e').textContent = zle ? t : ''; if (zle) prvni ??= e; });
  if (prvni) return prvni.focus();
  kosik = []; ulozKosik(); nakresli(`<div class="sirka text"><h1>Takhle by objednávka prošla</h1><p>V ukázce se nic neodeslalo a nic se neplatí. Vaše údaje zůstaly jen v tomto okně a nikam se neuložily.</p><p>Ve skutečném e-shopu přijde zákazníkovi e-mail s potvrzením a vám nová objednávka do WooCommerce.</p><p><a class="hlavni" href="#/">Zpět na úvod</a></p></div>`, 'Objednávka');
}

function oUkazce() {
  const p = produkt('plast-korinek'), x = p.v[1];
  return `<div class="sirka text"><h1>Co si v ukázce vyzkoušet</h1><p>Je to návrh vzhledu a nákupu, ne hotový WordPress. Skutečný e-shop by zůstal na vašem WooCommerce. Porovnání podle kola potřebuje u produktů vyplněný průměr kol a počet převodů.</p>
  <table><tbody>
  <tr><td>Přehlednost</td><td>Na <a href="#/">úvodní stránce</a> každá varianta hledá díl jinak. Můžete také <a href="#/hledat/29">hledat „29“</a>.</td></tr>
  <tr><td>Díly podle kola</td><td><button type="button" data-kolo>Zadejte kolo</button> a otevřete třeba <a href="#/kategorie/retezy">řetězy</a>.</td></tr>
  <tr><td>Mobil</td><td>Otevřete ukázku v telefonu. Cena a tlačítko „Do košíku“ zůstávají u zboží pořád po ruce.</td></tr>
  <tr><td>Nákup</td><td>Vložte něco do košíku a projděte objednávku. Nic se neodešle.</td></tr>
  <tr><td>Vzhled</td><td>Nahoře přepnete tři varianty. Liší se úvodní stránkou, výpisem, písmem i barvou. Barvy se doladí podle vašeho loga.</td></tr></tbody></table>
  <h2>Propojení s Heurekou</h2><p>Heureka si zboží pravidelně stahuje ze souboru, který e-shop vytváří sám. Cenu nebo sklad tak měníte jen ve WooCommerce. Z ukázkového zboží vznikl tento <a href="heureka.xml">soubor pro Heureku</a>. Jedna položka v něm vypadá takto:</p>
  <pre tabindex="0" aria-label="Ukázka položky pro Heureku">${esc(`<SHOPITEM>\n  <ITEM_ID>${p.id}-2</ITEM_ID>\n  <PRODUCTNAME>${p.nazev} ${x.nazev}</PRODUCTNAME>\n  <PRICE_VAT>${x.cena}</PRICE_VAT>\n  <CATEGORYTEXT>${kategorie(p.kat).h}</CATEGORYTEXT>\n  <DELIVERY_DATE>1</DELIVERY_DATE>\n  …\n</SHOPITEM>`)}</pre>
  <p>Adresy v souboru jsou ukázkové, takže ho Heureka v této podobě nepřijme. Kategorie odpovídají skutečnému stromu Heureky.</p>
  <h2>Co se stane s produkty a zákazníky</h2><p>Nový vzhled vznikne na neveřejné kopii e-shopu, starý mezitím prodává dál. Před spuštěním se udělá úplná záloha.</p><p>Na ostrém e-shopu se pak vymění vzhled, data se nestěhují ani nepřepisují. Produkty, zákaznické účty i objednávky přijaté během prací proto zůstanou na místě a adresy produktů se nezmění.</p>
  <h2>Obrázky</h2><p>Díly i kolo jsou nakreslené pro tuto ukázku. V e-shopu by byly vaše stávající fotky produktů.</p></div>`;
}

/* pevné mezery za jednopísmennými předložkami */
function pevne(e) { const t = document.createTreeWalker(e, 4); let n; while (n = t.nextNode()) if (n.parentElement.closest('pre') === null) n.nodeValue = n.nodeValue.replace(/(^|[\s(„])([kKsSvVzZoOuUaAiI]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (Kč|ks|h|mm|cm|lm|l|g|kg|bar|dní|převodů|funkcí)(?![\wá-ž])/g, '$1\u00a0$2').replace(/ ([×–]) ?/g, (m, z) => z === '×' ? '\u00a0×\u00a0' : m); }
function nakresli(h, titul) { $('#obsah').innerHTML = h; document.title = titul + ' – ukázka e-shopu'; pevne($('#obsah')); scrollTo(0, 0); }
let poprve = true;
function smer() {
  const [, co, id = '', par] = location.hash.split('/'); let h, t;
  if (location.hash && !location.hash.startsWith('#/')) return;
  const p = co === 'zbozi' && produkt(id), k = co === 'kategorie' && kategorie(id);
  if (!co) [h, t] = [uvod(), 'Cyklistické díly a doplňky'];
  else if (k) { zakladVypisu = PRODUKTY.filter(x => x.kat === id); if (par) filtr = { pro: id, razeni: 'dop', [id === 'plaste' || id === 'duse' ? 'kola' : 'prevody']: [decodeURIComponent(par)] }; [h, t] = [vypis(zakladVypisu, k.nazev, id), k.nazev]; }
  else if (co === 'hledat') { let q = id; try { q = decodeURIComponent(id); } catch (e) {} zakladVypisu = hledej(q); [h, t] = [vypis(zakladVypisu, `Hledání: ${q}`, 'q' + q), 'Hledání']; }
  else if (p) [h, t] = [detail(p), p.nazev];
  else if (co === 'kosik') [h, t] = [kosikV(), 'Košík'];
  else if (co === 'pokladna') [h, t] = [pokladna(), 'Objednávka'];
  else if (co === 'ukazka') [h, t] = [oUkazce(), 'Co si vyzkoušet'];
  else [h, t] = [`<div class="sirka text"><h1>Tahle stránka tu není</h1><p>Díl najdete na úvodní stránce nebo v hledání.</p><p><a class="hlavni" href="#/">Na úvod</a></p></div>`, 'Nenalezeno'];
  nakresli(h, t); document.body.classList.remove('filtrJe'); document.body.classList.toggle('maLista', !!p);
  if ($('#vysledky')) prekresli(); obnovDetail(); soucet(); zavriNas();
  const kat = k ? id : p ? p.kat : ''; $$('#menu a').forEach(a => a.dataset.k === kat ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const m = $('#menu'), ak = $('[aria-current]', m); m.scrollLeft = ak ? ak.offsetLeft - m.offsetLeft - 40 : 0;
  if (!poprve) $('#obsah').focus({ preventScroll: true }); poprve = false;
}

/* hledání s našeptávačem */
const pole = $('#hledej'), nas = $('#naseptavac'); let vyb = -1;
function zavriNas() { nas.hidden = true; vyb = -1; pole.setAttribute('aria-expanded', 'false'); pole.removeAttribute('aria-activedescendant'); }
pole.addEventListener('input', () => {
  if (pole.value.trim().length < 2) return zavriNas(); const l = hledej(pole.value).slice(0, 5); vyb = -1;
  nas.innerHTML = l.length ? l.map((p, i) => `<a role="option" id="n${i}" aria-selected="false" tabindex="-1" href="#/zbozi/${p.id}">${kresba(p).replace('class="kresba"', 'width="44"')}<span>${p.nazev}</span><b>${kc(Math.min(...p.v.map(x => x.cena)))}</b></a>`).join('') : '<p>Nic jsme nenašli. Zkuste kratší slovo.</p>';
  nas.hidden = false; pole.setAttribute('aria-expanded', 'true');
});
pole.addEventListener('keydown', e => {
  const l = $$('a', nas); if (e.key === 'Escape') zavriNas();
  if (nas.hidden || !l.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault();
  vyb = (vyb + (e.key === 'ArrowDown' ? 1 : vyb < 0 ? 0 : -1) + l.length) % l.length; l.forEach((a, i) => { a.classList.toggle('vyb', i === vyb); a.setAttribute('aria-selected', i === vyb); }); pole.setAttribute('aria-activedescendant', 'n' + vyb);
});
$('.hledani').addEventListener('submit', e => { e.preventDefault(); const a = $$('a', nas)[vyb], q = pole.value.trim(); if (a && !nas.hidden) location.hash = a.getAttribute('href'); else if (q) location.hash = '#/hledat/' + encodeURIComponent(q); zavriNas(); pole.blur(); });

function otevriKolo() { $('#mkKola').value = moje.kola || ''; $('#mkPrev').value = moje.prevody || ''; $('#dlgKolo').returnValue = ''; $('#dlgKolo').showModal(); }
$('#dlgKolo').addEventListener('close', e => {
  const r = e.target.returnValue; if (r !== 'ulozit' && r !== 'smazat') return;
  moje = r === 'smazat' ? {} : { kola: $('#mkKola').value, prevody: +$('#mkPrev').value || 0 }; if (r === 'smazat') delete filtr.moje;
  uloz('kolo', moje); popisTl(); const y = scrollY; if (!$('#objednavka')) { smer(); scrollTo(0, y); } hlas(popisKola() ? `Uloženo: ${popisKola()}` : 'Kolo není zadané');
});
const popisTl = () => $('#mojeKolo').textContent = popisKola() ? 'Moje kolo ✓' : 'Moje kolo';

document.addEventListener('click', e => {
  const t = e.target, b = s => t.closest(s); let x;
  if (!b('.hledani')) zavriNas();
  if (b('.preskoc')) { e.preventDefault(); $('#obsah').focus(); }
  if (b('#mojeKolo,[data-kolo]')) otevriKolo();
  if (x = b('[data-pridej]')) pridej(x.dataset.pridej, 0);
  if (b('#koupit')) pridej($('.detail').dataset.id, vybrana());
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
  if (t.name === 'var') obnovDetail(); if (t.closest('.moznosti')) soucet();
});
document.addEventListener('submit', e => { if (e.target.id === 'objednavka') { e.preventDefault(); odesli(e.target); } });
/* najetí na díl v nákresu zvýrazní i řádek v seznamu */
const zvyr = (e, z) => { const a = e.target.closest?.('.nakres [data-k]'); if (a) $$(`.nakres [data-k=${a.dataset.k}]`).forEach(x => x.classList.toggle('je', z)); };
['mouseover', 'focusin'].forEach(u => document.addEventListener(u, e => zvyr(e, true))); ['mouseout', 'focusout'].forEach(u => document.addEventListener(u, e => zvyr(e, false)));

function barva(b) { vzhled = document.documentElement.dataset.vzhled = b; uloz('vzhled', b); $$('[data-b]').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === b)); }
$('#menu').innerHTML = KATEGORIE.map(k => `<a data-k="${k.id}" href="#/kategorie/${k.id}">${k.nazev}</a>`).join('');
barva(new URLSearchParams(location.search).get('v') || nacti('vzhled', 'a')); popisTl(); ulozKosik(); pevne(document.body);
addEventListener('hashchange', () => { document.body.style.overflow = ''; smer(); }); smer();
