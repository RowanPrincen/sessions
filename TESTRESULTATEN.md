# Sessions 1.0 · Oorspronkelijk testverslag

Dit verslag hoort bij de oorspronkelijke ZIP. Zie [de actuele controle](KWALITEITSCONTROLE.md) voor de verbeterde versie, gewijzigde spelinhoud en resterende toestelproeven.

**14 december 2026** · Playwright met Chromium 158.0.8127.0 in headless modus, lokale HTTP-server, projectpad /sessions/, tijdzone Europe/Amsterdam. Het gaat om browseremulatie met touchondersteuning. Er is geen telefoon of publieke hosting gebruikt.

## Uitgevoerde controles

| Onderdeel | Resultaat |
| --- | --- |
| Start, installatiebestanden en offline | Service worker werd actief onder een subpad. De app herlaadde met het netwerk uit. De vijf pagina’s en alle 36 startvarianten werkten offline. Ook een nieuw tabblad opende offline na een cache-update. |
| Weergave | Alle vijf hoofdpagina’s op 320 × 640, 390 × 844 en 844 × 390 zonder horizontale overflow. Startscherm en invoer visueel bekeken. Tests ook met verminderde beweging. |
| Dagboek | Lege start, nul afgewezen, drie typen, Mix met twee gewichten en met één onbekend gewicht, berekend totaal, correctie en verwijdering geslaagd. Dag-, week-, maand-, jaar- en totaalweergave geopend. |
| Tijd en update | Klok van 23.59 naar de volgende dag gesimuleerd. Daily op nul, All Time en historische dag intact, geen historische correctie. Cacheversie gewijzigd in een testkopie. Na sluiten, bijwerken en offline heropenen bleef de invoer behouden. |
| Foto’s | Testafbeelding via bestandsinvoer gekoppeld en los opgeslagen. Miniatuur, volledige JPEG na export/import en verwijdering gecontroleerd. |
| Profiel en opslag | Naam, vrienden, groep, favoriet, eigen vraag, dagnotitie, vriend bij datum en spellog teruggevonden na export en import. Beschadigde JSON werd afgewezen. Bij gesimuleerde QuotaExceededError bleef de vorige toestand intact en werkte opnieuw opslaan. |
| Pincode | Onjuiste en juiste code, herladen en een gesimuleerde achtergrondwisseling tijdens een geheime rol gecontroleerd. |
| Spellen | Alle 17 spellen gestart. De 36 varianten bereikten een uitslag en herstartscherm via de speltests. Sommige via tijdslimiet, een fout of bewust afronden. Ook de tweede ingang van Higher or Lower getest. Registraties bleven gescheiden van spelgegevens. |

## Spelproeven

- **Bim Bam Baap** — gekozen A, Hard Mode aangezet, palindroom, Double, timeout en Jilla. **Undercover** — ongeldige minderheid, rollen bij 3 en 20 spelers, verdeling 11/8/1, geheime stemming, gelijkstand en herstemming, eliminatie en correcte laatste gok van Mr. White.
- **Higher or Lower** — beide ingangen, solospel, beurtwissel, gelijk gekozen en een volledige gecontroleerde reeks van 52 unieke kaarten met vier azen. **Mystery Wheel** — negatief gewicht geweigerd, rad opgeslagen en bij één positief gewicht de juiste uitkomst. **Perfect Timing** — drie pogingen met hetzelfde doel, klok na één seconde verborgen, afwijkingen in uitslag.
- **Categorieëngevecht** — kortere timer, fout, wisseling en timeout. **Guess the Number** — bereik en de uitersten 1 en 99. **Telepathy** — overslaan, drie deelnemers, geen match en match. **Don’t Laugh** — overslaan, twee spelers af en eindstand.
- **Trivia** — Classic en Daily met tien vragen, Survival met drie verlopen timers, Speedrun tot timeout, Endless handmatig afgerond, open antwoord in hoofdletters. Volledige dagreeks vergeleken tussen twee onafhankelijke browsercontexten. 
- **Reaction Test** — vroege tik en alle vier modi met vijf geldige pogingen. **Snake** — beide modi, veeg via pointerevents en botsing. **Memory Sequence** — invoer geblokkeerd tijdens tonen en drie fouten tot einde.
- **Don’t Tap Red** — vier modi, fout, tijd, goud en schild. **Dodge** — vier modi, aanraking, schade en derde golf met baas. **Stack Tower** — overlap, geen overlap en tijd op. **Aim Trainer** — zes modi, herhaalde treffers, missers via verstreken deadlines, reactiesamenvatting en tijd op.

Voor herhaalbaarheid gebruiken enkele tests vaste toevalswaarden en sprongen in de spelklok. De gemeten reactietijden uit die proeven zeggen niets over prestaties op een telefoon. Het starten en afronden per modus is geen uitputtende controle van alle combinaties.

## Inhoud en herkomst

