# Sessions 1.0

[Kwaliteitscontrole en screenshots](KWALITEITSCONTROLE.md)

Een Nederlandstalige mobiele webapp met één lokaal profiel per browseropslag, een persoonlijk dagboek en 17 spellen. De twee spelmenu’s bevatten elk negen vermeldingen. Higher or Lower gebruikt in beide menu’s dezelfde code. Groepen spelen samen op één telefoon. Er is geen spelersaccount nodig.

**Testversie voor beoordeling.** Laat de ontwikkelrepository privé en Pages uitgeschakeld. De oorspronkelijke release staat in `db066ba`. Zie de [checklist voor iPhone en Android](TOESTELTESTS.md) voor de praktijkproef.

## Eerst proberen op je computer

1. Pak de zip uit. Open de map met `index.html`.
2. Klik in Windows Verkenner op de adresbalk, typ `cmd` en druk op Enter.
3. Start met Python 3 via `py -m http.server 3000 --bind 127.0.0.1`. Op macOS of Linux werkt `python3 -m http.server 3000 --bind 127.0.0.1` vanuit die map.
4. Open [http://localhost:3000/](http://localhost:3000/) in een moderne browser. Stop de server met Ctrl+C.

Rechtstreeks dubbelklikken op het HTML-bestand werkt niet voor modules en de service worker. De app heeft geen bouwstap, npm-installatie of eigen backend nodig. Voor gebruik op een telefoon is een HTTPS-adres zoals GitHub Pages het eenvoudigst.

## GitHub Pages voorbereiden voor een latere publicatie

Deze stappen zijn bedoeld voor het moment waarop de eigenaar expliciet tot publicatie besluit. Voor de huidige privéreview is geen Pages-configuratie nodig. Een privérepository garandeert geen besloten website. De gratis route bij GitHub Free gebruikt een openbare bronrepository. Maak de ontwikkelrepository daarvoor niet openbaar.

1. Controleer de [voorwaarden van GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), de rechten op de naam en het logo en de resultaten op fysieke toestellen. Ga verder zodra broncode en bestanden openbaar mogen worden.
2. Maak voor een latere publicatie vanuit een gecontroleerde Git-checkout een pakket met uitsluitend de benodigde bestanden. Controleer eerst de commit met `git log -1 --oneline`. Gebruik in Bash `git archive --format=zip -o ../Sessions-statisch.zip HEAD -- .nojekyll index.html app.webmanifest style.css '*.js' 180.png 192.png 512.png mask.png`. Controleer met `unzip -l ../Sessions-statisch.zip` of .nojekyll aanwezig is. Houd het volledige bronarchief met tests en screenshots privé.
3. Gebruik voor de gratis route een afzonderlijke, lege publicatierepository. Kopieer uitsluitend de statische bestanden van een goedgekeurde commit. Houd persoonlijke foto’s, exports, lokale testdata, geschiedenis van de ontwikkelrepository en toegangssleutels privé.
4. Plaats `index.html`, `app.webmanifest`, `style.css`, `sw.js`, alle JavaScript-modules uit de hoofdmap, `180.png`, `192.png`, `512.png`, `mask.png` en het lege bestand `.nojekyll` in de hoofdmap van de publicatiebranch. Een bestand dat met een punt begint kan in de bestandskiezer verborgen zijn. Publiceer losse bestanden met exact dezelfde namen en hoofdletters. Bundel de release in één commit.
4. Open in de **publicatierepository** onder **Settings → Pages → Build and deployment** de optie **Deploy from a branch**. Kies de publicatiebranch en **/(root)** en bevestig met **Save**. Controleer **Actions** en de HTTPS-instelling. Raadpleeg zo nodig [GitHubs publicatiehandleiding](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
6. Gebruik het echte adres uit **Visit site**, inclusief de afsluitende slash. Een projectpagina heeft doorgaans de vorm `https://GEBRUIKER.github.io/PROJECT/`. Controleer in de browser dat geen script, icoon, manifest of service worker een 404 geeft. Relatieve URL’s moeten allemaal onder het projectpad blijven.
7. Installeer op een testtoestel, controleer de gegevens na een proefupdate en open de app in vliegtuigmodus. Behoud voortaan dezelfde host en hetzelfde pad. Andere pagina’s op dezelfde host kunnen dezelfde browseropslag benaderen. Kies een vertrouwde, zo mogelijk eigen origin en publiceer daar geen ongecontroleerde scripts.
8. Voor terugdraaien zet je de laatste werkende statische bestanden in een nieuwe commit met een **nieuwe** cacheversie. Controleer eerst of de oudere code het huidige gegevensformaat kan lezen. Wis de database niet.

Voor besloten telefoontests volstaat een vertrouwde HTTPS-testhost met afgeschermde toegang. Test eerst met fictieve gegevens. Een lokale HTTP-server op het IP-adres van de computer volstaat doorgaans niet voor service workers op de telefoon.

## Installeren en offline controleren

- **Android** — Open de website in Chrome. Tik op ⋮ en kies **Installeren en snelkoppeling maken → Installeren** of **Toevoegen aan startscherm → Installeren**, afhankelijk van je versie. [Chrome-hulp](https://support.google.com/chrome/answer/9658361?hl=nl&co=GENIE.Platform%3DAndroid)
- **iPhone** — Open de website in Safari. Gebruik de deelknop en kies **Zet op beginscherm**. Schakel **Open als webapp** in als je die optie ziet. Tik op **Voeg toe**. [Apple-hulp](https://support.apple.com/nl-nl/guide/iphone/iphea86e5236/ios)
- Start eerst vanaf het nieuwe icoon met internet. Ga naar **Profiel → Updateoverzicht** en wacht op de bevestiging dat de offline bestanden zijn geïnstalleerd. Sluit de app, zet vliegtuigmodus aan, zet wifi uit en open opnieuw. Probeer ook een foto en een spel.
- Begin met registreren in de geïnstalleerde app. Een browser en een beginschermapp kunnen eigen opslag gebruiken. Gebruik zo nodig de export en import om gegevens over te brengen.

## Werken met Sessions

**Profiel** bevat de naam, avatar, vrienden, groepen, spelvoorkeuren, muziek, effecten en trillen. Maak eerst vrienden aan, vink daarna de namen aan om een groep te bewaren. Een profielwijziging geldt alleen lokaal. De ster naast een spel zet het op Home. Feedback wordt alleen naar het klembord gekopieerd.

**Toevoegen** is uitsluitend voor gebeurtenissen die vandaag al hebben plaatsgevonden. Voor Mix zijn beide gramvelden optioneel en per eenheid. De tracker telt alleen bekende gewichten mee en meldt ontbrekende hoeveelheden. Elke registratie houdt de oorspronkelijke lokale datum en tijd. De drie eenheden blijven apart. Gebruik **Tracker → Corrigeren** om vandaag te wijzigen of verwijderen. Verwijder een foto afzonderlijk door die te openen. Een nieuwe foto bij een correctie laat de oude als losse dagfoto staan.

**Tracker** toont aantallen in de volgorde Jonko, L’oe en Bong. Selecteer een datum voor de tijdlijn. Sla vrienden en notitie expliciet op. Statistieken lopen vanaf maandag, de eerste van de maand of 1 januari tot en met de gekozen dag. All Time loopt vanaf de oudste opgeslagen dag tot vandaag, inclusief lege tussenliggende dagen.

**Spellen** houden scores, Jilla’s, records en vrijgespeelde kleuren volledig gescheiden van het dagboek. Spellen schrijven uitsluitend spelinformatie. Bij Guess the Number en Don’t Laugh staat alleen basisactiviteit in de kalender. Rond een spel af om de uitslag te bewaren. Een geforceerd afgesloten sessie wordt niet hervat. Vragen, opdrachten, geluiden en muziek werken lokaal. Mobiele browsers kunnen trillen, audio of camera-invoer beperken.

## Back-up, privacy en herstel

Ga naar **Profiel → Privacy en back-up → Back-up exporteren**. Bewaar het JSON-bestand op een privéplek. Controleer voor een toestelwissel of de kopie op een tweede installatie kan worden teruggezet. Kies daar **Back-up importeren** en controleer de getoonde aantallen voordat je bevestigt. Import vervangt de volledige huidige inhoud, inclusief profiel en eventuele pincode. Maak vooraf ook van de doelinstallatie een export.

De pincode is een schermslot. Het bestand en de browserdatabase zijn niet versleuteld. De controlewaarde in de export helpt beschadiging te herkennen en bewijst geen herkomst. Importeer alleen vertrouwde eigen bestanden. Er is geen extern herstel van een vergeten code. Houd een bruikbare kopie en bewaar de code apart.

Registraties en afbeeldingen blijven in IndexedDB. Foto’s worden opnieuw opgeslagen als JPEG, met een lange zijde van maximaal 1920 pixels en aparte miniaturen. Bewaar originelen zelf. Vrije opslag, geheugengebruik en de browser begrenzen aantallen en back-upgrootte. Privénavigatie, sitegegevens wissen, opslagdruk en het verwijderen van een app kunnen lokale data laten verdwijnen. Werk bij voorkeur in één venster. Een conflicterende wijziging in een tweede tabblad wordt geweigerd. De host ontvangt gewone verzoeken voor de websitebestanden. Sessions verstuurt geen journaalinhoud en gebruikt geen analytics.

## Onderhoud en updates

- Bewaar dezelfde HTTPS-host en hetzelfde pad. Exporteer eerst. Wijzig bij elke release de versie achter `cache = prefix +` in `sw.js`. Voeg nieuwe runtimebestanden ook toe aan de lijst `files`. Werk alle bestanden in dezelfde commit bij.
- Open online, kies **Profiel → Updateoverzicht → Controleer op updates**, sluit alle vensters van Sessions en open opnieuw. De nieuwe service worker neemt over na het sluiten van de oude clients. Alleen oude applicatiecaches met dezelfde scope worden verwijderd.
- De database heeft schema 1. Implementeer bij een toekomstig schema eerst een migratie en bijbehorende importtests. Verwijder de database nooit tijdens een update.
- De runtime gebruikt recente browserfuncties zoals JavaScript-modules, IndexedDB, Web Crypto, structuredClone, dialog, Canvas, Web Audio en service workers. Gebruik een actuele browser.

## Wegwijzer in de code

| Bestand | Verantwoordelijkheid |
| --- | --- |
| index.html, style.css, glyphs.js | Mobiele weergave, navigatiestijl, speliconen en beweging |
| core.js | Opslag, transacties, UI-hulpfuncties, geluid en jazzpatroon |
| app.js, backup.js | Dagboek, kalender, foto’s, profiel, schermslot en JSON-overdracht |
| games.js | Spelkeuze, instellingen, actieve tijd, uitslag en records |
| group.js, arcade.js | Groepsregels en interactieve solospellen |
| content.js, bank.js, quiz.js | Regels, lokale vragenbank, opdrachten, quiz en datumselectie |
| app.webmanifest, sw.js | Installatie, subpad en offline cache |
| tests/ | Herhaalbare controles zonder echte gebruikersgegevens |

Zie [de actuele kwaliteitscontrole](KWALITEITSCONTROLE.md) voor de testresultaten en beperkingen. [Het oorspronkelijke verslag](TESTRESULTATEN.md) beschrijft de eerdere versie.

## Wijzigingen in 1.0

De besloten testversie gebruikt cache 1.0.3 en gegevensschema 1. De vragenbank en dagselectie zijn aangepast. Vergelijk Daily Challenge alleen tussen installaties met dezelfde versie. Bestaande records en back-ups blijven behouden.

Eerste versie met Clean Focus, de lokale tracker, kalender, fotodagboek, spelbibliotheek, Daily Challenge, favorieten, profiel, pincode, audio en overdraagbare back-ups. Er is geen openbare website aangemaakt bij deze levering.
