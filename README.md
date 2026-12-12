# ⚗️ Projektová alchymie

*Namíchej správné řízení pro každý projekt.*

![Ruda Gantt a Bára Backlogová míchají kotel praktik](img/alchymie.webp)

Výuková prohlížečová hra o **řízení projektů**. Hráč vede projekt a musí nejdřív poznat, jaký přístup
mu sedí – **prediktivní** (vodopád), **agilní**, nebo **hybridní** – a pak k němu namíchat správné
praktiky. Univerzální recept neexistuje.

▶ **[Hrát online](https://miroslavkrupa.github.io/games-projektova-alchymie/)**

Hru jde i nainstalovat jako aplikaci, nebo si ji [stáhnout jako ZIP](https://github.com/miroslavkrupa/games-projektova-alchymie/releases/latest)
a hrát bez internetu (viz [Hraní bez internetu](#hraní-bez-internetu)).

## Co je hybridní řízení projektů

Hybridní řízení projektů je přístup k řízení projektů kombinující prvky tradičního a agilního řízení
projektů s cílem získat výhody a potlačit nevýhody obou, a zvýšit tak úspěšnost projektu. Vyvažuje
flexibilitu, efektivitu, produktivitu a kontrolu nad projektem. Schopnost přizpůsobit kombinaci
konkrétním potřebám činí tento přístup vhodným pro řízení projektů v různých kontextech.

Hybridní řízení přitom není přizpůsobení (tailoring) agilního nebo tradičního přístupu, kombinace
praktik v rámci jednoho z nich, ani dočasná kombinace během přechodu od jednoho přístupu k druhému.
Proto hra obsahuje i čistě prediktivní a čistě agilní projekty.

## Scénáře

| Scénář | Typ | Čím je zajímavý |
|---|---|---|
| 🏛️ Projekt Knihovna | hybridní | rekonstrukce budovy a kiosky + mobilní aplikace a katalog |
| 🎸 Festival Soutok | hybridní | povolení, pódia, smlouvy s kapelami + aplikace, vstupenky, kampaň |
| 🏭 Linka na elektrokola | hybridní | hala, stroje, CE certifikace + software pro řízení výroby |
| ⚡ Odstávka elektrárny | prediktivní | **plánování po vlnách a Gantt** se závislostmi, kapacitou a rezervou |
| 🚀 Startup Zachraň jídlo | agilní | nejistý trh, **objevování hodnoty a experimenty** |

**🔥 Náročná úroveň** (odemkne se po dosažení 70 bodů v kterémkoli projektu základní úrovně; pro učitele
a testování lze odemknout adresou s parametrem `?hard`, např. `…/games-projektova-alchymie/?hard`):

| Scénář | Typ | Co je na něm těžké |
|---|---|---|
| 🛰️ Studentská družice | hybridní | absolutní startovní okno (nestihnutí = konec projektu), tři integrační body, start se posune dřív |
| 🏥 Urgentní příjem nemocnice | hybridní | stavba za provozu; software se uprostřed stane zdravotnickým prostředkem |
| 🎮 Videohra v early accessu | agilní | peníze ubývají každý sprint, extrémně nejisté hodnoty, trh se otočí |
| 🌉 Výměna železničního mostu | prediktivní | pevné výluky (nedodělky se přesouvají), tři profese, inspekční dny, optimistické odhady |

Společné mechaniky náročné úrovně:
- **méně zdrojů** – rozpočet režie 6 bodů, ukazatele startují na 40, projekt končí už při 10;
- **skrytý faktor kontextu** – jeden štítek kontextu je skrytý a odhalí se uprostřed projektu;
- **změna kontextu** – po kontrolním bodu se změní podmínky a hráč může **přeskládat mix**
  (přidat nejvýš 2 praktiky za cenu, odebrat cokoli). Kdo se nepřizpůsobí, toho každé období
  poškozuje antivzorec *Strnulá metodika*;
- **opožděné následky** – některá rozhodnutí se o 1–2 období později vrátí jako navazující
  událost (*Zametené pod koberec* / *Investice, která se vrací*); co se do projektu nevejde,
  dopadne jako *dozvuky po projektu*;
- **dilemata** – události, kde i nejlepší volba něco stojí.

**🤯 Velmi obtížná úroveň** (odemkne se po dosažení 70 bodů v kterémkoli projektu náročné úrovně;
pro testování adresou s parametrem `?insane`):

| Scénář | Typ | Co je na něm nejtěžší |
|---|---|---|
| 🚑 Záchrana projektu v krizi | hybridní | přebíráš rozjetý projekt se špatným mixem a aktivními antivzorci; nejdřív **diagnóza** (od příznaků k mechanismům), pak **zásah** do mixu; na dokončení jen 4 sprinty |
| 🔀 Fúze dvou firem | hybridní | banka a fintech v jednom projektu: střet kultur, směrnic a slovníku; uprostřed odcházejí zakladatelé i s lidmi |
| 🦎 Projekt, který mění tvář | prediktivní → hybridní → agilní | povaha projektu se **dvakrát změní** a mix je potřeba pokaždé přeskládat |

Pravidla, která platí **jen** pro velmi obtížnou úroveň:
1. **Bez nápověd** – žádné hodnocení voleb, popisy mechanik praktik, synergie ani vzorce během hry; všechno se ukáže až na konci.
2. **Mlha reportingu** – ukazatele jen v rozmezí a o období zpožděné; přesná čísla dá jen praktika
   *Transparentní dashboard* nebo *EVM*. Když je něco opravdu špatně, přijdou aspoň neformální signály.
3. **Konfliktní stakeholdeři** – tři strany s různými zájmy; každá sleduje „své“ položky backlogu,
   kdo dlouho nic nedostane, ztrácí trpělivost. Když některá klesne na 12, projekt končí.
4. **Projekt, nebo provoz?** – v rozdělení práce je třetí možnost ⚙️ Provoz a v backlogu rutina,
   kterou je třeba předat linii (tlačítko ⚙️ do provozu). Rutina řízená jako projekt ukrajuje kapacitu.
   Předání lze vrátit jen během plánování, ve kterém se stalo; předaný Must se v projektu nedodá.
5. **Lidé a znalosti** – pojmenovaní lidé s oblastmi znalostí a únavou. Práce v oblasti, kterou nikdo
   neumí, je o polovinu pracnější; přetížení lidé vyhoří a odejdou i se znalostmi; sdílení znalostí je šíří.
6. **Rok poté** – po konci projektu epilog: kvalita, předání do provozu, znalosti v týmu, lidé,
   hranice projektu a podpora stakeholderů. Udržitelnost tvoří 20 % skóre.

Typ projektu hráč předem nevidí – určí ho v první fázi a hra ho odhalí až po vyhodnocení.
Každá hra vylosuje události scénáře a obecné události pro daný typ projektu (celkem 107 událostí)
a odpovědi se pokaždé zamíchají. Nejlepší skóre každého scénáře se ukládá v prohlížeči.

## Jak hrát

Online na https://miroslavkrupa.github.io/games-projektova-alchymie/ (GitHub Pages, aktualizuje se
po každém `git push` do větve `main`).

Lokálně spusť server a otevři http://localhost:8765:

```bash
python3 -m http.server 8765
```

## Průběh hry

1. **Rozděl práci** – 8 oblastí projektu přiřadíš k prediktivnímu nebo agilnímu přístupu.
   Pak se odhalí, jestli je projekt prediktivní, agilní, nebo hybridní.
2. **Mix praktik** – z 19 karet (prediktivní, propojovací a společné, agilní) složíš vlastní model
   řízení s rozpočtem režie 8 bodů. Karty mají synergie a konflikty, některé sedí na kontext projektu.
   Co je dobrá praktika, záleží na typu projektu: detailní Gantt je v prediktivním projektu správně,
   v hybridním je to past; Scrum v odstávce elektrárny je zbytečná režie. Praktiky se vhazují
   do **kotle**: barva lektvaru ukazuje poměr prediktivních, propojovacích a agilních praktik,
   hladina režii vůči rozpočtu, synergie jiskří a konflikty kouří (na velmi obtížné úrovni bez jisker a kouře).
3. **Realizace** – 6 období (sprintů nebo etap): plánování práce do kapacity týmu, událost
   v každém období, milníky a kontrolní bod v polovině projektu. Položku větší než kapacita týmu
   (celá by se nikdy nedokončila) lze tlačítkem ✂️ rozdělit na menší části. Podle typu projektu:
   - **hybridní** – backlog s MoSCoW, závislost agilní části na prediktivním milníku;
   - **prediktivní** – etapy různé délky plánované **po vlnách**: budoucí etapy jen nahrubo
     (délka, odhad v člověkodnech, milník), nejbližší etapa podrobně v **Ganttu**. Hráč klikáním
     rozvrhne úkoly, vyznačí závislosti a hlídá kapacitu týmu (lidé na den). Po startu se etapa
     přehraje den po dni podle skutečných závislostí a velikosti týmu: zapomenutá závislost =
     přerušení a den práce navíc, přetížený plán = úkoly čekají na volné lidi. Co se nevejde do
     etapy, ukrojí z rezervy projektu. Nástroj „seřadit podle závislostí“ má jen hráč s praktikou
     pro harmonogram, kritickou cestu a vůli jen hráč s analýzou kritické cesty;
   - **agilní** – hodnota položek je jen odhad, skutečnost se ukáže po dodání (nebo experimentem
     s praktikou Hypotézy a experimenty); dodané funkce odhalují nové podněty; úspěch se měří trakcí.
4. **Vzorce a antivzorce** – během hry se odhalují vzorce (12) a antivzorce (16), které tvůj mix
   v daném kontextu vytvořil. Každý je zapsaný jako řetězec
   **kontext → forma → mechanismus → důsledek**. Mechanismus působí od začátku, odhalí se až jeho důsledek.
5. **Vyhodnocení** – skóre (zdraví projektu, dodaná hodnota, manažerský úsudek), vzorce z této hry
   a **Atlas vzorců**, který se plní napříč hrami (ukládá se v prohlížeči). **Graf průběhu projektu**
   ukáže všech 5 ukazatelů v čase a pod osou rozhodnutí a odhalené vzorce z každého období
   (najetím se zobrazí detail, k dispozici je i tabulka hodnot).
6. **Hvězdy** – každý projekt se hodnotí 0–3 ★. Hranice bodů pro ★/★★/★★★ jsou pro každý projekt
   jiné a hráč je vidí už v zadání. **KO podmínky** (např. otevření se všemi Must, certifikace CE,
   schválení regulátorem) musí platit, jinak je výsledek 0 ★ – stejně jako při předčasném konci.
   Pro ★★★ musí platit i **podmínky navíc** (např. všechny milníky, rok poté aspoň 50 %).
   Slovní hodnocení se řídí hvězdami: 0 ★ nesplněno, ★ Začínající PM, ★★ Zkušený projektový manažer,
   ★★★ Mistr řízení projektů. Nejlepší počet hvězd se ukáže v seznamu projektů.

Ukazatele nahoře reagují živě: pruh dojede na novou hodnotu a vedle vyletí změna (v mlze reportingu
jen pruh). **Rozehraná hra se ukládá** po každém kroku – po zavření karty nebo obnovení stránky
na úvodu stačí kliknout na *Pokračovat*.

## Struktura

- `index.html` – vstupní stránka (česky, případně jazyk podle prohlížeče nebo volby hráče)
- `en/index.html` – anglická vstupní stránka s anglickými meta značkami pro sdílení
- `img/` – úvodní ilustrace, ikona hry (`favicon.svg`, baňka na výstražně žlutém štítku) a náhled
  pro sdílení odkazu (`og.jpg`, 1200 × 630, odkazovaný z meta značek `og:` v `index.html`)
- `css/style.css` – vzhled „Stavební deník“ (teplý papír, okr, rez, tyrkysová a výstražná žlutá, obrysy
  a tvrdé stíny jako komiksová políčka; tmavý režim „soumrak termínu“, mobil)
- `css/fonts.css`, `fonts/` – písma Zilla Slab a Source Sans 3 uložená u hry (licence SIL OFL 1.1),
  aby hra fungovala i bez internetu
- `manifest.webmanifest`, `manifest-en.webmanifest`, `sw.js` – instalace jako aplikace a offline režim
  (ikony aplikace `img/icon-*.png` a `img/apple-touch-icon.png`)
- `js/data.js` – veškerý obsah hry: `SCENARIOS`, `PRACTICES`, `PRACTICE_PAIRS`, `ESSENTIALS`,
  `APPROACHES`, `PATTERNS`, `CONTEXT_TAGS`, `GENERIC_EVENTS`, `GATE_EVENT`, `GLOSSARY`
- `js/data-insane.js` – projekty velmi obtížné úrovně (přidávají se do `SCENARIOS`)
- `js/icons.js` – vlastní sada systémových ikon (SVG sprite: obrys v barvě textu, jedna plochá výplň
  z palety), funkce `ic('id')` a monogramy lidí `mono(osoba, pořadí)`. Ikony nahrazují emoji
  u ukazatelů, přístupů, hodnocení, úrovní, nálad, únavy a ovládání. Druhý sprite má ikony obsahu:
  projekty `p-<id>`, kontexty `k-<id>`, praktiky `x-<id>` (výplň podle světa) a vzorce `v-<id>`
  (vzorec vzniklý z jedné praktiky sdílí její ikonu). Při načtení přepíšou pole `icon` v datech;
  když ikona chybí, zůstane emoji. Emoji u událostí, milníků, oblastí práce a lidí se nevykreslují.
- `js/fx.js` – oživení rozhraní: živé ukazatele, kotel s mixem praktik, graf průběhu projektu
- `js/i18n.js` – jazyky: volba jazyka, funkce `tr()` pro texty rozhraní a sloučení přeloženého obsahu do dat
- `js/lang/en.js` – anglický překlad, generovaný z `i18n/en/` (neupravovat ručně)
- `i18n/`, `tools/i18n-*.mjs` – zdrojové překlady a nástroje (viz `i18n/README.md`)
- `js/career.js` – kariéra a odznaky: hodnosti (`RANKS`), odznaky (`BADGES`), historie her a Životopis
- `js/share.js` – kód postupu: přenos postupu mezi zařízeními a obrazovka Kontrola postupu pro učitele
- `js/qr.js` – vlastní generátor QR kódů (kód postupu jako QR na obrazovce)
- `js/vendor/jsQR.js` – knihovna [jsQR](https://github.com/cozmo/jsQR) 1.4.0 (licence Apache 2.0) pro čtení QR
  z kamery tam, kde to prohlížeč sám neumí; načítá se až při otevření čtečky
- `js/game.js` – herní logika, vykreslování a ukládání rozehrané hry

### Jak přidat obsah

- **Novou událost do scénáře** přidej do `events` daného scénáře v `SCENARIOS`.
- **Obecnou událost** přidej do `GENERIC_EVENTS` a v `approaches` uveď typy projektů, kde může nastat.
  V textu můžeš použít zástupné symboly, které se nahradí výrazy ze scénáře: `{launch}`,
  `{predShort}`, `{agileShort}`, `{users}`, `{usersGen}`, `{sponsor}`, `{poGood}`, `{committee}`.
- **Nový scénář** zkopíruj podle existujícího stejného typu. Každý potřebuje `approach`
  (`hybrid` / `pred` / `agile`), `terms`, `context` (štítky z `CONTEXT_TAGS`), neutrální `scope`
  (neprozrazuje typ), 8 `workstreams`, `backlog`, 3 `milestones` a aspoň 3 vlastní `events`.
  - hybridní: `predWorld`, `agileWorld`, jedna položka s `needsMilestone: true`, milníky
    `dependency`, `schedule`, `launch`;
  - prediktivní: `approachText`, `buffer` (rezerva ve dnech), `gateAfter`, vlastní `gate`
    a `phases` – etapy s `days` (délka), `crew` (lidé na den), `milestone` a `tasks`
    (`days`, `people`, skutečné `deps` a nápověda `note`; hráč závislosti odvozuje z popisu);
  - agilní: `approachText`, `targetValue`, položky s `value` (odhad) a `actual` (skutečnost),
    `reveals` + `discoveries` pro nové podněty, milníky `traction` s `target`, vlastní `gate`;
  - volitelně `baseCapacity` (kapacita týmu za období).
  - `stars`: `at` (body na ★, ★★, ★★★), `ko` a `top` – seznamy podmínek s `text` a jedním z typů
    `ms` (milník splněn), `allMs`, `metric` + `min`, `buffer` (rezerva aspoň), `sustain` (rok poté aspoň),
    `stake` (nejméně spokojený stakeholder aspoň).
  - náročná úroveň: `level: 'hard'`, `hiddenContext`, `gateAfter`, `shift` (změna kontextu: `text`, `needs` –
    praktiky, které adaptaci splní, `penalty`, volitelně `devalue`, `addItems`, `capacityLoss`,
    `delayIfNot`) a `followups` (navazující události, na které odkazuje volba
    `later: { after, event }`, s `unresolved` pro dozvuky po projektu). Agilní náročný projekt umí `burn`
    a `revenueDiv` (odpočet peněz a tržby), `experimentsPerSprint`. Prediktivní náročný projekt umí etapy
    jako výluky (`window: true`), více profesí (`crew: { obecne, svarec, jerab }`, `skill` u úkolu),
    inspekční dny (`holdDay`) a hrubé odhady (`rough`). Hybridní náročný projekt umí milníky `integration`
    (`requires`) a fatální start (`launch` s `fatal: true`).
  - velmi obtížná úroveň: `level: 'insane'`, `stakeholders` (`wants`, `start`, `quit`, `epilogBad`, `joins`),
    `areas` a `team` (lidé s `knows`, `fatigue`), položky backlogu s `area`, `owner`, `ops` (rutina)
    a `handover` (předání do provozu), `eventSlots` (pro každé období seznam možných událostí),
    `workstreams` s odpovědí `ops`, `startMetrics`, `sprints`. Převzatý projekt: `takeover`
    (`mix`, `symptoms`, `distractors`, `removeBonus`, `lesson`, `diagLesson`). Víc změn kontextu:
    `shifts` (každá s `after`, volitelně `approach`, `context`, `addStakeholders`, `team`, `maxAdds`;
    `needs` může být seznam skupin praktik, z každé aspoň jedna). Volby navíc umí `stake`
    (změny spokojenosti stakeholderů) a `team` (`fatigue`, `teach`, `leave`, `join`).

Každá volba má `rating` (`best` / `ok` / `bad`), `effects` na ukazatele a volitelně
`capacityMod` (změna kapacity příštího období), `dropScope` (vyřazení položek MoSCoW kategorie),
`needs` (id praktiky, bez které je volba zamčená), `addItems` (nová práce), `verify`
(ověří hodnotu položek) nebo `delay` (dny zpoždění etapy v prediktivním projektu).

- **Novou praktiku** přidej do `PRACTICES`: `cost` (režie), `effects` (jednorázově), `useIn`
  (typy projektů, kde má smysl), `trapIn` (kde je pastí), volitelně `perSprint`, `capacity`,
  `softens`, `bufferBonus`, `planning`, `fits` (štítky z `CONTEXT_TAGS`).
  Synergie a konflikty s jinými kartami zapiš do `PRACTICE_PAIRS`, základy dobrého mixu
  pro každý typ projektu do `ESSENTIALS`.
- **Nový vzorec / antivzorec** přidej do `PATTERNS`: `approaches`, podmínka `when(c)` (např.
  `c => c.has('scrum') && !c.has('po')`), okamžik odhalení `reveal` (číslo období, `'m1'`,
  `'gate'` nebo `'soften'`), účinky `perSprint` / `once`, krátký příběh `story` a texty `k`, `f`, `m`, `d`.

## Postup hráče

Rekordy, hvězdy, objevené vzorce v atlasu, historie her, získané odznaky a rozehraná hra se ukládají
do `localStorage` prohlížeče.
Tlačítko **Smazat veškerý postup** dole na úvodní obrazovce (po potvrzení) smaže všechny tyto klíče,
takže se znovu zamknou i vyšší úrovně. Jiná data v prohlížeči nechá být.

## Kariéra a odznaky

Tlačítko **Kariéra** otevře Životopis: současnou pozici, co hráči chybí do povýšení, odehrané projekty
a vitrínu odznaků. Na konci hry se ukáže povýšení a nově získané odznaky.

- **Hodnosti** (Praktikant → Junior PM → Projektový manažer → Senior PM → Programový manažer →
  Ředitel PMO → Mistr projektové alchymie) se počítají z uložených hvězd, odemčených úrovní a atlasu, takže se
  dopočítají i dřívějšímu postupu. Každá hodnost vyžaduje i všechny předchozí.
- **Odznaky** (20 v pěti kategoriích) odměňují dobré řízení: mistrovství, poznání, styl řízení, lidé
  a udržitelnost a tři skryté. Odznaky s `global: true` se ověří kdykoli z uloženého postupu,
  ostatní na konci hry ze stavu hry. Každý má nápovědu, jak ho získat, a poučení.
- **Historie** ukládá posledních 50 her (projekt, skóre, hvězdy a příznaky pro odznaky napříč hrami).

## Jazyky

Hra je česky a anglicky. Jazyk se volí tlačítkem **EN / CS** v horní liště. Hra si volbu zapamatuje
a bez volby se řídí jazykem prohlížeče. Anglická verze má i vlastní adresu `/en/`, jinak jde jazyk
vynutit parametrem `?lang=en`.

- **Rozhraní:** texty v kódu procházejí funkcí `tr('český text', { parametry })`. Čeština je přímo
  v kódu, anglické překlady jsou ve slovníku `i18n/en/ui.json`.
- **Obsah:** projekty, praktiky, vzorce, události a slovníček se překládají v souborech `i18n/en/*.json`.
  Ty kopírují strukturu dat a obsahují jen texty, čísla a logika zůstávají v `js/data*.js`.
- **Postup po změně textů:**
  1. `node tools/i18n-extract.mjs` doplní českou kostru a založí chybějící překlady.
  2. Přeložit nové texty v `i18n/en/`.
  3. `node tools/i18n-check.mjs en` a `node tools/i18n-ui-check.mjs` ověří úplnost.
  4. `node tools/i18n-build.mjs en` sestaví `js/lang/en.js`.
- Chybí-li překlad, zobrazí se český text, takže hra nikdy nespadne.

## Přenos postupu a kontrola pro učitele

Postup je uložený jen v prohlížeči. Mezi zařízeními ho přenese **kód postupu** a stejný kód slouží
učiteli ke kontrole. Vše běží v prohlížeči, bez serveru a bez účtů.

- **Hráč:** na úvodní obrazovce **Přenést nebo sdílet postup** → vyplní jméno → **Vytvořit kód**.
  Kód (začíná `PA1-`) nebo odkaz s kódem pošle učiteli, nebo ho v jiném zařízení vloží do záložky
  **Nahrát kód**. Postup se tam **sloučí** s místním: zůstanou vyšší rekordy a hvězdy, atlas a odznaky
  se sjednotí, historie her se spojí. Rozehraný projekt se nepřenáší.
- **Učitel:** nenápadný odkaz **Pro učitele** úplně dole na úvodní obrazovce otevře Kontrolu postupu
  (tlačítko „Přidat do kontroly postupu“ u náhledu kódu se pak ukazuje jen v tomto prohlížeči). Vloží kódy nebo odkazy od
  studentů (klidně celý text e-mailů, kódy se v něm najdou) a vidí tabulku třídy: pozici, hvězdy,
  dohrané projekty, odznaky, vzorce, poslední hru a u každého projektu nejlepší hvězdy a body. Detail
  ukáže historii her. V **Zadání cvičení** nastaví, kolik projektů které úrovně mají studenti
  dohrát (např. 1 základní a 1 náročný) a na kolik hvězd. Zaškrtnutím jde počítat jen hry odehrané
  od zvoleného data. Tabulka u každého ukáže splněno, nebo nesplněno, a rozpis po úrovních. Tabulku jde stáhnout
  jako CSV. Seznam studentů zůstává jen v prohlížeči učitele (`projektova-alchymie-trida`).
- **QR kód:** vytvořený kód jde zobrazit jako QR (**Zobrazit QR kód**) a v druhém zařízení načíst
  fotoaparátem (**Nahrát kód → Naskenovat QR kód**, učitel má stejné tlačítko v Kontrole postupu a může
  skenovat studenty jednoho po druhém). Po naskenování ve hře se postup rovnou sloučí; odkaz z QR
  (běžný fotoaparát) nejdřív ukáže náhled s tlačítkem ke sloučení. Na webu QR obsahuje odkaz, takže ho přečte i běžný fotoaparát
  telefonu. Obraz z kamery se zpracuje jen v prohlížeči. Kamera funguje jen na zabezpečené adrese
  (https nebo localhost). Kód s velkým postupem dá hustý QR, který musí zabrat většinu obrazu.
- **Co kód obsahuje:** jméno, čas vytvoření, rekordy a hvězdy projektů, atlas, odznaky a historii
  posledních 50 her (projekt, čas, body, hvězdy, selhání). Je zkomprimovaný a má kontrolní součet,
  takže překlep nebo ruční úprava ho rozbije. Při čtení se z něj berou jen známá id a čísla.
- **Omezení:** kontrolní součet není podpis. Kdo si přečte `js/share.js`, kód postupu vyrobit dokáže.
  Tabulka aspoň označí studenty se shodnými hrami (stejný projekt ve stejné milisekundě), tedy
  přeposlaný nebo sloučený cizí kód. Kde na výsledku záleží, je potřeba ověřování na serveru.

## Hraní bez internetu

- **Instalace jako aplikace (PWA):** v Chromu a Edge ikonou instalace v adresním řádku nebo tlačítkem
  **Nainstalovat aplikaci** na úvodní obrazovce, na Androidu z nabídky prohlížeče, na iPhonu a iPadu
  v Safari přes Sdílet → Přidat na plochu, v Safari na Macu přes Soubor → Přidat do Docku. Hra se pak
  otevírá ve vlastním okně a běží i offline.
- **Jak offline režim funguje:** `sw.js` při první návštěvě uloží všechny soubory hry do mezipaměti.
  Online se vždy načítá nejnovější verze ze sítě, bez sítě (nebo když síť neodpoví do 4 s) se použije
  uložená kopie. Po přidání nebo odebrání souboru hry je potřeba upravit seznam `OFFLINE_FILES`
  a zvýšit `VERSION` v `sw.js`.
- **ZIP ke stažení:** `tools/build-zip.sh` sestaví `dist/projektova-alchymie.zip` jen se soubory hry
  a krátkým návodem `CTI-ME.txt`. Skript zároveň ověří, že `OFFLINE_FILES` v `sw.js` odpovídá
  souborům hry. ZIP se přikládá k vydání na GitHubu, odkaz ve hře vede na poslední vydání.
  Rozbalená hra se spouští otevřením `index.html` (anglicky `en/index.html`), postup se ukládá
  v prohlížeči, ve kterém se hraje.

