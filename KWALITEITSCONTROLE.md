# Sessions 1.0 · Kwaliteitscontrole van 16 december 2026

**Alle 11 geautomatiseerde tests geslaagd.** De app is lokaal getest onder /sessions/ in Chromium 156.0.8078.79 met aanraakemulatie, Playwright 1.62, Python 3.12 en Node 24.22. De acht [schermafbeeldingen](docs/screenshots) tonen de offline app op 390 × 844 CSS-pixels met een lokaal testprofiel.

## Reikwijdte

Startpunt b270132 bevat de 15 commits na db066ba op main. De oorspronkelijke opdracht en losse overdrachtsbestanden waren niet beschikbaar. De controle gebruikt de branch, README, het [eerdere verslag](TESTRESULTATEN.md) en de [toestelchecklist](TOESTELTESTS.md). Volledige overeenstemming met de oorspronkelijke opdracht blijft open.

| Wijzigingen in de 15 commits | Controle en resultaat |
|---|---|
| .nojekyll, uitsluitingen, installatie en toestelhandleiding | Bestanden aanwezig. De installatiehandleiding scheidt de privéreview van eventuele latere publicatie. |
| Manifest, viewport, bronbeleid en offline cache | Alle vijf pagina’s zonder horizontale overloop op 320 × 640, 390 × 844 en 844 × 390. Alle 36 varianten offline geopend. Bij een gesimuleerde update bleef de invoer na offline herstart intact. |
| Tracker, kalender, notities, profiel en pincode | Invoer, correctie, verwijderen, dagwisseling, statistieken, fotobeheer, ontgrendeling en afscherming bij achtergrondwisseling geslaagd. |
| Opslag, foto’s en herstel | 42 ongeldige bestanden, annulering en verouderde import gecontroleerd. Volledig v1-herstel met JPEG en herexport geslaagd. Gesimuleerde volle opslag en geweigerde Blob afzonderlijk getest. |
| Spelklok, instellingen, groepsspellen en arcade | 17 spellen en 36 startvarianten. Onder meer 20 geheime rollen, een volledig kaartspel, gewogen rad, tijdslimieten, aanraakbediening, bonussen en eindstanden getest. |
| Inhoud | 1.144 unieke vraagteksten in 15 categorieën, 120 categorieopdrachten en telkens 272 teksten voor Telepathy en Don’t Laugh. De test controleert structuur en uniciteit. |

## Aanvullingen in deze ronde

De avatarselectie staat nu in twee rijen met een zichtbare selectie. Paginakoppen zijn uitgelijnd en het startlogo behoudt zijn verhoudingen. Cacheversie 1.0.2 laat bestaande installaties de gewijzigde stijl ophalen.

Bij de eerste uitvoering liepen edge.py en play.py vast doordat bewegende blokken en doelen tussen tikken verschoven. De tests sturen nu de spelklok aan en controleren expliciet één geplaatst blok en twintig treffers. De spelregels zijn ongewijzigd. De nieuwe profieltest controleert de indeling, selectie na herladen en een offline herstart na een gesimuleerde DataCloneError.

## Herhalen

Installeer Playwright en Chromium volgens het [eerdere verslag](TESTRESULTATEN.md#zelf-herhalen). Voer vanuit de projectmap uit in Bash.

```bash
set -e
npm test
for test in tests/*.py; do python "$test"; done
for file in *.js; do node --check "$file"; done
```

npm test en de tien scripts backup, data, edge, extra, modes, more, play, profile, smoke en update eindigden met exitcode 0. Ook de JavaScript-syntaxiscontrole en git diff --check slaagden. De melding QuotaExceededError in edge.py is opgewekt door de test.

## Openstaande praktijkcontrole

Installatie op echte iPhones en Android-telefoons, Safari, fysieke camera, geluid, haptiek, werkelijke opslagdruk en langdurige groepssessies blijven open. Zie TOESTELTESTS.md. Er is geen publieke hosting gebruikt.
