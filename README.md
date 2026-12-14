# Sessions 1.0

Een Nederlandstalige mobiele webapp met één lokaal profiel per browseropslag, een persoonlijk dagboek en 17 spellen. De twee spelmenu’s bevatten elk negen vermeldingen. Higher or Lower gebruikt in beide menu’s dezelfde code. Groepen spelen samen op één telefoon. Er is geen spelersaccount nodig.

## Eerst proberen op je computer

1. Pak de zip uit. Open de map met `index.html`.
2. Klik in Windows Verkenner op de adresbalk, typ `cmd` en druk op Enter.
3. Start met Python 3 via `py -m http.server 8000 --bind 127.0.0.1`. Op macOS of Linux werkt `python3 -m http.server 8000 --bind 127.0.0.1` vanuit die map.
4. Open [http://localhost:8000/](http://localhost:8000/) in een moderne browser. Stop de server met Ctrl+C.

Rechtstreeks dubbelklikken op het HTML-bestand werkt niet voor modules en de service worker. De app heeft geen bouwstap, npm-installatie of eigen backend nodig. Voor gebruik op een telefoon is een HTTPS-adres zoals GitHub Pages het eenvoudigst.

## Gratis publiceren op GitHub Pages

Je hebt als uitgever een gratis GitHub-account nodig. Alle appbestanden in een openbare repository zijn voor iedereen zichtbaar. Controleer vooraf of je het logo en de naam publiek mag gebruiken. Plaats nooit persoonlijke foto's, back-ups, pincodegegevens of tokens in de repository.

1. Meld je aan op [GitHub](https://github.com/) en kies **New repository**. Gebruik bijvoorbeeld de naam `sessions`, kies **Public** en klik op **Create repository**.
2. Kies bij een lege repository **uploading an existing file**. Bij een bestaande repository kies je **Add file → Upload files**.
3. Sleep de **inhoud** van de uitgepakte map naar het uploadvenster. Zorg dat `index.html`, `sw.js`, de JavaScript-modules, de PNG’s, `style.css` en `app.webmanifest` direct in de hoofdmap staan. Upload geen zip en plaats er geen extra map omheen. De lege `.nojekyll` mag mee. De tests en documentatie zijn optioneel voor hosting.
4. Kies **Commit changes** op de branch `main`. Open **Settings → Pages**.
5. Kies onder **Build and deployment** bij **Source** voor **Deploy from a branch**. Kies **main**, **/(root)** en **Save**.
6. Wacht tot de publicatie onder **Actions** is voltooid. Ga terug naar **Settings → Pages** en open **Visit site**. Bij bovenstaande naam is het adres normaal `https://GEBRUIKERSNAAM.github.io/sessions/`. Deel de website-URL met de afsluitende slash.
7. Zie je een 404, controleer de branch, de hoofdmap, de exacte hoofdletters en de laatste Pages-run. Controleer bij een blanco pagina of alle modules naast `index.html` staan.

[Officiële uitleg van GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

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

Zie [TESTRESULTATEN.md](TESTRESULTATEN.md) voor de uitgevoerde controles, spelkeuzes, herkomst en resterende toesteltests.

## Wijzigingen in 1.0

Eerste versie met Clean Focus, de lokale tracker, kalender, fotodagboek, spelbibliotheek, Daily Challenge, favorieten, profiel, pincode, audio en overdraagbare back-ups. Er is geen openbare website aangemaakt bij deze levering.
