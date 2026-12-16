# Sessions 1.0 · Kwaliteitscontrole voor de toestelproef

**14 van 14 testprogramma’s geslaagd** op 16 december 2026. De app is lokaal onder `/sessions/` getest met Chromium 156.0.8078.79, Playwright 1.62, Python 3.12 en Node 24.22, tijdzone Europe/Amsterdam. De browser emuleerde aanrakingen. Er is geen website gepubliceerd.

[12 screenshots](docs/screenshots) · [Praktijkproef op iPhone en Android](TOESTELTESTS.md) · [Installatie, privacy en latere publicatie](README.md)

## Overdracht en afbakening

Beide ZIP-bestanden zijn volledig uitgelezen en gecontroleerd op archieffouten. Alle 32 bestanden van Sessions-1.0.zip zijn aanwezig. De inhoud kwam overeen met db066ba plus het lege .nojekyll. De zes bestanden uit Sessions-Work-overdracht.zip omvatten de starttekst, het masterplan, de spelselecties, het testplan, het ontwerp en het logo. De oude bron diende uitsluitend als referentie. De 15 commits tot en met b270132 en de eerdere review in 3d2799f zijn behouden.

Het goedgekeurde logo heeft in beide versies SHA-256 `57a4d9621f608d806cdeb5e1a2c2148afa838d5c28250985caed04b1efa2fa15`. De PNG-iconen zijn 180, 192, 512 en 512 pixels (maskable). De app gebruikt het groene linkerontwerp, met de vijf opgegeven kleuren, lijniconen en bladeren. Geen rook, advertenties, accounts, externe fonts of betaalde diensten. De gebruiksgegevens blijven lokaal. De muziek en effecten komen uit Web Audio. Het uitgebreide updatevenster blijft voor versie 1.1.

## Eisen en aangebrachte verbeteringen

| Onderdeel | Wat is gecontroleerd of hersteld | Bewijs en grenzen |
|---|---|---|
| Home en navigatie | Begroeting, profielfoto, Daily en All Time met drie afzonderlijke eenheden, Tracker, RL Games, Solo Arcade, favorieten, recente foto's, Daily Challenge en vaste toevoegknop | Vijf pagina’s op 320 × 640, 390 × 844 en 844 × 390. Geen horizontale overloop. De toevoegknop blijft boven de navigatie. |
| Tracker | Alleen vandaag toevoegen of corrigeren, tijdstip bewaren, dagwisseling, aantallen en optionele gewichten per eenheid, Mix, onbekende gewichten en verwijdering | Invoer met komma en punt, nul, negatief, lege invoer, exponent, fractie en te groot aantal gecontroleerd. Dagwisseling bewaart de historie. |
| Kalender | Dagdetail met vrienden, notities, foto's, tijdlijn en spellog. Gemiddelden en bekende gewichten per dag, week, maand, jaar en All Time | Periodekeuze, totalen en herladen getest. Guess the Number en Don’t Laugh bewaren alleen basisactiviteit. |
| Foto’s | Camera- en galerijvelden, JPEG tot 1920 pixels, miniatuur tot 280 pixels, oude foto behouden bij correctie, byteopslag bij Blob-fouten | Foto via bestandsinvoer, offline herstart, export, import en verwijdering getest. Cameratoegang en HEIC op een telefoon blijven open. |
| Profiel | Naam, avatar, foto, vrienden, groepen, records, geschiedenis, favorieten, Quick Play, niveau en timer | Acht avatars in twee rijen, zichtbare selectie, instellingen na herladen, benoemde groep en teamrecord getest. |
| Privacy | Schermslot, afscherming bij verbergen, export, validatie, bevestiging en atomair herstel met revisiecontrole | 42 afwijkende bestanden geweigerd. Annulering en verouderde import apart getest. Geldige v1-export inclusief foto, PIN, rad en 36 spelvarianten teruggelezen. Het slot versleutelt de data niet. |
| Audio en feedback | Effecten en jazz afzonderlijk regelbaar, trilling optioneel, stil bij achtergrond en Sound Reaction zonder afleidende klanken. Feedback via klembord | Oscillatoren, stilte, volume-instellingen, geweigerde stille Sound Reaction, trilling en kopieerfunctie via browseraanroepen gecontroleerd. Hoorbare kwaliteit en fysieke trilling blijven open. |
| Vormgeving | Uitgelijnde koppen, avatarselectie, herkenbaar spelsymbool, tijdsbalk, eindkaart, matchanimatie, toetsenbordfocus, veilige randen en 16px-invoer | 12 screenshots visueel bekeken. 17 instelschermen × 3 schermformaten getest. Minder beweging ingeschakeld tijdens de spelproeven. |
| Prestaties | Geen doorlopende spelanimatielus op statische kaarten, achtergrondpatroon staat stil tijdens spel, minder tekstupdates in tellers, miniaturen laden op aanvraag, radbitmap wordt hergebruikt | Spelklok onderbroken gedurende een gesimuleerd uur. Volledige Endless-cyclus doorlopen. Geen gemeten winst in batterijduur, geheugen of opstartsnelheid op echte toestellen. |
| Installatie en updates | Relatief manifest, stabiel app-ID, lokale bestanden, .nojekyll, service worker per projectpad en cache 1.0.3. Geen wijziging van databaseschema 1 | Update op lokaal projectpad en offline openen in nieuw tabblad met bestaande invoer geslaagd. Installatie op beginscherm en echte hosting blijven open. |

