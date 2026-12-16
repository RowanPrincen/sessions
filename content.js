export const cats =
  `Fruit,Groenten,Kruiden,Toetjes,Soepen,Pastasoorten,Koekjes,Broodbeleg,Keukengerei,Snacks,Kazen,Dranken zonder alcohol,Ontbijtproducten,Eetbare noten,Vissoorten,Zoogdieren,Reptielen,Insecten,Vogels,Boerderijdieren,Huisdieren,Zeedieren,Hondenrassen,Bomen,Bloemen,Tuinplanten,Bergen,Rivieren,Landen,Hoofdsteden,Nederlandse steden,Europese steden,Eilanden,Talen,Provincies van Nederland,Wereldsteden,Voetbalclubs,Sporten met een bal,Olympische sporten,Sportartikelen,Voetballers,Atleten,Beroepen,Schoolvakken,Gereedschap,Meubels,Voorwerpen in de badkamer,Dingen in de tuin,Kledingstukken,Schoenen,Accessoires,Kleuren,Materialen,Metalen,Chemische elementen,Vervoermiddelen,Automerken,Fietsonderdelen,Onderdelen van een auto,Apparaten,Apps,Websites,Games,Spelpersonages,Bordspellen,Kaartspellen,Speelgoed,Films,Series,Acteurs,Regisseurs,Boektitels,Schrijvers,Stripfiguren,Sprookjes,Superhelden,Bands,Zangers,Muziekinstrumenten,Muziekgenres,Liedjes,Festivals,Dansstijlen,Musea,Bezienswaardigheden,Achternamen,Voornamen,Werkwoorden,Bijvoeglijke naamwoorden,Woorden met een dubbele letter,Woorden van vier letters,Dingen met wielen,Dingen die drijven,Dingen die vliegen,Ronde dingen,Zachte dingen,Dingen die geluid maken,Dingen op school,Dingen in een koffer,Strandspullen,Kampeerspullen,Winkels,Merken,Cadeaus,Hobby’s,Emoties,Lichaamsdelen,Feestdagen,Dingen in de ruimte,Weersverschijnselen,Maateenheden,Meetinstrumenten,Getallen van één tot honderd,Dingen die licht geven,Plekken voor een date,Gebouwen in een stad,Voorwerpen in een museum,Dingen van glas,Dingen van papier,Wat je in een bos ziet`.split(
    ",",
  );
const combine = (a, b, f) =>
  a.split("|").flatMap((x) => b.split("|").map((y, i) => f(x, y, i)));
