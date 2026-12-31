# Jurnal Meditații

*[English](README.md) · Română*

Scris cu AI, folosind Claude-Code

Jurnal pentru meditații de matematică: elevi, ședințe, notițe cu formule LaTeX, construcții geometrice, unelte de trigonometrie și o paletă completă de simboluri matematice.

Rulează în browser și ca aplicație desktop pentru Windows și Linux ([Tauri](https://tauri.app)).

## Descărcare

Installerele sunt pe pagina [Releases](https://github.com/CristianVita/math-journal/releases/latest):

- **Windows:** `…_x64-setup.exe` (sau `.msi`)
- **Windows, fără instalare:** `…_x64-portable.exe` — îl pornești direct (are nevoie de WebView2, inclus în Windows 11 și în Windows 10 actualizat)
- **Linux:** `.AppImage` (orice distribuție), `.deb` (Ubuntu/Debian), `.rpm` (Fedora)

Installerul de Windows nu e semnat digital. Dacă apare SmartScreen, apasă „Mai multe informații” → „Rulează oricum”.

## Ce face

**Jurnal**
- Elevi cu clasă, obiectiv (Evaluare Națională, Bac M1/M2, olimpiadă…), contact și observații
- Ședințe datate: durată, subiecte, evaluare 1–5, notițe, temă (bifată când e făcută), desene atașate
- Plăți: preț pe ședință la elev, sumă și bifa „Plătit” la fiecare ședință și totalul de încasat; „Încasări pe lună” arată pentru fiecare lună ședințele, sumele și cine mai are de plătit
- Google Calendar: la programarea unei ședințe se deschide un eveniment gata completat; apeși „Salvează” acolo (aplicația nu se leagă la cont)
- Poze la temă: din fișier sau lipite cu Ctrl+V, păstrate în backup; „Text din poză” ajută ca textul să fie scris de chatul gratuit claude.ai și pus în căsuța de temă
- Fișele folosite la o ședință se păstrează la elev (automat, la export în PDF sau Word); „Deschide” o pune înapoi pe pagina Fișe
- Ședința nouă arată tema de data trecută, de bifat ca făcută, parțial sau nefăcută; mesajul pentru părinte spune cum a ieșit
- Fișe: bifezi cu „✗ Greșit” ce a greșit elevul, apoi „Fișă din greșeli” face o fișă nouă cu aceleași tipuri de exerciții și alte numere; „↩ Fișa de dinainte” te întoarce la fișa din care s-a făcut
- Fișe: la final, pe pagini separate, pui rezolvările, doar răspunsurile (făcute din exercițiile de pe fișă) sau nimic
- Fișe: „✍️ În Caiet” pune un exercițiu, cu formulele și figura lui, pe o pagină goală de Caiet, ca să-l rezolvați acolo; cu Cursorul, tragi de mânerul din colț ca să-l mărești sau să-l micșorezi
- Fișe: căutare în lista de tipuri de exerciții, iar tipurile folosite recent sunt sus în listă
- Un elev poate avea mai multe obiective
- Mesaj pentru părinte: gata de trimis după ultima ședință (ziua, subiectele, cum a mers, tema) sau pentru o lună, cu expresiile pe care le bifezi; îl copiezi și îl lipești
- Programări: „Programează” alege data și ora; următoarele apar deasupra elevilor și se numără abia după ce au avut loc
- Notițe în Markdown cu formule: `$...$` în rând, `$$...$$` separat (randate cu KaTeX), cu previzualizare live
- Statistici per elev: număr de ședințe, ore, procent teme făcute, evaluare medie; filtrare după subiect
- Salvare automată locală (IndexedDB); backup / restaurare în fișier JSON
- **Backup automat** în aplicația de desktop: alegi o dată un folder (de exemplu unul sincronizat cu Google Drive sau OneDrive), iar aplicația pune singură acolo o copie zilnic, săptămânal sau lunar și păstrează ultimele copii; în browser, un memento când ultimul backup e prea vechi

**Plan cu axe** („+ Plan cu axe” în Caiet: o pagină cu axe, pe care o muți și o mărești)
- Punct, segment (cu lungime), dreaptă, semidreaptă, cerc, poligon, poligon regulat cu n laturi
- **Rândul Figuri**, ca în Caiet: triunghiuri, pătrat, dreptunghi, paralelogram, romb, trapeze (isoscel, oarecare, dreptunghic), zmeu, cerc, desenate prin tragere, cu litere la vârfuri (centrul cercului e O, sau O′ când O e luat). Tras de un vârf, figura rămâne de tipul ei: trapezul își păstrează bazele paralele, iar cel isoscel rămâne isoscel, paralelogramul rămâne paralelogram, pătratul pătrat
- **Unghiul dintre două linii**, cu măsura afișată (grade sau radiani) și marcaj automat de unghi drept; măsurile de la același vârf nu se suprapun; la muchii necoplanare ale unui corp, unghiul e desenat într-un capăt, cu paralela punctată la cealaltă, și are cel mult 90°
- **Construiește un unghi** din trei puncte (al doilea este vârful), cu măsura exactă și lungimile exacte ale laturilor scrise într-un dialog
- **Arce și sectoare de cerc**, cu gradele afișate din 1° în 1°; cu bifa **Arată măsura** gradele rămân scrise pe plan
- Dialogurile păstrează ce ai scris când o valoare e greșită și spun ce trebuie corectat
- Desenezi un punct, o dreaptă sau un cerc după coordonate sau ecuație: alegi ce desenezi, apoi scrii sub un exemplu (A(2, -3), y = 2x + 1, (x - 1)^2 + (y + 2)^2 = 9)
- Mijloc, intersecție (și între laturi de poligon sau muchii de corp), **perpendiculara dintr-un punct până la picior** (cu distanța și cu prelungire punctată, dacă piciorul iese din segment), **mediatoare**, paralele și perpendiculare de lungime aleasă, **bisectoare** până la latura opusă sau de lungime aleasă
- Perpendiculara și paralela au **previzualizare** înainte de clic, iar un clic pe un loc liber creează punctul
- Punctele noi **se lipesc de linii, cercuri și intersecții**, cu previzualizare înainte de click; punctele lipite rămân pe linie și se plimbă de-a lungul ei
- **Selectezi o figură întreagă** și o muți, o scalezi sau o rotești (în jurul centrului sau al oricărui vârf), cu mânere sau cu valori exacte
- Construcțiile sunt dependente: muți un punct și tot ce e construit pe el se actualizează
- Text și formule LaTeX pe plan, desen liber (mouse / stylus), graficul oricărei funcții f(x)
- Grilă, axe, aliniere la grilă, zoom (rotița), mutarea planului (unealta mână, click dreapta sau Space + trage), anulare/refacere, export PNG/SVG
- Pagina curentă din Caiet (plan sau foaie) se salvează direct într-o ședință din jurnal
- **Instrumente de desen:** riglă, echer, raportor și compas, care se lipesc între ele pentru a trasa drepte paralele; o linie dreaptă trasă pe lângă ele devine un segment adevărat, pe care se poate construi
- Ștergerea unui poligon ia și segmentele create din laturile lui; un vârf comun mai multor unghiuri are litera în afara tuturor

**Corpuri 3D** (pe plan și pe foile Caietului)
- Cub, paralelipiped, prisme triunghiulară, patrulateră și hexagonală, cilindru, con, sferă, tetraedru regulat, piramide triunghiulară, patrulateră și hexagonală, trunchiuri de piramidă (triunghiulară, patrulateră, hexagonală) și trunchiul de con, cu muchiile ascunse punctate
- Modele 3D reale: **rotești corpul în spațiu** cu mânerul 3D sau cu glisoarele, iar muchiile ascunse se recalculează; un buton îl rotește singur în jurul axei
- **Vârfuri cu litere** (ABCDA′B′C′D′, V, O, O′), pentru diagonale, raze și înălțimi; punctele noi se prind de muchii și de cercuri și rămân pe ele când corpul se mută sau se rotește
- Mijlocul, perpendiculara, mediatoarea, paralela, bisectoarea și unghiul dintre două linii merg direct pe muchii și sunt **calculate pe corp, nu pe ecran**: unghiul drept al unui cub arată 90° din orice direcție, iar lungimile sunt cele reale
- **Dreptele necoplanare se văd:** unde două linii ale corpului doar par să se taie, cea din spate e întreruptă; cele care se taie cu adevărat rămân continue
- **Segmentele se punctează singure:** o diagonală, o înălțime sau o rază trasată pe corp e punctată cât timp trece prin interior sau stă pe o față din spate, și se schimbă la rotire
- Punctele și literele unui corp sau ale unei figuri se pot ascunde, când desenul e doar o ilustrație
- Ștergerea unui corp ia și ce e desenat în interiorul lui (Ctrl+Z le aduce înapoi)
- **Corpuri lipite**, ca rigla de echer: tragi un corp cu baza lângă o față de aceeași formă a altuia (o piramidă pe o prismă, un con pe un cilindru, un cub lângă alt cub) și se așază singur, la mărimea feței; apoi se mută și se rotesc împreună, iar muchiile ascunse se calculează pentru tot corpul
- **Orice corp în orice corp**, din panou: unde manualul are o poziție exactă se pune direct acolo (sfera înscrisă sau circumscrisă, conul în cilindru sau în trunchiul de con, piramida în prismă sau în trunchi, cilindrul în prisma regulată, prisma în cilindru); altfel apare la jumătate, în mijloc, iar două glisoare îi aleg mărimea și înălțimea; „Potrivește” îl readuce într-o poziție exactă
- **Secțiune paralelă cu baza**, la orice corp: un glisor sau butoanele 1/2, 1/3, 2/3, 1/4, 3/4 aleg înălțimea, iar colțurile secțiunii primesc litere (A′B′C′… sau A″B″C″…, O′), pe care se poate construi; secțiunea rămâne la rotire

**Caiet**
- Scris liber cu pixul, evidențiatorul sau radiera, cu mouse-ul, creionul sau degetul; text scris de la tastatură; pagini și mai multe tipuri de foaie
- **Radiera șterge doar porțiunea pe care treci**, ca una adevărată
- **Scrisul de mână se selectează cu un dreptunghi și se mută oriunde** (Cursorul; Delete îl șterge), iar o figură, o linie sau un text se prind și se trag direct; pagina cu axe se mută cu „Mută planul”
- Liniile trase cu rigla, echerul sau raportorul merg cu uneltele de construcție (mijloc, perpendiculară, paralelă, bisectoare, intersecție, unghi între două linii)
- Mărimea literelor punctelor se alege, de la mici la uriașe
- Rândul Figuri (segment, triunghiuri, patrulatere, zmeu, cerc, elipsă), cu vârfuri cu litere pe care se poate construi; scrii datele problemei (laturi, înălțime, un unghi) și figura ia forma lor, în același loc pe pagină
- Rândul Construcții: toate uneltele planului, separat pe fiecare pagină
- **Culorile din tastatură** (rândul de sus sau tastatura numerică): 1–4 culorile pixului (sau ale uneltei din mână), Shift + 1–4 evidențiatorul, 1–8 culorile construcțiilor, X culoarea de dinainte
- **Unealta „Ecuație”** (tasta Q): scrii o ecuație (sau doar o expresie, de exemplu sqrt6, care doar se aranjează; Enter o pune pe foaie, Shift+Enter trece pe rând nou), tragi un termen peste egal, iar pe rândul următor el apare trecut cu operația opusă (termenul își schimbă semnul, factorul devine numitor, numitorul factor); termenul tras lasă un loc gol și arată noua operație cât îl muți. Merge cu puteri, paranteze, fracții și radicali (scriși √2, sqrt(2), sqrt2 sau rad2). Exponentul unei puteri singure pe partea ei, tras peste egal, pune cealaltă parte sub un radical de același ordin, cu ± la ordin par: din x² = 9 iese x = ±√9
- Instrumentele de desen, care stau deasupra construcțiilor, și corpurile 3D, care **se rotesc în spațiu** ca pe plan
- **Zoom fluid** între 50% și 300%: rotița mouse-ului sau touchpad-ul, Ctrl cu + sau -, Ctrl+0 pentru revenire, sau butoanele. Micșorată, foaia crește cât fereastra, iar ce scrii acolo rămâne de găsit la 100%
- Export în PDF, Word sau PNG
- **⧉ Fereastră nouă:** deschide aplicația într-o a doua fereastră (pe al doilea ecran, de exemplu); Caietul de acolo e separat, deci fiecare ecran are paginile lui, iar celelalte pagini își împart datele
- **☾ Mod întunecat:** un buton în dreapta barei de sus; pe ecran, foaia fișei și figurile devin deschise pe fond închis, iar PDF-ul și Word-ul tipărite rămân albe. Caietul rămâne alb, ca culorile cernelii să fie aceleași pe ecranul partajat, iar literele punctelor, măsurile și explicațiile uneltelor de pe ele rămân închise la culoare și se citesc
- **Iconiță în zona de notificări** (Windows): clic stânga readuce aplicația; meniul de la clic dreapta o afișează, îi ascunde ferestrele sau o închide pe loc, după ce salvează tot (butonul X întreabă în continuare)
- Clic pe litera unui punct și îi schimbi numele, cu orice unealtă în mână (nu Șterge sau Radiera), în Caiet și pe planul cu axe
- Ecuație: tragi un termen de la numărător sub linia de fracție și fracția se desface în fracții cu același numitor

**Fișe de lucru** (clasele V–VIII, până la Evaluarea Națională)
- Exerciții generate de aplicație, pe clasă, tip și nivel (ușor, mediu, greu), fiecare cu rezolvarea scrisă în română: ordinea operațiilor, puteri, fracții, zecimale, procente, proporții, numere întregi, radicali, ecuații și inecuații de gradul I, sisteme, descompuneri în factori, ecuații de gradul II prin descompunere; unghiuri, dreptunghiul, Pitagora, arii de patrulatere, Thales și asemănarea, rapoarte trigonometrice în triunghiul dreptunghic, arii și volume ale corpurilor, distanțe și unghiuri în spațiu (teorema celor trei perpendiculare, unghiul diedru), trunchiuri, sfera și secțiuni paralele cu baza
- **Clasele V–VII în întregime:** împărțirea cu rest, divizibilitate, bazele 10 și 2, pătrate perfecte, compararea puterilor, metodele de rezolvare a problemelor de clasa a V-a (reducerea la unitate, comparația, metoda figurativă, mersul invers, falsa ipoteză); mulțimi, c.m.m.d.c. și c.m.m.m.c., rapoarte și probabilități, ecuații în ℤ și ℚ, triunghiul, drepte paralele și cercul; numere reale, formule de calcul prescurtat, patrulatere, cercul și poligoanele regulate, relații metrice în triunghiul dreptunghic. Clasele a V-a și a VII-a urmează și o culegere, lecție cu lecție (la a VII-a: numere reale, ecuații și sisteme liniare, date, patrulatere și arii, cercul, asemănarea triunghiurilor, relațiile metrice în triunghiul dreptunghic), cu nivelurile după stelele ei; demonstrațiile din culegere apar ca exerciții cu numere
- **Clasa a V-a după trei culegeri**, capitol cu capitol (fracții zecimale și ordinare, unități de măsură, perimetre, arii și volume, drepte și unghiuri, teste recapitulative), cu **exerciții care își desenează singure figura**: axa numerelor, puncte pe dreaptă, unghiuri cu măsurile lor, părți hașurate, diagrame cu bare și circulare, tabele, numărarea segmentelor, triunghiurilor și pătratelor
- **Algebra de clasa a VIII-a după o culegere**, lecție cu lecție: mulțimi și intervale, inecuații, calcul cu litere, formule de calcul prescurtat, descompuneri, fracții algebrice, ecuații de gradul al doilea, funcții (cu diagrame, tabele și grafice), statistică; plus **20 de teste de capitol** ca fișe, cu alte numere de fiecare dată
- **Testele de geometrie de clasa a VIII-a din aceeași culegere**: încă **20 de teste de capitol** (corpuri, paralelism și perpendicularitate, unghiuri și distanțe în spațiu, prisme, piramide și trunchiuri, cilindrul, conul și sfera). Bazele hexagonale sunt desenate ca în manuale, iar piramidele turtite sunt desenate mai înalte. Construcțiile auxiliare apar în rezolvarea exercițiilor revizuite. Figurile iau unghiurile, razele și numele vârfurilor din enunț (piramida SABC are S în vârf). Exerciții noi pentru lecțiile 5.1 și 5.5–5.8 (axiome, poziții și unghiuri în cub, tetraedrul, drepte și plane paralele)
- **Clasa a VIII-a, partea I dintr-o a doua culegere (Clubul matematicienilor), completă:** algebra (intervale și inecuații, numere reale, formule de calcul prescurtat, descompuneri în factori, fracții algebrice), geometria în spațiu (drepte și plane, paralelism, perpendicularitate, proiecții, unghiuri, teorema celor trei perpendiculare, secțiuni și trunchiuri, cu figuri acolo unde le are cartea), testele de capitol și problemele de concurs: cam 1.000 de tipare noi, cu un tip nou pentru fiecare lecție de geometrie
- **Partea a II-a a aceleiași culegeri, completă:** algebra (ecuații de gradul al doilea, funcții, funcția liniară, statistică), geometria în spațiu (arii și volume la prisme, piramide, trunchiuri, cilindru, con și sferă), testele de capitol, fișele de portofoliu, variantele de evaluare sumativă și problemele de concurs: cam 600 de tipare noi
- **Algebra de clasa a VII-a dintr-o a doua culegere (Mate 2000+ Consolidare), capitolul I (radicali și numere reale)**: cam 330 de tipare noi adăugate la tipurile existente pe lecții, după stelele cărții (înțelegere, aplicare, aprofundare, Supermate), cu testele și problemele de olimpiadă
- **Geometria de clasa a VII-a și partea a II-a din aceeași culegere (Mate 2000+ Consolidare):** alte tipare de geometrie și din partea a II-a (ecuații, sisteme, probleme, coordonate, statistică, geometrie și teste), adăugate la tipurile existente pe lecții
- **Clasa a VI-a după culegerea Mate 2000+ Consolidare** (partea I, algebra): mulțimi, divizibilitate (un tip nou: numere prime, numărul divizorilor, proprietățile divizibilității; c.m.m.d.c. și c.m.m.m.c.), rapoarte și proporții (rapoarte, titlul aliajelor, concentrații, scara hărții; procente, T.V.A., dobândă, scumpiri și ieftiniri succesive; proporții, proporții derivate, șiruri de rapoarte egale), proporționalitate și organizarea datelor (mărimi direct și invers proporționale, regula de trei simplă, probabilități; un tip nou pentru organizarea datelor, cu tabele, diagrame cu coloane, bare, linie și circulare și histograme desenate după enunț), în jur de 230 de tipare noi, cu nivelurile după stelele din culegere
- **Geometria de clasa a VI-a din aceeași culegere** (partea I): unghiuri (adiacente, complementare și suplementare, în jurul unui punct, bisectoare), drepte paralele tăiate de o secantă, drepte perpendiculare, distanța de la un punct la o dreaptă, mediatoarea și simetria, cercul (unghi la centru, arce, pozițiile unei drepte și a două cercuri), plus testele recapitulative și problemele de olimpiadă care se pot scrie cu alte numere; în jur de 135 de tipare noi, cele mai multe cu figură desenată după enunț; litera O din figurile cu unghiuri nu stă niciodată pe o linie
- **Clasa a VI-a, partea a II-a a aceleiași culegeri**: numere întregi (ordonare, axa numerelor, operații, puteri, ecuații și inecuații, cu pașii scriși) și numere raționale (fracții, zecimale și periodice, operații, ecuații), în jur de 165 de tipare noi; triunghiul (perimetru, unghiuri, unghiul exterior, inegalități, bisectoare, înălțimi și mediane, triunghiuri congruente, triunghiul dreptunghic, isoscel și echilateral, teorema unghiului de 30°, mediana corespunzătoare ipotenuzei, teorema lui Pitagora), în jur de 100 de tipare cu lungimi întregi, plus problemele de concurs ale capitolului, ca demonstrații la nivelul „concurs” (cu alte litere de fiecare dată), temele de recapitulare finală și testele finale (în jur de 45 de tipare, puse la tipurile existente)
- **Modele de Evaluare Națională** (pagina „Modele E.N.”): **116 teste complete din patru cărți**, între ele toată culegerea Paralela 45 (85 de teste), grupate pe cărți în liste pliabile, fiecare test un pătrățel cu numărul lui (verde când elevul ales l-a rezolvat); toate figurile desenate, cu literele ferite de linii și indicii scriși mic (A₁), și baremul cărții (verificat; puținele greșeli ale cărții sunt corectate și notate), de tipărit cu barem; plus un **model generat**, un test nou de 18 exerciții la fiecare apăsare, din cărți, din tiparele aplicației sau amestecat (exercițiile aplicației de la Subiectele I și II primesc variante a–d când răspunsul e un singur număr), fără exercițiile din cărți primite deja de elevul ales, cu barem
- **Bacalaureat, profilul M1** (clasele IX–XII): Subiectul I (progresii, funcția de gradul al II-lea, trigonometrie, logaritmi și numere complexe, ecuații, combinatorică, geometrie analitică) și Subiectul II (matrice, determinanți și sisteme liniare cu regula lui Cramer; legi de compoziție: element neutru și simetric, ecuații; polinoame: teorema restului, schema lui Horner, relațiile lui Viète)
- Mai multe tipare la fiecare nivel; nivelul greu de la clasele VII–VIII urmează Evaluarea Națională (probleme în mai mulți pași, după teste recapitulative și simulări reale)
- Un nivel **concurs** la fiecare clasă, după probleme de la olimpiada locală și județeană: sume Gauss, resturi, divizibilitate, sume telescopice, fracții ireductibile, radicali dubli, ecuații în numere întregi, minime prin pătrate, inegalități, funcția liniară
- Până la 100 de exerciții odată, **fără niciun exercițiu repetat pe fișă**; un tipar revine abia după ce au fost folosite toate celelalte ale clasei și nivelului
- O bancă cu exercițiile tale, cu formule, pe care le refolosești la orice elev
- **Exerciții dintr-o poză a culegerii**, prin chatul gratuit claude.ai: copiezi instrucțiunile, le dai chatului cu poza (un clic pe „claude.ai” îl deschide în browser), lipești răspunsul; exercițiile se deschid într-o fereastră lată, ca să le verifici cu poza, apoi merg pe fișă
- **Corectezi un exercițiu de pe fișă fără LaTeX** (✎ Modifică): textul se modifică direct, fiecare formulă într-o căsuță în care scrii ca pe un calculator, cu un rând de simboluri pentru mulțimi și geometrie (∈ ∪ ℕ ℝ △ ∢ ∥ ⊥ ≡ …); codul LaTeX rămâne la un clic
- **Din formulă în LaTeX** (pagina „Simboluri”): scrii formula ca pe un calculator; „Copiază” o dă cu semnele de dolar, gata de lipit în notițe sau la temă
- Un exercițiu se poate înlocui cu altul de același fel, muta sau păstra în bancă
- O fișă pe un capitol (de exemplu radicali sau probleme cu situații reale) rămâne pe subiect, cu exerciții din cărți și exerciții noi
- Subpunctele unui exercițiu (a), b), c)…) se scriu unul sub altul
- Fracțiile din rând se scriu mari, ca în cărți; când o formulă se rupe la capăt de rând, semnul operației se scrie din nou pe rândul următor
- Tipărire în PDF sau Word, pe pagini A4: titlu, numele elevului (sau o linie liberă) și data, spațiu de lucru sub fiecare exercițiu, rezolvările pe pagini separate