## Spelcontrole

Beide menu’s hebben negen vermeldingen. Higher or Lower gebruikt één engine met verschillende begininstellingen. Alle 36 varianten zijn offline gestart. De spelproeven bereikten de eindstand via uitspelen, tijdslimiet, fouten of expliciet afronden. De controles hieronder beschrijven wat per spel is geprobeerd. Ze dekken niet iedere instellingencombinatie.

| Spel | Varianten | Proef |
|---|---:|---|
| Bim Bam Baap | 1 | Letter A, Hard Mode, palindroom, Double, timeout en Jilla. Eigen bonusregels worden door de groep beoordeeld. |
| Undercover | 1 | 3 en 20 spelers, ongeldige verdeling, geheime rollen, stemming, herstemming en laatste gok van Mr. White. |
| Higher or Lower | 1 | Beide ingangen, solo en groep, gelijk, 52 unieke kaarten en vier azen. |
| Mystery Wheel | 1 | Negatief gewicht, opgeslagen rad, één actief vak en vier draaien bij 1/0/3. Ook precies op de kansgrens kwamen hoek, pijl en uitkomst overeen. |
| Perfect Timing | 1 | Drie spelers, dezelfde doeltijd, verbergen na één seconde, afwijking en rangschikking. |
| Categorieëngevecht | 1 | Dalende tijd, fout, wissel, eliminatie en timeout. |
| Guess the Number | 1 | Bereik versmalt, uitersten 1 en 99. |
| Telepathy | 1 | Twee en drie spelers, overslaan, geen match, match, vast team, persoonlijk record en teamrecord na herladen. |
| Don’t Laugh | 1 | Overslaan, twee eliminaties, winnaar en opgeslagen moeilijkheid. |
| Trivia | 5 | Classic, Daily, Survival, Speedrun en Endless. Alle 1.144 vragen in één cyclus goed beantwoord via de lokale antwoordsleutel. 56.900 punten, één log, nieuw record, nieuwe cyclus en geen trackerregistratie. Een te laat antwoord levert geen punten op. |
| Reaction Test | 4 | Classic, Random Target, Sound Reaction, Fake Out, te vroeg en vijf geldige pogingen per modus. |
| Snake | 2 | Obstacle en Speed, veeg en botsing. |
| Memory Sequence | 1 | Speed, invoer geblokkeerd tijdens tonen, drie fouten en einde. |
| Don’t Tap Red | 4 | Classic, Speed, Survival en Time Attack, fout, goud, schild en tijdslimieten. |
| Dodge | 4 | Survival, Speed, Chaos en Wave, aanraakbesturing, schade, derde golf en baas. |
| Stack Tower | 1 | Time Attack, één geslaagd blok, gemiste overlap en tijd op. |
| Aim Trainer | 6 | Classic, Speed, Time Attack, Precision, Moving Targets en Survival. Twintig treffers, missers, deadlines, meerdere doelen, goud, twee skins na herstart en afzonderlijke vrijgaven per spel. |