export const tele = combine(
  "Welk dier|Welke kleur|Welke geur|Welk gerecht|Welk geluid|Welk liedje|Welk voorwerp|Welke plek|Welke emotie|Welke film|Welk kledingstuk|Welke naam|Welk beroep|Welke sport|Welke smaak|Welk cadeau",
  "een eerste date|een zomerse bui|een verlaten kasteel|een lange treinreis|een wereldkampioen|een schoolfeest|een verjaardag|een luie zondag|een tropisch eiland|een geheime missie|een wandeling bij nacht|een robot|een sneeuwstorm|een familiefeest|een festival|een vliegende stad|een vakantie aan zee",
  (a, b, i) => [
    a + " past bij " + b + "?",
    "Denk aan " + b + ". " + a + " komt als eerste in je op?",
    a + " zou je nooit verwachten bij " + b + "?",
    "Stel je een film voor over " + b + ". " + a + " speelt de hoofdrol?",
    "Je droomt over " + b + ". " + a + " onthoud je?",
    "Jullie maken een quiz over " + b + ". " + a + " is de geheime hint?",
    "Denk aan het tegenovergestelde van " + b + ". " + a + " past daarbij?",
  ][i % 7],
);
export const laugh = combine(
  "een slaperige ober|een nerveuze pinguïn|een deftige koning|een verdwaalde tijdreiziger|een dramatische operazanger|een robot met vertraging|een woedende theepot|een fluisterende sportverslaggever|een trotse tuinkabouter|een giechelende detective|een boze bibliothecaris|een vrolijke alien|een verlegen presentator|een kat met kapsones|een verstrooide professor|een statige flamingo",
  "Zeg “Mijn sok is burgemeester” als|Verkoop een onzichtbare stoel als|Beeld uit hoe je ontbijt als|Zeg “De kaas heeft gebeld” als|Doe een weersvoorspelling als|Bel een klantenservice over een zingende koelkast als|Beeld zonder woorden uit wie je bent als|Presenteer het journaal als|Vraag de weg naar gisteren als|Zing een verzonnen jingle als|Leg uit hoe je knippert als|Neem de prijs voor beste niesbui in ontvangst als|Vertel over je verloren lepel als|Onderhandel met een pratende fiets als|Praat tegen een vastgelopen lift als|Begin een staarwedstrijd in de rol van|Doe een overwinningsdans als",
  (a, b) => b + " " + a + ".",
);
export const words = {
  Eten: "appel/peer,pizza/pasta,brood/toast,koffie/thee,soep/saus,kaas/boter,ijs/yoghurt,rijst/noedels,peper/zout,taart/cake,limoen/citroen,mandarijn/sinaasappel,komkommer/courgette,pannenkoek/crêpe,jam/marmelade,muffin/cupcake",
  Plekken:
    "school/kantoor,station/halte,bos/park,hotel/camping,strand/zwembad,stad/dorp,kerk/museum,markt/winkel,eiland/kust,bioscoop/theater,garage/schuur,plein/terras,bakkerij/lunchroom,kelder/souterrain,steeg/straat,flat/appartement",
  Dieren:
    "hond/kat,paard/ezel,kip/eend,koe/schaap,leeuw/tijger,vis/haai,vogel/vleermuis,mier/bij,slak/schildpad,dolfijn/walvis,muis/rat,kikker/pad,haas/konijn,kraai/raaf,luipaard/jaguar,wesp/hoornaar",
  Spullen:
    "stoel/bed,pen/kwast,boek/krant,vork/lepel,lamp/kaars,auto/fiets,sok/schoen,pet/muts,glas/mok,schaar/mes,tafel/bureau,gitaar/banjo,rugzak/schooltas,kast/dressoir,bank/fauteuil,dekbed/deken",
};
export const modes = [
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  ["Classic", "Survival", "Speedrun", "Endless", "Daily Challenge"],
  ["Classic", "Random Target", "Sound Reaction", "Fake Out"],
  ["Obstacle", "Speed"],
  ["Speed"],
  ["Classic", "Speed", "Survival", "Time Attack"],
  ["Survival", "Speed", "Chaos", "Wave"],
  ["Time Attack"],
  [
    "Classic",
    "Speed",
    "Time Attack",
    "Precision",
    "Moving Targets",
    "Survival",
  ],
];
export const rules = [
  "Zeg een nieuw woord in de categorie. Voer het in om de laatste letter door te geven. De groep controleert. Fout of te laat kost een Jilla en de beurt. Zelfde eindletter geeft 2 punten, een palindroom 3. Hard Mode sluit ook door anderen geroepen woorden uit. Tik op de categorie om te wisselen.",
  "Bekijk om de beurt je geheime woord en geef daarna een hint. Stem geheim. Bij gelijkstand stemt iedereen opnieuw op de koplopers. Burgers winnen als alle indringers weg zijn. Bij evenveel indringers als burgers winnen de indringers. Een ontmaskerde Mr. White mag eerst het burgerwoord raden.",
  "2 is laag, aas hoog. Kies ook gelijk bij dezelfde rang. Een fout beëindigt je beurt. Alle 52 kaarten komen één keer voorbij voor het deck weer wordt geschud.",
  "Kies getallen of namen. Een hoger gewicht geeft een grotere kans en nul sluit uit. De pijl bovenaan wijst de winnaar aan.",
  "Stop zo dicht mogelijk bij het doel van 5–20 seconden. De klok verdwijnt na één seconde. Eén poging per speler. Kleinste afwijking wint, binnen 0,10 s krijg je een bonuspunt.",
  "Noem om de beurt iets nieuws. De groep controleert. Fout of te laat is af. Na ieder goed antwoord gaat er een seconde af tot minimaal twee seconden. Na eliminatie kun je wisselen.",
  "Raad het getal van 1 t/m 99. Kijk naar het bereik na elke gok. Wie goed raadt wint de ronde.",
  "Zeg na het aftellen tegelijk een woord. Geen match? Verbind jullie vorige woorden in de volgende poging. Win samen in zo min mogelijk pogingen.",
  "Voer de opdracht uit. De anderen houden hun lach in. Markeer wie lacht, die valt af. Iedereen die overblijft scoort. Bij een staarwedstrijd kiest de speler een tegenstander.",
  "Classic heeft een vast aantal vragen, Survival drie levens, Speedrun één minuut en Daily tien vaste vragen per dag. Elke drie goede antwoorden stijgt je multiplier tot ×5. Bij open vragen tellen hoofdletters en accenten niet mee.",
  "Vijf geldige reacties. Tik bij groen, bij een geluid of op het doel. Negeer oranje nepsignalen. Vroege tikken tellen niet mee. Het laagste gemiddelde wint. Alleen een spelmeting.",
  "Swipe om te sturen. Verzamel de getekende rolletjes. Een blauwe ster vertraagt tijdelijk. Vermijd jezelf, de rand en in Obstacle ook de stenen. Speed versnelt bij groei.",
  "Onthoud de reeks en tik die na. Na elke ronde groeit de reeks en stijgt het tempo. Een fout kost één van drie levens en breekt je reeks.",
  "Tik op ✓ en gouden ★, vermijd rode ×. Goud geeft extra punten en een schild. Speed beweegt sneller. Survival heeft ook een deadline per tik. Bij drie fouten is het voorbij.",
  "Sleep de bal langs de gevaren. Stippellijnen waarschuwen voor lasers. Blauw geeft een schild, goud vertraagt. Na schade ben je kort veilig. Elke derde golf in Wave is een baas.",
  "Tik om een blok te plaatsen. Alleen de overlap blijft. Precies plaatsen geeft extra punten en na drie perfecte plaatsingen herstel je breedte. Blauwe blokken vertragen. Geen overlap of tijd op is einde.",
  "Tik de cirkels. Goud vergroot doelen tijdelijk. Classic en Precision duren 20 treffers, Speed wordt sneller en Moving Targets beweegt. Survival stopt bij drie missers of verlopen doelen. Tijdmeting loopt vanaf verschijnen.",
];