**Trigonometrie**
- Cercul trigonometric interactiv: sin, cos, tg, ctg cu valori exacte la unghiurile remarcabile
- Grafice `A·f(Bx + C) + D` pentru sin, cos, tg, ctg, funcțiile **trigonometrice inverse** (arcsin, arccos, arctg, arcctg) și **hiperbolice** (sh, ch, th, cth), cu perioadă / domeniu și imagine și asimptotele lor
- Rezolvarea oricărui triunghi (LLL, LUL, ULU, LUU, LLU cu cazul ambiguu): arie, perimetru, R, r, înălțimi, **bisectoare și mediane**; se poate deschide pe tablă
- Convertor grade ↔ radiani, tabel de valori, formule (reducere, sume, unghi dublu, transformări, ecuații, triunghi)

**Calculator de derivate și integrale**
- **Editor vizual de formule** ([MathLive](https://mathlive.io)): tastând `/` apare linie de fracție adevărată, `^` urcă în exponent, iar pe ecrane tactile apare o tastatură matematică; modul text e la un click distanță
- **Derivate pas cu pas:** fiecare regulă aplicată (sumă, produs, cât, funcție compusă, puteri, exponențiale, logaritmi, funcții trigonometrice și inverse), cu formula generală, rezultatul „brut” și cel simplificat; derivate de ordin superior; merge offline
- **Integrale pas cu pas**, cu [SymPy](https://www.sympy.org) rulat în browser prin [Pyodide](https://pyodide.org): substituție, integrare prin părți (inclusiv cazul ciclic), fracții simple, substituții trigonometrice, integrale tabelare — explicate în română, cu `ln|u|` ca la școală
- Integrale definite și improprii, cu detectarea divergenței (ex. `∫₋₁² dx/x²` e divergentă din cauza lui x = 0) și verificare numerică independentă (metoda Simpson)
- Recunoaște primitivele neelementare (ex. `e^(x²)` → erfi) și, unde se poate, demonstrează asta cu algoritmul Risch
- **Verifică răspunsul elevului:** scrii derivata sau primitiva găsită de elev și e comparată cu cea corectă (la integrale: derivata ei trebuie să dea f, deci constanta nu contează)
- Rezultatul și pașii se adaugă cu un click în notițele unei ședințe

Motorul SymPy (~15–20 MB) se descarcă la prima deschidere a tab-ului de integrale, apoi rămâne în cache.

**Simboluri**
- Alfabetul grecesc complet (mici și mari), integrale de toate felurile (simple, duble, triple, curbilinii, de suprafață, închise, definite, improprii, prin părți), analiză, trigonometrie, operații, relații, mulțimi și logică, geometrie și vectori, săgeți, matrici și sisteme
- Căutare după nume; click inserează simbolul în câmpul de notițe activ

## Rulare din cod sursă

```bash
npm install
npm run dev
```

Apoi deschide http://localhost:5173.

> Pe Windows, dacă PowerShell refuză `npm` („running scripts is disabled”), folosește `npm.cmd` în loc de `npm`.

Teste automate (corpurile 3D: vârfuri, muchii ascunse, lungimi și unghiuri reale, drepte necoplanare):

```bash
npm test
```

Build pentru web (fișierele statice ajung în `dist/`):

```bash
npm run build
```

## Aplicația desktop (Windows / Linux)

Aplicația desktop folosește [Tauri 2](https://tauri.app): același cod, într-o fereastră nativă. Datele se păstrează local, în profilul aplicației. Backup-ul și exporturile PNG/SVG deschid fereastra „Salvează ca” a sistemului.

Cerințe: [Rust](https://rustup.rs) și, pe Linux, `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`.

```bash
npm run tauri dev                      # fereastra desktop cu reîncărcare live
npm run tauri build                    # installer pentru sistemul curent
npm run tauri build -- --bundles nsis  # doar installer-ul .exe pentru Windows
```

Installer-ul ajunge în `src-tauri/target/release/bundle/`.

> Pe Windows, ține proiectul în afara folderelor protejate de „Acces controlat la foldere” (Documents, Desktop…), de exemplu în `C:\dev`. Altfel Defender blochează compilarea Rust.

## Publicare automată (GitHub Actions)

- **Web:** `.github/workflows/pages.yml` publică site-ul pe GitHub Pages la fiecare push pe `main`. Trebuie activat o singură dată, din *Settings → Pages → Source: GitHub Actions*.
- **Desktop:** `.github/workflows/release.yml` construiește installerele pentru Windows și Linux la fiecare tag `v*`:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Installerele apar într-un release *draft* pe GitHub. Îl verifici și apoi îl publici.

## Structură

```
src/
  App.tsx              navigare: Jurnal, Caiet, Trigonometrie, Calculator, Simboluri
  db.ts                baza de date locală (Dexie / IndexedDB), backup
  journal/             elevi, listă de ședințe, editorul de ședință
  geometry/            modelul scenei, motorul de construcții, tabla interactivă
  notebook/            pagina Caietului, instrumentele de desen, figurile, corpurile 3D
  export/              export PDF, Word și imagine
  trig/                cercul trigonometric, grafice, rezolvarea triunghiului, formule
  calculus/            motorul de derivate, worker-ul SymPy (integrale), explicarea pașilor, pagina calculatorului
  symbols/             lista de simboluri, paleta, inserarea în text
  components/          randare Markdown + LaTeX, dialoguri
  platform.ts          diferențele web / desktop (salvarea fișierelor)
src-tauri/             aplicația desktop (Tauri): configurare, iconițe, permisiuni
```