## Inhoud en juistheid

De 1.144 vraagteksten zijn opgebouwd uit 541 relaties in twee richtingen en 62 losse vragen. De relaties, formuleringen, puzzels en rekenregels zijn nagelopen. De bank bevat 15 onderwerpen met elk minstens 50 teksten. 120 sterk herhaalde getalvarianten zijn vervangen door 96 vragen over wetenschap, Olympische Spelen, voetbal en muziek en 24 puzzels. Voorbeelden van wijzigingen zijn de omschrijving van het IKEA-logo, de filmnaam 2001: A Space Odyssey en het vervangen van een onduidelijke voetbalstad door Marseille. Open antwoorden accepteren meer spellingvarianten en bij sommige vragen geven beginletters richting.

De eerste 603 vragen van een volledig geschudde bank behandelen verschillende onderwerpen of feiten voordat omgekeerde vragen terugkomen. Bij een kleine categorie kunnen beide richtingen in een lange ronde voorkomen. Daily varieert afleiders en posities deterministisch. Voor alle 365 datums van 2026 zijn de dagsets tweemaal berekend. Iedere set bevatte tien verschillende feiten. Ook twee onafhankelijke browserprofielen zijn vergeleken.

De 272 Telepathy-startvragen en 272 Don’t Laugh-opdrachten combineren elk 16 onderwerpen of rollen met 17 situaties of opdrachten. Er zijn meer vraagvormen en concretere improvisaties toegevoegd. De 120 categorieën kregen duidelijkere afbakeningen. Alle teksten zijn op aantallen en letterlijke doublures getest. Variaties op hetzelfde thema blijven mogelijk.

**Grenzen van de controle.** De automatische proef vergelijkt antwoorden met de interne sleutel. Er is geen onafhankelijke bronverificatie van alle feiten uitgevoerd. Een inhoudelijk juist alternatief kan bij een open vraag ontbreken. Rechten op het aangeleverde logo en namen zijn niet juridisch geverifieerd.

## Uitvoering en herhaalbaarheid

Gebruik een verse uitpakmap. De app zelf heeft geen installatie van afhankelijkheden nodig. Voor de tests zijn Node, Python, Playwright en Chromium nodig. De scripts gebruiken tijdelijke kopieën en lokale servers. Bij een bestaande Chromium-installatie kan CHROMIUM naar het uitvoerbare bestand verwijzen.

```bash
set -e
python -m pip install playwright
python -m playwright install chromium
npm test
for test in tests/*.py; do python "$test"; done
for file in *.js; do node --check "$file"; done
```

npm test en de 13 Python-scripts backup, data, edge, endurance, extra, mobile, modes, more, play, profile, settings, smoke en update eindigden met exitcode 0. De syntaxiscontrole en git diff --check slaagden. De melding QuotaExceededError is een opzettelijke foutproef. Vaste toevalswaarden en gestuurde klokstappen maken de blok-, doel- en timerproeven reproduceerbaar. De scores zijn geen meting van menselijke reactietijden.

**Nog te doen op toestellen.** WebKit was niet geïnstalleerd en de download werd tweemaal geblokkeerd met HTTP 403. Test Safari en Android Chrome, camera en galerij, schermtoetsenbord, notch, multitouch, geluid, trilling, opslagdruk en minimaal 30 minuten doorlopend spelen volgens de toestelchecklist. Controleer ook de minder frequente bonussen, alle moeilijkheidsgraden, Snake-power-ups, perfecte Stack-combo’s en groepsbalans. Houd de proef besloten. Bij verlies van data, een zichtbaar geheim achter het slot of een mislukte offline start moet eerst de oorzaak worden opgelost.