| Inhoud | Unieke teksten |
| --- | ---: |
| Categorieëngevecht | 120 |
| Telepathy | 272 |
| Don’t Laugh | 272 |
| Trivia | 1.144 |

De definitieve quiz heeft 15 categorieën met elk minstens 50 vraagteksten. De eerdere tussenstand van 1.194 is verlaagd om herhaling bij strikvragen te verminderen. De bank bevat 493 kennisrelaties die in twee richtingen bevraagd worden, aangevuld met 158 reken- en redeneervragen. Dit zijn dus geen 1.144 onafhankelijk onderzochte feiten. Telepathy en Don’t Laugh combineren 16 onderwerpen met 17 situaties of opdrachten. De inhoudstest controleert unieke vraagteksten, antwoordvelden, afleiders, toelichtingen en categorieën. Geen volledige externe feitencontrole of taalredactie uitgevoerd. Bij open invoer kunnen niet-opgenomen synoniemen worden afgewezen.

Het logo is byte voor byte overgenomen uit de aangeleverde overdracht. De vier installatie-iconen zijn geschaalde afgeleiden. Het linker voorbeeld is als stijlreferentie gebruikt. Interface-iconen, decoratie, spelbeelden, lokale tekstbanken en spelcode zijn voor deze app gemaakt. Web Audio genereert effecten en een rustig akkoordpatroon met bas en melodietonen op het toestel. Er zijn geen externe audio-opnames, commerciële fonts, game-assets of runtimebibliotheken nodig. Rechten op het aangeleverde logo, merk- en spelnamen zijn niet onafhankelijk vastgesteld.

## Keuzes voor versie 1.0

- De groep controleert gesproken antwoorden en eigen bonusregels zelf. Bim Bam Baap gebruikt tekstinvoer voor de letterketting. Undercover vereist een burgermeerderheid bij de start. Bij gelijkstand volgt herstemming onder de koplopers. Pariteit geeft de indringers de winst. Mr. White krijgt eerst de laatste kans.
- Het rad ondersteunt 2–100 gehele getallen van maximaal vijf cijfers, of maximaal 20 namen. Gewicht nul sluit een vak uit. Perfect Timing gebruikt 5–20 seconden, een bonus tot en met 0,10 seconde en rangschikking op afwijking. Categorieëngevecht heeft een minimum van twee seconden.
- Daily gebruikt de lokale datum en de vaste bank van versie 1.0, met twintig seconden per vraag. Speedrun duurt zestig seconden. Classic biedt 10, 20 of 50 vragen. Endless schudt pas opnieuw na uitputting. De multiplier stijgt elke drie juiste antwoorden tot vijf.
- Reaction gebruikt het gemiddelde van vijf geldige reacties per modus. Skins in Snake, Dodge, Stack Tower en Aim Trainer worden afgeleid van records bij 5 en 15 punten. De rang en alle bonussen zijn uitsluitend spelinformatie. De actieve spelduur omvat ook de tijd tussen beurten wanneer het spel zichtbaar is.

## Zelf herhalen

Gebruik Node.js 22.12 of recenter voor de inhoudstest. Alleen de optionele browsertests vereisen Python 3, Playwright en een browser. Elke test maakt een tijdelijke kopie en gebruikt een eigen lokale server. Voer vanuit de uitgepakte map uit.

```sh
node tests/content.mjs
python -m pip install playwright
python -m playwright install chromium
python tests/modes.py
python tests/data.py
python tests/play.py
python tests/more.py
python tests/edge.py
python tests/update.py
python tests/extra.py
```

Gebruik op Windows eventueel `py` in plaats van `python`. Met de omgevingsvariabele `CHROMIUM` kan een eigen Chromium-bestand worden aangewezen. Bij edge.py is de melding over gesimuleerde volle opslag verwacht.

## Nog handmatig te controleren vóór brede verspreiding

1. Installeer op een echte Android-telefoon en iPhone vanaf HTTPS. Controleer het pictogram, uitsparingen, schermtoetsenbord, horizontale stand en starten vanuit vliegtuigmodus.
2. Probeer camera en galerij met eigen toestelbestanden, inclusief grote afbeeldingen en geweigerde toestemming. Controleer herstel van een grote export en gedrag bij echte opslagdruk.
3. Beoordeel volume, jazz, haptiek, geluidssignalen, multitouch, werkelijke vertraging en accugebruik. Herhaal een onderbreking door een telefoongesprek en een update op beide toestellen.
4. Speel langere sessies met een groep. Controleer alle moeilijkheden, aangepaste bonussen, teamrecords, cosmetische vrijgaven, langdurige spelbalans en de minder voorkomende power-ups. De visuele uitlijning van alle radverdelingen en de volledige Endless-cyclus zijn niet afzonderlijk doorgemeten.
5. Controleer na eigen publicatie de echte GitHub Pages-URL. De meegeleverde tests gebruiken een vergelijkbaar lokaal subpad.
