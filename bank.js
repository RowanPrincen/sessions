export const topics = [
  "Algemene kennis",
  "Geschiedenis",
  "Overige sporten",
  "Films & series",
  "Bizarre feitjes",
  "Auto's",
  "Internet & memes",
  "Aardrijkskunde",
  "Voetbal",
  "Gaming",
  "Muziek",
  "Dieren",
  "Eten & drinken",
  "Logo's & merken",
  "Strikvragen",
];
export const bank = [];
function add(k, q, a, why, choices, alts = []) {
  bank.push({
    topic: topics[k],
    q,
    a: String(a),
    why,
    choices: [...new Set(choices.map(String))].filter((t) => t !== String(a)),
    alts,
  });
}
// Elke rij beschrijft een controleerbare relatie in twee richtingen.
function pair(k, q, r, raw) {
  let rows = raw.split("|").map((s) => s.split("="));
  for (let [x, y] of rows) {
    let explanation = [
      "Het chemische symbool " + x + " staat voor " + y + ".",
      x + " vond plaats in " + y + ".",
      "Bij " + y + " hoort het begrip «" + x + "».",
      y + " regisseerde " + x + ".",
      "Het bijzondere aan " + y + " — " + x + ".",
      x + " is een model van " + y + ".",
      "De letters " + x + " staan voor " + y + ".",
      y + " is de hoofdstad van " + x + ".",
      x + " speelt thuis in " + y + ".",
      x + " is bekend uit " + y + ".",
      "De uitvoerende artiest van «" + x + "» is " + y + ".",
      "De soortnaam van de " + y + " is " + x + ".",
      "Voor " + x + " gebruik je " + y + ".",
      "Je herkent " + y + " aan " + x + ".",
    ][k];
    add(
      k,
      q.replace("@", x),
      y,
      explanation,
      rows.map((a) => a[1]),
    );
    add(
      k,
      r.replace("@", y),
      x,
      explanation,
      rows.map((a) => a[0]),
    );
  }
}
pair(
  0,
  "Welk element heeft het symbool @?",
  "Welk symbool hoort bij het element @?",
  "H=waterstof|He=helium|Li=lithium|Be=beryllium|B=boor|C=koolstof|N=stikstof|O=zuurstof|F=fluor|Ne=neon|Na=natrium|Mg=magnesium|Al=aluminium|Si=silicium|P=fosfor|S=zwavel|Cl=chloor|Ar=argon|K=kalium|Ca=calcium|Fe=ijzer|Cu=koper|Zn=zink|Ag=zilver|Au=goud|Hg=kwik|Pb=lood|Sn=tin|Pt=platina|U=uraan|I=jodium|Ni=nikkel|Co=kobalt|Ti=titanium|Cr=chroom|Mn=mangaan|Xe=xenon|Kr=krypton|Ba=barium|Br=broom",
);
pair(
  1,
  "In welk jaar vond dit plaats — @?",
  "Welke van deze gebeurtenissen hoort bij het jaar @?",
  "Val van de Berlijnse Muur=1989|Eerste maanlanding met mensen=1969|Einde van de Eerste Wereldoorlog=1918|Begin van de Duitse invasie van Polen=1939|Slag bij Waterloo=1815|Bestorming van de Bastille=1789|Amerikaanse onafhankelijkheidsverklaring=1776|Eerste reis van Columbus naar Amerika begint=1492|Vrede van Münster tussen Spanje en de Republiek=1648|Oprichting van de VOC=1602|Moord op Willem van Oranje=1584|Rampjaar van de Republiek=1672|Watersnoodramp in Zeeland=1953|Eerste moderne Olympische Zomerspelen=1896|Ondergang van de Titanic=1912|Eerste mens in de ruimte=1961|Vereniging van Oost- en West-Duitsland=1990|Invoering van contante euro’s=2002|Oprichting van de Verenigde Naties=1945|Slag bij Hastings=1066|Val van Constantinopel door de Ottomanen=1453|Kroning van Karel de Grote tot keizer=800|Grote brand van Londen=1666|Begin van de Eerste Wereldoorlog=1914|Openstelling van het Suezkanaal=1869|Oprichting van de NAVO=1949|Lancering van Spoetnik 1=1957|Opening van de Eiffeltoren=1889|D-day in Normandië=1944|Eerste vlucht van de gebroeders Wright met de Flyer=1903",
);
pair(
  2,
  "Welke sport past het best bij “@”?",
  "Welke van deze begrippen hoort bij @?",
  "shuttle=badminton|gele trui in de Tour=wielrennen|ippon op de judomat=judo|hole-in-one op de green=golf|slam dunk=basketbal|scrum=rugby|wicket=cricket|vlinderslag=zwemmen|floret=schermen|tijdstraf op de strafbank bij de puck=ijshockey|strike met tien kegels=bowling|pijl met veren en een boog met pees=boogschieten|estafettestokje op de sintelbaan=atletiek|mat zetten=schaken|grand slam met vier honken=honkbal|pitstop tijdens een Grand Prix=Formule 1|paard met voltigebogen=turnen|opslag op Wimbledon=tennis|sweepers bij een steen op ijs=curling|finish met een acht met stuurman=roeien|blokkeren aan een hoog net met zes spelers per kant=volleybal|dubbel twintig met drie pijltjes=darts|metalen boules bij een klein houten balletje op grind=jeu de boules|breekstoot met vijftien rode ballen=snooker|sprong van de grote schans op ski’s=schansspringen|Nederlands kampioenschap op de langebaan van 400 meter ijs=schaatsen",
);
pair(
  3,
  "Wie regisseerde de film @?",
  "Welke van deze films werd geregisseerd door @?",
  "Inception=Christopher Nolan|Jurassic Park (1993)=Steven Spielberg|Titanic (1997)=James Cameron|Pulp Fiction=Quentin Tarantino|Barbie (2023)=Greta Gerwig|The Grand Budapest Hotel=Wes Anderson|Spirited Away=Hayao Miyazaki|Parasite (2019)=Bong Joon-ho|The Godfather=Francis Ford Coppola|Goodfellas=Martin Scorsese|Get Out=Jordan Peele|Gladiator (2000)=Ridley Scott|Dune (2021)=Denis Villeneuve|Star Wars (1977)=George Lucas|Psycho (1960)=Alfred Hitchcock|2001 A Space Odyssey=Stanley Kubrick|Edward Scissorhands=Tim Burton|La La Land=Damien Chazelle|The Fellowship of the Ring=Peter Jackson|Black Panther (2018)=Ryan Coogler|The Incredibles=Brad Bird|Toy Story (1995)=John Lasseter|Lost in Translation=Sofia Coppola|Back to the Future=Robert Zemeckis|Alien 3=David Fincher|Amélie=Jean-Pierre Jeunet",
);
pair(
  4,
  "Waar past dit bijzondere feit bij — @?",
  "Welk opvallend feit hoort bij @?",
  "heeft drie harten en acht armen=octopus|maakt blokvormige keutels=wombat|heeft een langere rotatietijd dan omlooptijd rond de zon=Venus|grootste planeet van ons zonnestelsel=Jupiter|draait bijna op zijn zij om de zon=Uranus|kleinste planeet van ons zonnestelsel=Mercurius|heeft de hoogste vulkaan van de acht planeten=Mars|heeft een lagere gemiddelde dichtheid dan water=Saturnus|is een eierleggend zoogdier met een eendachtige snavel=vogelbekdier|kan als vogel achteruit blijven vliegen=kolibrie|heeft vaak één lange spiraaltand als slagtand=narwal|grootste dier dat we kennen=blauwe vinvis|legt als grootste levende vogel ook de grootste eieren=struisvogel|heeft als volwassen insect maar één paar functionele vleugels en zoemt vaak in huis=huisvlieg|is bij kamertemperatuur een vloeibaar metaal=kwik|is bij kamertemperatuur een vloeibaar halogeen=broom|is een edelgas in feestballonnen dat lichter is dan lucht=helium|vormt in een potlood de donkere kern samen met klei=grafiet|is de hardste stof op de schaal van Mohs=diamant|is de grootste woestijn op aarde=Antarctica|is de diepste oceaantrog=Marianentrog|is de grootste maan in het zonnestelsel=Ganymedes|is de grootste maan van Saturnus=Titan|is een dwergplaneet met de maan Charon=Pluto|is het enige bot van het bovenbeen bij de mens=dijbeen|is het kleinste botje van het menselijk lichaam=stijgbeugel",
);
pair(
  5,
  "Welk automerk maakt of maakte de @?",
  "Welk van deze modellen hoort bij @?",
  "Golf=Volkswagen|Corolla=Toyota|Civic=Honda|Mustang=Ford|Clio=Renault|Corsa=Opel|Panda=Fiat|911=Porsche|MX-5=Mazda|Model S=Tesla|Octavia=Škoda|Ibiza=SEAT|XC90=Volvo|Qashqai=Nissan|Swift=Suzuki|Sportage=Kia|Tucson=Hyundai|Sandero in Nederland=Dacia|A4=Audi|320i=BMW|C-Klasse=Mercedes-Benz|208=Peugeot|2CV=Citroën|Aventador=Lamborghini|F40=Ferrari|Veyron=Bugatti|Impreza=Subaru|Wrangler=Jeep|Camaro=Chevrolet|Giulia=Alfa Romeo|E-Type=Jaguar|Phantom VII=Rolls-Royce|Continental GT=Bentley|Lancer=Mitsubishi|DB5=Aston Martin",
);
pair(
  6,
  "Waar staat de afkorting @ voor in internettaal of techniek?",
  "Welke afkorting hoort bij “@”?",
  "LOL=laughing out loud|BRB=be right back|AFK=away from keyboard|IMO=in my opinion|IMHO=in my humble opinion|IDK=I don’t know|IRL=in real life|DM=direct message|TBH=to be honest|BTW=by the way|FAQ=frequently asked questions|URL=uniform resource locator|HTML=hypertext markup language|CSS=cascading style sheets|HTTP=hypertext transfer protocol|DNS=domain name system|IP=internet protocol|VPN=virtual private network|GIF=graphics interchange format|PNG=portable network graphics|PDF=portable document format|USB=universal serial bus|CPU=central processing unit|RAM=random access memory|WWW=world wide web|AI=artificial intelligence|API=application programming interface|TLDR=too long didn’t read|FOMO=fear of missing out|ICYMI=in case you missed it|TIL=today I learned|SMH=shaking my head|DIY=do it yourself|POV=point of view|NPC=non-player character",
);
pair(
  7,
  "Wat is de hoofdstad van @?",
  "Van welk land is @ de hoofdstad?",
  "Nederland=Amsterdam|België=Brussel|Luxemburg=Luxemburg|Duitsland=Berlijn|Frankrijk=Parijs|Spanje=Madrid|Portugal=Lissabon|Italië=Rome|Oostenrijk=Wenen|Ierland=Dublin|het Verenigd Koninkrijk=Londen|Denemarken=Kopenhagen|Zweden=Stockholm|Noorwegen=Oslo|Finland=Helsinki|IJsland=Reykjavík|Polen=Warschau|Tsjechië=Praag|Slowakije=Bratislava|Hongarije=Boedapest|Roemenië=Boekarest|Bulgarije=Sofia|Griekenland=Athene|Albanië=Tirana|Kroatië=Zagreb|Slovenië=Ljubljana|Servië=Belgrado|Estland=Tallinn|Letland=Riga|Litouwen=Vilnius|Oekraïne=Kyiv|Turkije=Ankara|Japan=Tokio|China=Peking|Zuid-Korea=Seoul|India=New Delhi|Pakistan=Islamabad|Thailand=Bangkok|Vietnam=Hanoi|Nepal=Kathmandu|Mongolië=Ulaanbaatar|Iran=Teheran|Irak=Bagdad|Jordanië=Amman|Libanon=Beiroet|Egypte=Caïro|Marokko=Rabat|Algerije=Algiers|Tunesië=Tunis|Kenia=Nairobi|Ghana=Accra|Nigeria=Abuja|Senegal=Dakar|Ethiopië=Addis Abeba|Canada=Ottawa|Mexico=Mexico-Stad|Cuba=Havana|Jamaica=Kingston|Argentinië=Buenos Aires|Brazilië=Brasília|Chili=Santiago|Peru=Lima|Colombia=Bogotá|Uruguay=Montevideo|Paraguay=Asunción|Ecuador=Quito|Venezuela=Caracas|Australië=Canberra|Nieuw-Zeeland=Wellington|Fiji=Suva|Malta=Valletta|Cyprus=Nicosia|Armenië=Jerevan|Georgië=Tbilisi|Azerbeidzjan=Bakoe|Bangladesh=Dhaka|de Filipijnen=Manilla|Maleisië=Kuala Lumpur|Afghanistan=Kabul|Oman=Muscat|Qatar=Doha|Saoedi-Arabië=Riyad|de Verenigde Arabische Emiraten=Abu Dhabi|Cambodja=Phnom Penh|Laos=Vientiane|Namibië=Windhoek|Angola=Luanda|Oeganda=Kampala|Rwanda=Kigali|Zimbabwe=Harare|Madagaskar=Antananarivo|Zambia=Lusaka|Kameroen=Yaoundé|Mali=Bamako|de Bahama’s=Nassau|Costa Rica=San José|Panama=Panama-Stad|Honduras=Tegucigalpa|Nicaragua=Managua|Haïti=Port-au-Prince",
);
pair(
  8,
  "In welke stad speelt @ zijn traditionele thuiswedstrijden?",
  "Welke van deze voetbalclubs hoort bij @?",
  "Ajax=Amsterdam|PSV=Eindhoven|Feyenoord=Rotterdam|FC Twente=Enschede|AZ=Alkmaar|Go Ahead Eagles=Deventer|Heracles Almelo=Almelo|Vitesse=Arnhem|N.E.C.=Nijmegen|Willem II=Tilburg|NAC Breda=Breda|RKC Waalwijk=Waalwijk|Fortuna Sittard=Sittard|Roda JC=Kerkrade|SC Cambuur=Leeuwarden|Arsenal=Londen|Everton=Liverpool|Manchester City=Manchester|Juventus=Turijn|Inter=Milaan|Lazio=Rome|Bayern München=München|Borussia Dortmund=Dortmund|Atlético Madrid=Madrid|Benfica=Lissabon|Paris Saint-Germain=Parijs|Celtic=Glasgow|Boca Juniors=Buenos Aires|Galatasaray=Istanbul|Olympique Lyonnais=Lyon",
);
pair(
  9,
  "Bij welke gamereeks hoort @ vooral?",
  "Welke naam past bij de gamereeks @?",
  "Hyrule=The Legend of Zelda|Pallet Town=Pokémon|Creeper=Minecraft|Master Chief=Halo|Kratos=God of War|Lara Croft=Tomb Raider|Geralt of Rivia=The Witcher|Pip-Boy=Fallout|Sonic the Hedgehog=Sonic|Dr. Neo Cortex=Crash Bandicoot|Gordon Freeman=Half-Life|GLaDOS=Portal|Los Santos=Grand Theft Auto|Tom Nook=Animal Crossing|Samus Aran=Metroid|Nathan Drake=Uncharted|Ezio Auditore=Assassin’s Creed|Ryu en Ken=Street Fighter|Sub-Zero=Mortal Kombat|Aloy=Horizon|Cloud Strife=Final Fantasy|Solid Snake=Metal Gear|Rapture en Big Daddies=BioShock|Vault Hunters op Pandora=Borderlands|Dovahkiin=The Elder Scrolls|Treinperron 9¾ in de LEGO-games=Harry Potter|Arthur Morgan=Red Dead Redemption",
);
pair(
  10,
  "Wie bracht het nummer “@” uit?",
  "Welk van deze nummers is van @?",
  "Bohemian Rhapsody=Queen|Billie Jean=Michael Jackson|Rolling in the Deep=Adele|Bad Romance=Lady Gaga|Smells Like Teen Spirit=Nirvana|Shape of You=Ed Sheeran|Purple Rain=Prince|Like a Prayer=Madonna|Blinding Lights=The Weeknd|Shake It Off=Taylor Swift|Dancing Queen=ABBA|Viva la Vida=Coldplay|Lose Yourself=Eminem|Single Ladies=Beyoncé|Wonderwall=Oasis|Hey Jude=The Beatles|Space Oddity=David Bowie|Imagine=John Lennon|Piano Man=Billy Joel|Rocket Man=Elton John|Toxic=Britney Spears|HUMBLE.=Kendrick Lamar|bad guy=Billie Eilish|Hotel California=Eagles|Dreams (1977)=Fleetwood Mac|Back to Black=Amy Winehouse|Flowers (2023)=Miley Cyrus|Watermelon Sugar=Harry Styles|Happy (2013)=Pharrell Williams|Levitating=Dua Lipa|Umbrella=Rihanna|Hey Ya!=OutKast",
);
pair(
  11,
  "Welk dier heeft de wetenschappelijke naam @?",
  "Welke wetenschappelijke naam hoort bij de @?",
  "Panthera leo=leeuw|Panthera tigris=tijger|Panthera onca=jaguar|Panthera pardus=luipaard|Acinonyx jubatus=jachtluipaard|Felis catus=huiskat|Canis lupus=wolf|Vulpes vulpes=rode vos|Ursus maritimus=ijsbeer|Ursus arctos=bruine beer|Ailuropoda melanoleuca=reuzenpanda|Loxodonta africana=savanneolifant|Elephas maximus=Aziatische olifant|Balaenoptera musculus=blauwe vinvis|Orcinus orca=orka|Phascolarctos cinereus=koala|Rattus norvegicus=bruine rat|Mus musculus=huismuis|Sus scrofa=wild zwijn|Cervus elaphus=edelhert|Oryctolagus cuniculus=konijn|Passer domesticus=huismus|Turdus merula=merel|Pica pica=ekster|Cygnus olor=knobbelzwaan|Bubo bubo=oehoe|Anas platyrhynchos=wilde eend|Apis mellifera=honingbij|Danaus plexippus=monarchvlinder|Carcharodon carcharias=witte haai",
);
pair(
  12,
  "Welk ingrediënt hoort als basis bij @?",
  "Welke bereiding of drank past het best bij @?",
  "guacamole=avocado|hummus=kikkererwten|pesto genovese=basilicum|tofu=sojabonen|polenta=maïsmeel|marsepein=amandelen|tahini=sesamzaad|risotto=rijst|zuurkool=witte kool|frieten in een Belgische frituur=aardappelen|falafel van tuinbonen=tuinbonen|havermoutpap=haver|omelet=eieren|pindakaas=pinda’s|espresso=koffiebonen|matcha=groene theebladeren|chocolade=cacaobonen|appelmoes=appels|rozijnen=druiven|couscous van durum=tarwegries|boekweitnoedels=boekweit|snert=spliterwten|kokosmelk=kokosvruchtvlees|tomatenpuree=tomaten|mango lassi=mango|yoghurt van de koe=koemelk|maple syrup=sap van de esdoorn|sambal oelek=rode pepers|traditionele wasabi=wortelstok van de wasabiplant",
);
pair(
  13,
  "Welk merk of bedrijf herken je aan @?",
  "Wat is kenmerkend voor het bekende beeldmerk van @?",
  "een aangebeten appel=Apple|de Swoosh=Nike|drie strepen op sportschoenen=Adidas|de gouden bogen=McDonald’s|vier verbonden ringen=Audi|een ster met drie punten in een cirkel op auto’s=Mercedes-Benz|een springende katachtige op sportkleding=Puma|een krokodil op poloshirts=Lacoste|een schelp bij tankstations=Shell|een groene sirene op koffiebekers=Starbucks|een rood vlak met een witte afspeeldriehoek=YouTube|een groene cirkel met drie gebogen geluidslijnen=Spotify|een wit spook op geel=Snapchat|een gestileerd wit cameraatje in een kleurverloop=Instagram|een witte telefoon in een groene tekstballon=WhatsApp|een rode N van lint=Netflix|een glimlachpijl van A naar Z=Amazon|twee rode stieren voor een gele zon=Red Bull|een steigerend zwart paard op een geel schild=Ferrari|een gouden stier op een zwart schild=Lamborghini|een blauw-geel ovaal op een rechthoek bij een meubelwinkel=IKEA|een geel prijskaartje met zwarte winkelnaam=Best Buy|een rode roos van concentrische cirkels bij een Amerikaanse winkelketen=Target|een swooshvormige witte golf tussen rood en blauw bij een colamerk=Pepsi|een gouden kroon met vijf uiteinden op een horloge=Rolex|een blauwe vogel vóór de naamswijziging naar X=Twitter|een gestileerde blauwe duim bij de like-knop=Facebook",
);
for (let i = 1; i <= 26; i++) {
  let n = i + 2,
    choices = rangeAround(n);
  if (i <= 7) {
    add(
      14,
      "Je haalt in een race de nummer " + n + " in. Op welke plek lig je nu?",
      n,
      "Je neemt de plek van de ingehaalde loper over.",
      choices,
    );
    add(
      14,
      "Een klok slaat " +
        n +
        " keer met steeds 2 seconden ertussen. Hoeveel seconden zitten tussen de eerste en laatste slag?",
      2 * (n - 1),
      "Er zijn " + (n - 1) + " tussenpozen van 2 seconden.",
      rangeAround(2 * n - 2),
    );
    add(
      14,
      "Je pakt " +
        i +
        " van de " +
        (n + 5) +
        " knikkers van tafel. Hoeveel heb je in je hand als die eerst leeg was?",
      i,
      "Alleen de gepakte knikkers zitten in je hand.",
      rangeAround(i),
    );
    add(
      14,
      "Een pen en een map kosten samen " +
        (2 * i + 100) +
        " cent. De map kost 100 cent meer. Hoeveel cent kost de pen?",
      i,
      "Trek 100 af en deel het restant door twee.",
      rangeAround(i),
    );
  }
  add(
    8,
    "Een team wint " +
      n +
      " keer en speelt " +
      i +
      " keer gelijk. Hoeveel punten bij drie per zege en één per gelijkspel?",
    3 * n + i,
    n + " × 3 + " + i + " = " + (3 * n + i) + ".",
    rangeAround(3 * n + i),
  );
  add(
    2,
    "Hoeveel meter zwem je met " + n * 2 + " banen van 25 meter?",
    50 * n,
    "Elke baan telt voor 25 meter.",
    [25 * n, 50 * n, 50 * n + 25, 100 * n],
  );
  add(
    10,
    "Hoeveel tellen duren " +
      n +
      " volledige maten in vierkwartsmaat als je kwartnoten telt?",
    4 * n,
    "Vier tellen per maat maal " + n + ".",
    rangeAround(4 * n),
  );
  add(
    0,
    "Hoeveel minuten zitten er in " + n + " uur en " + i + " minuten?",
    60 * n + i,
    "Elk uur telt 60 minuten. Tel de losse minuten erbij op.",
    rangeAround(60 * n + i),
  );
}
function rangeAround(n) {
  return [n - 1, n, n + 1, n + 2, n + 3];
}
const puzzles = [
  [
    "Hoeveel maanden hebben minstens 28 dagen?",
    12,
    "Zelfs februari heeft er minstens 28.",
  ],
  [
    "Hoe vaak kun je letterlijk 5 van 25 aftrekken voordat het getal verandert?",
    1,
    "Na de eerste keer staat er 20.",
  ],
  [
    "Een boer heeft 17 schapen. Op 9 na lopen ze weg. Hoeveel blijven er?",
    9,
    "Op negen na betekent dat er negen achterblijven.",
  ],
  [
    "Twee vaders en twee zonen zijn samen met zo weinig mogelijk mensen. Hoeveel zijn dat?",
    3,
    "Een opa, zijn zoon en zijn kleinzoon.",
  ],
  [
    "Hoeveel keer komt de letter f voor in het woord olifantenfamilie?",
    2,
    "Er staat een f in olifanten en een in familie.",
  ],
  [
    "Een haan zit op een dak. Hoeveel eieren legt hij daar?",
    0,
    "Een haan legt geen eieren.",
  ],
  [
    "Je hebt vier pillendoosjes. Je opent direct het eerste en daarna elk halfuur een volgend doosje. Hoeveel minuten tot het laatste?",
    90,
    "Er zijn drie tussenpozen van 30 minuten.",
  ],
  [
    "Hoeveel dieren van elke soort nam Mozes mee op zijn ark volgens het bekende Bijbelverhaal?",
    0,
    "In het verhaal bouwt Noach de ark.",
  ],
  [
    "Vier katten vangen ieder één speelgoedmuis in vier minuten. Hoeveel minuten hebben acht even snelle katten nodig voor acht muizen tegelijk?",
    4,
    "Elke kat heeft één muis en ze beginnen tegelijk.",
  ],
  [
    "Een vijver is op dag 30 volledig bedekt met kroos. Elke dag verdubbelt de bedekking. Op welke dag was hij half bedekt?",
    29,
    "Eén verdubbeling vóór dag 30 was de helft bedekt.",
  ],
  [
    "Hoeveel aarde ligt er in een volledig leeg gat van twee kubieke meter?",
    0,
    "Het gat is leeg.",
  ],
  [
    "Wat is 30 gedeeld door een half, plus 10?",
    70,
    "Delen door een half verdubbelt. Daarna tel je tien op.",
  ],
  [
    "Een dobbelsteen wordt eenmaal recht doormidden gesneden, zonder kruimels. Hoeveel losse stukken krijg je?",
    2,
    "Eén rechte snede door het midden maakt twee helften.",
  ],
  [
    "Zes glazen staan op tafel. Twee vallen om zonder van tafel te vallen. Hoeveel glazen staan nog rechtop?",
    4,
    "Twee liggen op hun kant.",
  ],
  [
    "Een gezin heeft vier dochters. Ze delen precies één broer. Hoeveel kinderen zijn het?",
    5,
    "Dezelfde broer telt maar één keer mee.",
  ],
  [
    "Mila heeft drie zussen en één broer. Hoeveel zussen heeft haar broer?",
    4,
    "Mila is zelf ook een zus.",
  ],
  [
    "Hoeveel cijfers 9 schrijf je bij alle gehele getallen van 1 tot en met 100?",
    20,
    "Tien keer als eenheid en tien keer als tiental. In 99 staan er twee.",
  ],
  [
    "Je vouwt een vel papier drie keer precies dubbel. Hoeveel lagen zijn er?",
    8,
    "Bij iedere vouw verdubbelt het aantal lagen.",
  ],
  [
    "Hoeveel hoeken heeft een vierkant nadat je één hoek met een rechte snede tussen twee aangrenzende zijden afknipt?",
    5,
    "Eén hoek verdwijnt en er ontstaan er twee.",
  ],
  [
    "Hoeveel jaardagen viert iemand op 29 februari van 2001 tot en met 2015 als die alleen op die datum viert?",
    3,
    "In 2004, 2008 en 2012 kwam de datum voor.",
  ],
  [
    "Wat is het kleinste gehele getal dat groter is dan min drie?",
    -2,
    "Op de getallenlijn komt min twee direct na min drie.",
  ],
  [
    "Je staat op de begane grond en gaat drie verdiepingen omhoog, daarna twee omlaag. Op welke verdieping ben je?",
    1,
    "De begane grond telt als nul.",
  ],
  [
    "Hoeveel seconden zitten er in een kwart van een minuut?",
    15,
    "Een minuut telt 60 seconden en een kwart daarvan is 15.",
  ],
  [
    "Hoeveel kanten heeft één gewone munt als je de rand meetelt?",
    3,
    "Twee platte zijden en één rand.",
  ],
  [
    "Bij een vergadering schudden zes mensen elkaar allemaal precies één keer de hand. Hoeveel handdrukken zijn er?",
    15,
    "Zes maal vijf gedeeld door twee, want een handdruk telt voor twee mensen.",
  ],
  [
    "Een slak klimt overdag drie meter en glijdt ’s nachts twee meter terug. Op welke dag bereikt hij voor het eerst de top van een paal van vijf meter?",
    3,
    "Op dag drie begint hij op twee meter en bereikt de top vóór de nacht.",
  ],
];
for (const [q, a, why] of puzzles) add(14, q, a, why, rangeAround(a));
