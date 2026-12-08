/* ==========================================================================
   GOVS – Daten
   --------------------------------------------------------------------------
   STAND: Datum der letzten Prüfung. Bitte bei jeder Änderung anpassen.

   So aktualisierst du einen Eintrag:
   1. Eintrag über das Kürzel suchen (z. B.  id: "TX").
   2. Felder ändern – jedes Feld ist unten in FELDER erklärt.
   3. Ganz oben STAND auf das heutige Datum setzen.
   4. In sw.js die Cache-Version (VERSION) um eins hochzählen.
   Der Lernfortschritt hängt am Kürzel (id), nicht am Namen – er bleibt
   also erhalten, wenn ein neuer Gouverneur eingetragen wird.

   FELDER
   id            Kürzel (zweistellig, nicht ändern)
   staat         Name des Staats/Gebiets
   alias         weitere Suchbegriffe (z. B. deutscher Name)
   typ           "staat" | "dc" | "territorium"
   hauptstadt    Hauptstadt
   region        "Northeast" | "Midwest" | "South" | "West" | "Territorien"
   beitritt      Reihenfolge des Beitritts zur Union (1–50), sonst null
   beitrittJahr  Jahr des Beitritts, sonst null
   grid          [Spalte, Zeile] auf der Kachelkarte
   titel         Amtsbezeichnung ("Gouverneur", "Gouverneurin", "Bürgermeisterin" …)
   name          Name der Amtsperson (gewählt bzw. amtierend)
   partei        "D" | "R" | "I" | "PNP"  (I = parteilos)
   geschlecht    "w" | "m"
   geburtsjahr   Jahr oder null (unbekannt)
   seit          Amtsantritt "JJJJ-MM-TT" (oder "JJJJ-MM", wenn der Tag noch
                 nicht feststeht). Liegt das Datum in der Zukunft, zeigt die
                 App den Vorgänger als „amtierend bis …“.
   wiedergewaehlt  Jahr der letzten Wiederwahl oder null
   vorgaenger    {name, partei, von, bis} – nur, wenn gerade ein Wechsel ansteht
   amtsende      reguläres Ende der Amtszeit "JJJJ-MM"
   wahl          Jahr der nächsten regulären Wahl
   amtszeitJahre Länge einer Amtszeit (meist 4, NH/VT: 2)
   begrenzt      true = Staat hat Amtszeitbegrenzung
   begrenzung    Kurzbeschreibung der Regel
   letzteAmtszeit true = darf nicht erneut antreten
   vize          Vize-Gouverneur/in ab Amtsantritt (Text) oder null
   fakten        2–4 kurze Fakten (Name der Person darf vorkommen –
                 die App schwärzt ihn im Quiz automatisch)
   ========================================================================== */

const STAND = "2026-12-07";

const GOVS = [
  // ---------------------------------------------------------------- NORTHEAST
  { id:"CT", staat:"Connecticut", alias:[], typ:"staat", hauptstadt:"Hartford", region:"Northeast", beitritt:5, beitrittJahr:1788, grid:[9,3],
    titel:"Gouverneur", name:"Ned Lamont", partei:"D", geschlecht:"m", geburtsjahr:1954,
    seit:"2019-01-09", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Susan Bysiewicz (D)",
    fakten:["Ned Lamont war Unternehmer im Kabelfernsehgeschäft, bevor er in die Politik ging.",
            "2006 schlug er Senator Joe Lieberman in der demokratischen Vorwahl.",
            "Im November 2026 wurde er für eine dritte Amtszeit gewählt."] },

  { id:"ME", staat:"Maine", alias:[], typ:"staat", hauptstadt:"Augusta", region:"Northeast", beitritt:23, beitrittJahr:1820, grid:[10,0],
    titel:"Gouverneurin", name:"Hannah Pingree", partei:"D", geschlecht:"w", geburtsjahr:1976,
    seit:"2027-01-06", wiedergewaehlt:null, vorgaenger:{name:"Janet Mills", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:null,
    fakten:["Hannah Pingree war Sprecherin des Repräsentantenhauses von Maine.",
            "Ihre Mutter ist die US-Abgeordnete Chellie Pingree.",
            "Maine hat keinen Vize-Gouverneur – Nachfolger wäre der Präsident des Staatssenats."] },

  { id:"MA", staat:"Massachusetts", alias:[], typ:"staat", hauptstadt:"Boston", region:"Northeast", beitritt:6, beitrittJahr:1788, grid:[9,2],
    titel:"Gouverneurin", name:"Maura Healey", partei:"D", geschlecht:"w", geburtsjahr:1971,
    seit:"2023-01-05", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Kim Driscoll (D)",
    fakten:["Maura Healey war von 2015 bis 2023 Attorney General von Massachusetts.",
            "Sie ist – zusammen mit Tina Kotek – eine der ersten offen lesbischen Gouverneurinnen der USA.",
            "In jungen Jahren spielte sie Profi-Basketball in Österreich."] },

  { id:"NH", staat:"New Hampshire", alias:[], typ:"staat", hauptstadt:"Concord", region:"Northeast", beitritt:9, beitrittJahr:1788, grid:[10,1],
    titel:"Gouverneurin", name:"Kelly Ayotte", partei:"R", geschlecht:"w", geburtsjahr:1968,
    seit:"2025-01-09", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:2,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:null,
    fakten:["Kelly Ayotte war von 2011 bis 2017 US-Senatorin.",
            "Davor war sie Attorney General von New Hampshire.",
            "New Hampshire wählt seinen Gouverneur alle zwei Jahre."] },

  { id:"NJ", staat:"New Jersey", alias:[], typ:"staat", hauptstadt:"Trenton", region:"Northeast", beitritt:3, beitrittJahr:1787, grid:[8,3],
    titel:"Gouverneurin", name:"Mikie Sherrill", partei:"D", geschlecht:"w", geburtsjahr:1972,
    seit:"2026-01-20", wiedergewaehlt:null, vorgaenger:null, amtsende:"2030-01", wahl:2029, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Shirley Emehelu (D)",
    fakten:["Mikie Sherrill flog früher Hubschrauber für die US Navy.",
            "Von 2019 bis 2026 saß sie im US-Repräsentantenhaus.",
            "Seit November 2026 ist Shirley Emehelu ihre Vize – erstmals führen zwei Frauen New Jersey."] },

  { id:"NY", staat:"New York", alias:[], typ:"staat", hauptstadt:"Albany", region:"Northeast", beitritt:11, beitrittJahr:1788, grid:[8,2],
    titel:"Gouverneurin", name:"Kathy Hochul", partei:"D", geschlecht:"w", geburtsjahr:1958,
    seit:"2021-08-24", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Adrienne Adams (D)",
    fakten:["Kathy Hochul ist die erste Gouverneurin New Yorks.",
            "Sie rückte 2021 als Vize nach dem Rücktritt von Andrew Cuomo auf.",
            "Ihre neue Vize Adrienne Adams war Sprecherin des New Yorker Stadtrats."] },

  { id:"PA", staat:"Pennsylvania", alias:["Pennsylvanien"], typ:"staat", hauptstadt:"Harrisburg", region:"Northeast", beitritt:2, beitrittJahr:1787, grid:[7,3],
    titel:"Gouverneur", name:"Josh Shapiro", partei:"D", geschlecht:"m", geburtsjahr:1973,
    seit:"2023-01-17", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:"Austin Davis (D)",
    fakten:["Josh Shapiro war von 2017 bis 2023 Attorney General von Pennsylvania.",
            "2025 wurde auf die Gouverneursresidenz in Harrisburg ein Brandanschlag verübt.",
            "Er gilt als möglicher Präsidentschaftskandidat."] },

  { id:"RI", staat:"Rhode Island", alias:[], typ:"staat", hauptstadt:"Providence", region:"Northeast", beitritt:13, beitrittJahr:1790, grid:[10,3],
    titel:"Gouverneurin", name:"Helena Foulkes", partei:"D", geschlecht:"w", geburtsjahr:1964,
    seit:"2027-01-05", wiedergewaehlt:null, vorgaenger:{name:"Dan McKee", partei:"D", von:2021, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Sabina Matos (D)",
    fakten:["Helena Foulkes war Präsidentin von CVS Pharmacy und Chefin von Hudson's Bay.",
            "Sie besiegte Amtsinhaber Dan McKee in der Vorwahl – das gab es zuletzt 1994.",
            "Sie ist nach Gina Raimondo die zweite Gouverneurin von Rhode Island."] },

  { id:"VT", staat:"Vermont", alias:[], typ:"staat", hauptstadt:"Montpelier", region:"Northeast", beitritt:14, beitrittJahr:1791, grid:[9,1],
    titel:"Gouverneur", name:"Phil Scott", partei:"R", geschlecht:"m", geburtsjahr:1958,
    seit:"2017-01-05", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:2,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Molly Gray (D)",
    fakten:["Phil Scott ist Republikaner im sehr demokratisch wählenden Vermont.",
            "Früher fuhr er Stockcar-Rennen.",
            "Sein Vize ab 2027 ist Demokratin Molly Gray – in Vermont wird der Vize getrennt gewählt."] },

  // ---------------------------------------------------------------- MIDWEST
  { id:"IL", staat:"Illinois", alias:[], typ:"staat", hauptstadt:"Springfield", region:"Midwest", beitritt:21, beitrittJahr:1818, grid:[5,2],
    titel:"Gouverneur", name:"JB Pritzker", partei:"D", geschlecht:"m", geburtsjahr:1965,
    seit:"2019-01-14", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Christian Mitchell (D)",
    fakten:["JB Pritzker ist Milliardär und Miterbe der Hyatt-Hotelfamilie.",
            "2026 gewann er eine dritte Amtszeit.",
            "Sein neuer Vize Christian Mitchell ist der erste Schwarze Mann in diesem Amt in Illinois."] },

  { id:"IN", staat:"Indiana", alias:[], typ:"staat", hauptstadt:"Indianapolis", region:"Midwest", beitritt:19, beitrittJahr:1816, grid:[5,3],
    titel:"Gouverneur", name:"Mike Braun", partei:"R", geschlecht:"m", geburtsjahr:1954,
    seit:"2025-01-13", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 8 Jahre in 12 Jahren", letzteAmtszeit:false,
    vize:"Micah Beckwith (R)",
    fakten:["Mike Braun war von 2019 bis 2025 US-Senator.",
            "Vorher führte er ein Großhandelsunternehmen für Autoteile.",
            "Sein Vize Micah Beckwith wurde auf dem Parteitag gegen Brauns Wunschkandidaten gewählt."] },

  { id:"IA", staat:"Iowa", alias:[], typ:"staat", hauptstadt:"Des Moines", region:"Midwest", beitritt:29, beitrittJahr:1846, grid:[4,3],
    titel:"Gouverneur", name:"Rob Sand", partei:"D", geschlecht:"m", geburtsjahr:1983,
    seit:"2027-01", wiedergewaehlt:null, vorgaenger:{name:"Kim Reynolds", partei:"R", von:2017, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Dave Muhlbauer (D)",
    fakten:["Rob Sand ist seit 2019 State Auditor von Iowa.",
            "Als Staatsanwalt verfolgte er einen der größten Lotteriebetrugsfälle der USA.",
            "Er holte Iowa 2026 für die Demokraten zurück – sein Vize ist ein Farmer aus dem Westen des Staates."] },

  { id:"KS", staat:"Kansas", alias:[], typ:"staat", hauptstadt:"Topeka", region:"Midwest", beitritt:34, beitrittJahr:1861, grid:[3,5],
    titel:"Gouverneurin", name:"Cindy Holscher", partei:"D", geschlecht:"w", geburtsjahr:null,
    seit:"2027-01-11", wiedergewaehlt:null, vorgaenger:{name:"Laura Kelly", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"KC Ohaebosim (D)",
    fakten:["Cindy Holscher war Staatssenatorin aus Overland Park.",
            "Erstmals in der Geschichte von Kansas folgt eine gewählte Demokratin auf einen demokratischen Amtsinhaber.",
            "Mit rund 0,8 Prozentpunkten war ihr Sieg der knappste aller Gouverneurswahlen 2026.",
            "Ihr Vize KC Ohaebosim wird der erste Schwarze Vize-Gouverneur von Kansas."] },

  { id:"MI", staat:"Michigan", alias:[], typ:"staat", hauptstadt:"Lansing", region:"Midwest", beitritt:26, beitrittJahr:1837, grid:[6,2],
    titel:"Gouverneurin", name:"Jocelyn Benson", partei:"D", geschlecht:"w", geburtsjahr:1977,
    seit:"2027-01-01", wiedergewaehlt:null, vorgaenger:{name:"Gretchen Whitmer", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"Winnie Brinks (D)",
    fakten:["Jocelyn Benson war von 2019 bis 2027 Secretary of State von Michigan.",
            "Mit Winnie Brinks bildet sie das erste rein weibliche Gouverneurs-Duo Michigans.",
            "Sie besiegte den Republikaner John James."] },

  { id:"MN", staat:"Minnesota", alias:[], typ:"staat", hauptstadt:"Saint Paul", region:"Midwest", beitritt:32, beitrittJahr:1858, grid:[4,2],
    titel:"Gouverneurin", name:"Amy Klobuchar", partei:"D", geschlecht:"w", geburtsjahr:1960,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Tim Walz", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Ben Schierer (D)",
    fakten:["Amy Klobuchar war seit 2007 US-Senatorin für Minnesota.",
            "2020 bewarb sie sich um die Präsidentschaftskandidatur der Demokraten.",
            "Sie trat an, nachdem Tim Walz im Januar 2026 auf eine dritte Amtszeit verzichtet hatte.",
            "In Minnesota heißen die Demokraten DFL (Democratic-Farmer-Labor)."] },

  { id:"MO", staat:"Missouri", alias:[], typ:"staat", hauptstadt:"Jefferson City", region:"Midwest", beitritt:24, beitrittJahr:1821, grid:[4,4],
    titel:"Gouverneur", name:"Mike Kehoe", partei:"R", geschlecht:"m", geburtsjahr:1962,
    seit:"2025-01-13", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"David Wasinger (R)",
    fakten:["Mike Kehoe war von 2018 bis 2025 Vize-Gouverneur von Missouri.",
            "Vorher war er Unternehmer im Autohandel."] },

  { id:"NE", staat:"Nebraska", alias:[], typ:"staat", hauptstadt:"Lincoln", region:"Midwest", beitritt:37, beitrittJahr:1867, grid:[3,4],
    titel:"Gouverneur", name:"Jim Pillen", partei:"R", geschlecht:"m", geburtsjahr:1955,
    seit:"2023-01-05", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:"Joe Kelly (R)",
    fakten:["Jim Pillen ist Tierarzt und Schweinezüchter.",
            "Er spielte Football für die Nebraska Cornhuskers.",
            "Nebraska hat als einziger Staat ein Einkammerparlament."] },

  { id:"ND", staat:"North Dakota", alias:["Norddakota"], typ:"staat", hauptstadt:"Bismarck", region:"Midwest", beitritt:39, beitrittJahr:1889, grid:[3,2],
    titel:"Gouverneur", name:"Kelly Armstrong", partei:"R", geschlecht:"m", geburtsjahr:1976,
    seit:"2024-12-15", wiedergewaehlt:null, vorgaenger:null, amtsende:"2028-12", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"Michelle Strinden (R)",
    fakten:["Kelly Armstrong war von 2019 bis 2024 US-Abgeordneter.",
            "In North Dakota beginnt die Amtszeit schon im Dezember nach der Wahl."] },

  { id:"OH", staat:"Ohio", alias:[], typ:"staat", hauptstadt:"Columbus", region:"Midwest", beitritt:17, beitrittJahr:1803, grid:[6,3],
    titel:"Gouverneurin", name:"Amy Acton", partei:"D", geschlecht:"w", geburtsjahr:1966,
    seit:"2027-01-11", wiedergewaehlt:null, vorgaenger:{name:"Mike DeWine", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"David Pepper (D)",
    fakten:["Amy Acton ist Ärztin und leitete in der Corona-Pandemie das Gesundheitsministerium von Ohio.",
            "Sie wird die erste Gouverneurin Ohios.",
            "Sie besiegte den Unternehmer Vivek Ramaswamy."] },

  { id:"SD", staat:"South Dakota", alias:["Süddakota"], typ:"staat", hauptstadt:"Pierre", region:"Midwest", beitritt:40, beitrittJahr:1889, grid:[3,3],
    titel:"Gouverneur", name:"Larry Rhoden", partei:"R", geschlecht:"m", geburtsjahr:1959,
    seit:"2025-01-25", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Tony Venhuizen (R)",
    fakten:["Larry Rhoden rückte 2025 nach, als Kristi Noem US-Heimatschutzministerin wurde.",
            "Er ist Rancher.",
            "2026 wurde er erstmals selbst zum Gouverneur gewählt."] },

  { id:"WI", staat:"Wisconsin", alias:[], typ:"staat", hauptstadt:"Madison", region:"Midwest", beitritt:30, beitrittJahr:1848, grid:[5,1],
    titel:"Gouverneur", name:"David Crowley", partei:"D", geschlecht:"m", geburtsjahr:1986,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Tony Evers", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Sara Godlewski (D)",
    fakten:["David Crowley ist seit 2020 County Executive von Milwaukee County.",
            "Er wird der erste Schwarze Gouverneur Wisconsins.",
            "Im Vorwahlkampf stieg er aus und kehrte mit Unterstützung von Tony Evers zurück."] },

  // ---------------------------------------------------------------- SOUTH
  { id:"AL", staat:"Alabama", alias:[], typ:"staat", hauptstadt:"Montgomery", region:"South", beitritt:22, beitrittJahr:1819, grid:[6,6],
    titel:"Gouverneur", name:"Tommy Tuberville", partei:"R", geschlecht:"m", geburtsjahr:1954,
    seit:"2027-01-18", wiedergewaehlt:null, vorgaenger:{name:"Kay Ivey", partei:"R", von:2017, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"John Wahl (R)",
    fakten:["Tommy Tuberville war College-Football-Trainer, unter anderem in Auburn.",
            "Von 2021 bis 2027 war er US-Senator für Alabama.",
            "2026 schlug er Doug Jones – denselben Gegner wie bei der Senatswahl 2020."] },

  { id:"AR", staat:"Arkansas", alias:[], typ:"staat", hauptstadt:"Little Rock", region:"South", beitritt:25, beitrittJahr:1836, grid:[4,5],
    titel:"Gouverneurin", name:"Sarah Huckabee Sanders", partei:"R", geschlecht:"w", geburtsjahr:1982,
    seit:"2023-01-10", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:true,
    vize:"Leslie Rutledge (R)",
    fakten:["Sarah Huckabee Sanders war von 2017 bis 2019 Pressesprecherin des Weißen Hauses.",
            "Ihr Vater Mike Huckabee war ebenfalls Gouverneur von Arkansas.",
            "Sie ist die erste Gouverneurin von Arkansas."] },

  { id:"DE", staat:"Delaware", alias:[], typ:"staat", hauptstadt:"Dover", region:"South", beitritt:1, beitrittJahr:1787, grid:[9,4],
    titel:"Gouverneur", name:"Matt Meyer", partei:"D", geschlecht:"m", geburtsjahr:null,
    seit:"2025-01-21", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"Kyle Evans Gay (D)",
    fakten:["Matt Meyer war County Executive von New Castle County.",
            "In der Vorwahl 2024 besiegte er die damalige Vize-Gouverneurin Bethany Hall-Long.",
            "Delaware trat als erster Staat der Union bei."] },

  { id:"FL", staat:"Florida", alias:[], typ:"staat", hauptstadt:"Tallahassee", region:"South", beitritt:27, beitrittJahr:1845, grid:[8,7],
    titel:"Gouverneur", name:"Byron Donalds", partei:"R", geschlecht:"m", geburtsjahr:1978,
    seit:"2027-01-05", wiedergewaehlt:null, vorgaenger:{name:"Ron DeSantis", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Bryan Ávila (R)",
    fakten:["Byron Donalds ist seit 2021 US-Abgeordneter für die Gegend um Naples.",
            "Er ist der erste Schwarze, der in Florida ein landesweites Amt gewann.",
            "Er siegte nur knapp (rund 1,3 Punkte) gegen David Jolly."] },

  { id:"GA", staat:"Georgia", alias:[], typ:"staat", hauptstadt:"Atlanta", region:"South", beitritt:4, beitrittJahr:1788, grid:[7,6],
    titel:"Gouverneurin", name:"Keisha Lance Bottoms", partei:"D", geschlecht:"w", geburtsjahr:1970,
    seit:"2027-01-12", wiedergewaehlt:null, vorgaenger:{name:"Brian Kemp", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Josh McLaurin (D)",
    fakten:["Keisha Lance Bottoms war von 2018 bis 2022 Bürgermeisterin von Atlanta.",
            "Sie ist die erste Schwarze Frau, die in einem US-Bundesstaat zur Gouverneurin gewählt wurde.",
            "Zugleich wird sie die erste Gouverneurin Georgias."] },

  { id:"KY", staat:"Kentucky", alias:[], typ:"staat", hauptstadt:"Frankfort", region:"South", beitritt:15, beitrittJahr:1792, grid:[5,4],
    titel:"Gouverneur", name:"Andy Beshear", partei:"D", geschlecht:"m", geburtsjahr:1977,
    seit:"2019-12-10", wiedergewaehlt:2023, vorgaenger:null, amtsende:"2027-12", wahl:2027, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:"Jacqueline Coleman (D)",
    fakten:["Andy Beshears Vater Steve Beshear war ebenfalls Gouverneur von Kentucky.",
            "Vorher war er Attorney General von Kentucky.",
            "Er gilt als möglicher Präsidentschaftskandidat 2028."] },

  { id:"LA", staat:"Louisiana", alias:[], typ:"staat", hauptstadt:"Baton Rouge", region:"South", beitritt:18, beitrittJahr:1812, grid:[4,6],
    titel:"Gouverneur", name:"Jeff Landry", partei:"R", geschlecht:"m", geburtsjahr:1970,
    seit:"2024-01-08", wiedergewaehlt:null, vorgaenger:null, amtsende:"2028-01", wahl:2027, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Billy Nungesser (R)",
    fakten:["Jeff Landry war von 2016 bis 2024 Attorney General von Louisiana.",
            "Davor saß er im US-Repräsentantenhaus.",
            "Louisiana wählt seinen Gouverneur in ungeraden Jahren."] },

  { id:"MD", staat:"Maryland", alias:[], typ:"staat", hauptstadt:"Annapolis", region:"South", beitritt:7, beitrittJahr:1788, grid:[8,4],
    titel:"Gouverneur", name:"Wes Moore", partei:"D", geschlecht:"m", geburtsjahr:1978,
    seit:"2023-01-18", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:"Aruna Miller (D)",
    fakten:["Wes Moore ist der erste Schwarze Gouverneur Marylands.",
            "Er ist Army-Veteran und Bestsellerautor.",
            "Vorher leitete er die Armutsbekämpfungs-Stiftung Robin Hood."] },

  { id:"MS", staat:"Mississippi", alias:[], typ:"staat", hauptstadt:"Jackson", region:"South", beitritt:20, beitrittJahr:1817, grid:[5,6],
    titel:"Gouverneur", name:"Tate Reeves", partei:"R", geschlecht:"m", geburtsjahr:1974,
    seit:"2020-01-14", wiedergewaehlt:2023, vorgaenger:null, amtsende:"2028-01", wahl:2027, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:true,
    vize:"Delbert Hosemann (R)",
    fakten:["Tate Reeves war von 2012 bis 2020 Vize-Gouverneur von Mississippi.",
            "Davor war er State Treasurer."] },

  { id:"NC", staat:"North Carolina", alias:["Nord-Carolina","Nordkarolina"], typ:"staat", hauptstadt:"Raleigh", region:"South", beitritt:12, beitrittJahr:1789, grid:[6,5],
    titel:"Gouverneur", name:"Josh Stein", partei:"D", geschlecht:"m", geburtsjahr:1966,
    seit:"2025-01-01", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Rachel Hunt (D)",
    fakten:["Josh Stein war von 2017 bis 2025 Attorney General von North Carolina.",
            "Er ist der erste jüdische Gouverneur des Staates."] },

  { id:"OK", staat:"Oklahoma", alias:[], typ:"staat", hauptstadt:"Oklahoma City", region:"South", beitritt:46, beitrittJahr:1907, grid:[3,6],
    titel:"Gouverneur", name:"Mike Mazzei", partei:"R", geschlecht:"m", geburtsjahr:1965,
    seit:"2027-01-11", wiedergewaehlt:null, vorgaenger:{name:"Kevin Stitt", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"T. W. Shannon (R)",
    fakten:["Mike Mazzei saß von 2004 bis 2016 im Senat von Oklahoma.",
            "Unter Kevin Stitt war er 2019–2020 Budgetminister.",
            "In der Stichwahl schlug er Attorney General Gentner Drummond."] },

  { id:"SC", staat:"South Carolina", alias:["Süd-Carolina","Südkarolina"], typ:"staat", hauptstadt:"Columbia", region:"South", beitritt:8, beitrittJahr:1788, grid:[7,5],
    titel:"Gouverneur", name:"Alan Wilson", partei:"R", geschlecht:"m", geburtsjahr:1973,
    seit:"2027-01-13", wiedergewaehlt:null, vorgaenger:{name:"Henry McMaster", partei:"R", von:2017, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Mike Reichenbach (R)",
    fakten:["Alan Wilson ist seit 2011 Attorney General von South Carolina.",
            "Sein Vater ist der US-Abgeordnete Joe Wilson.",
            "In der Stichwahl schlug er Vize-Gouverneurin Pamela Evette."] },

  { id:"TN", staat:"Tennessee", alias:[], typ:"staat", hauptstadt:"Nashville", region:"South", beitritt:16, beitrittJahr:1796, grid:[5,5],
    titel:"Gouverneurin", name:"Marsha Blackburn", partei:"R", geschlecht:"w", geburtsjahr:1952,
    seit:"2027-01-17", wiedergewaehlt:null, vorgaenger:{name:"Bill Lee", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:null,
    fakten:["Marsha Blackburn ist seit 2019 US-Senatorin für Tennessee.",
            "Sie wird die erste Gouverneurin Tennessees.",
            "Als Gouverneurin darf sie ihre eigene Nachfolge im US-Senat ernennen.",
            "In Tennessee trägt der Präsident des Staatssenats den Titel Vize-Gouverneur."] },

  { id:"TX", staat:"Texas", alias:[], typ:"staat", hauptstadt:"Austin", region:"South", beitritt:28, beitrittJahr:1845, grid:[3,7],
    titel:"Gouverneurin", name:"Gina Hinojosa", partei:"D", geschlecht:"w", geburtsjahr:1973,
    seit:"2027-01-19", wiedergewaehlt:null, vorgaenger:{name:"Greg Abbott", partei:"R", von:2015, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Vikki Goodwin (D)",
    fakten:["Gina Hinojosa sitzt seit 2017 für Austin im texanischen Repräsentantenhaus.",
            "Sie besiegte Amtsinhaber Greg Abbott und wird die erste Latina im Amt.",
            "Sie ist die erste Demokratin an der Spitze von Texas seit Ann Richards (1991–1995)."] },

  { id:"VA", staat:"Virginia", alias:["Virginien"], typ:"staat", hauptstadt:"Richmond", region:"South", beitritt:10, beitrittJahr:1788, grid:[7,4],
    titel:"Gouverneurin", name:"Abigail Spanberger", partei:"D", geschlecht:"w", geburtsjahr:1979,
    seit:"2026-01-17", wiedergewaehlt:null, vorgaenger:null, amtsende:"2030-01", wahl:2029, amtszeitJahre:4,
    begrenzt:true, begrenzung:"keine direkte Wiederwahl", letzteAmtszeit:true,
    vize:"Ghazala Hashmi (D)",
    fakten:["Abigail Spanberger ist die erste Gouverneurin Virginias.",
            "Früher arbeitete sie als Offizierin für die CIA.",
            "In Virginia darf ein Gouverneur nicht direkt wiedergewählt werden."] },

  { id:"WV", staat:"West Virginia", alias:["West-Virginia"], typ:"staat", hauptstadt:"Charleston", region:"South", beitritt:35, beitrittJahr:1863, grid:[6,4],
    titel:"Gouverneur", name:"Patrick Morrisey", partei:"R", geschlecht:"m", geburtsjahr:1967,
    seit:"2025-01-13", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:null,
    fakten:["Patrick Morrisey war von 2013 bis 2025 Attorney General von West Virginia.",
            "West Virginia spaltete sich im Bürgerkrieg von Virginia ab."] },

  // ---------------------------------------------------------------- WEST
  { id:"AK", staat:"Alaska", alias:[], typ:"staat", hauptstadt:"Juneau", region:"West", beitritt:49, beitrittJahr:1959, grid:[0,0],
    titel:"Gouverneur", name:"Jonathan Kreiss-Tomkins", partei:"D", geschlecht:"m", geburtsjahr:1989,
    seit:"2026-12-07", wiedergewaehlt:null, vorgaenger:{name:"Mike Dunleavy", partei:"R", von:2018, bis:2026},
    amtsende:"2030-12", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Zac Johnson (parteilos)",
    fakten:["Jonathan Kreiss-Tomkins ist der erste seit 1998 gewählte demokratische Gouverneur Alaskas.",
            "Von 2013 bis 2023 saß er für Sitka im Repräsentantenhaus von Alaska.",
            "Sein Vize Zac Johnson ist parteilos.",
            "In Alaska beginnt die Amtszeit schon Anfang Dezember."] },

  { id:"AZ", staat:"Arizona", alias:[], typ:"staat", hauptstadt:"Phoenix", region:"West", beitritt:48, beitrittJahr:1912, grid:[1,5],
    titel:"Gouverneurin", name:"Katie Hobbs", partei:"D", geschlecht:"w", geburtsjahr:1969,
    seit:"2023-01-02", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:null,
    fakten:["Katie Hobbs war von 2019 bis 2023 Secretary of State von Arizona.",
            "Sie ist ausgebildete Sozialarbeiterin.",
            "2026 wurde sie gegen Andy Biggs wiedergewählt.",
            "Arizona hat keinen Vize-Gouverneur."] },

  { id:"CA", staat:"California", alias:["Kalifornien"], typ:"staat", hauptstadt:"Sacramento", region:"West", beitritt:31, beitrittJahr:1850, grid:[0,4],
    titel:"Gouverneur", name:"Xavier Becerra", partei:"D", geschlecht:"m", geburtsjahr:1958,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Gavin Newsom", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"Fiona Ma (D)",
    fakten:["Xavier Becerra war von 2021 bis 2025 US-Gesundheitsminister.",
            "Vorher war er Attorney General von Kalifornien und 24 Jahre Kongressabgeordneter.",
            "Er wird der erste Latino-Gouverneur Kaliforniens seit den 1870er-Jahren."] },

  { id:"CO", staat:"Colorado", alias:[], typ:"staat", hauptstadt:"Denver", region:"West", beitritt:38, beitrittJahr:1876, grid:[2,4],
    titel:"Gouverneur", name:"Phil Weiser", partei:"D", geschlecht:"m", geburtsjahr:1968,
    seit:"2027-01-12", wiedergewaehlt:null, vorgaenger:{name:"Jared Polis", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Lesley Dahlkemper (D)",
    fakten:["Phil Weiser ist seit 2019 Attorney General von Colorado.",
            "Früher war er Dekan der juristischen Fakultät der University of Colorado.",
            "Seine Vize Lesley Dahlkemper war Bildungsreporterin beim Radio."] },

  { id:"HI", staat:"Hawaii", alias:[], typ:"staat", hauptstadt:"Honolulu", region:"West", beitritt:50, beitrittJahr:1959, grid:[0,7],
    titel:"Gouverneur", name:"Josh Green", partei:"D", geschlecht:"m", geburtsjahr:1970,
    seit:"2022-12-05", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2030-12", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:true,
    vize:"Derek Kawakami (D)",
    fakten:["Josh Green ist Notfallmediziner.",
            "Von 2018 bis 2022 war er Vize-Gouverneur.",
            "2026 wurde er mit über 72 Prozent wiedergewählt."] },

  { id:"ID", staat:"Idaho", alias:[], typ:"staat", hauptstadt:"Boise", region:"West", beitritt:43, beitrittJahr:1890, grid:[1,2],
    titel:"Gouverneur", name:"Brad Little", partei:"R", geschlecht:"m", geburtsjahr:1954,
    seit:"2019-01-07", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Scott Bedke (R)",
    fakten:["Brad Little ist Rancher aus Emmett.",
            "Von 2009 bis 2019 war er Vize-Gouverneur.",
            "2026 gewann er eine dritte Amtszeit."] },

  { id:"MT", staat:"Montana", alias:[], typ:"staat", hauptstadt:"Helena", region:"West", beitritt:41, beitrittJahr:1889, grid:[2,2],
    titel:"Gouverneur", name:"Greg Gianforte", partei:"R", geschlecht:"m", geburtsjahr:1961,
    seit:"2021-01-04", wiedergewaehlt:2024, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 8 Jahre in 16 Jahren", letzteAmtszeit:true,
    vize:"Kristen Juras (R)",
    fakten:["Greg Gianforte wurde als Software-Unternehmer reich.",
            "Von 2017 bis 2021 war er US-Abgeordneter."] },

  { id:"NV", staat:"Nevada", alias:[], typ:"staat", hauptstadt:"Carson City", region:"West", beitritt:36, beitrittJahr:1864, grid:[1,3],
    titel:"Gouverneur", name:"Aaron Ford", partei:"D", geschlecht:"m", geburtsjahr:1972,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Joe Lombardo", partei:"R", von:2023, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten insgesamt", letzteAmtszeit:false,
    vize:"Sandra Jauregui (D)",
    fakten:["Aaron Ford ist seit 2019 Attorney General von Nevada.",
            "Er besiegte Amtsinhaber Joe Lombardo.",
            "Er wird der erste Schwarze Gouverneur Nevadas."] },

  { id:"NM", staat:"New Mexico", alias:["Neumexiko"], typ:"staat", hauptstadt:"Santa Fe", region:"West", beitritt:47, beitrittJahr:1912, grid:[2,5],
    titel:"Gouverneurin", name:"Deb Haaland", partei:"D", geschlecht:"w", geburtsjahr:1960,
    seit:"2027-01-01", wiedergewaehlt:null, vorgaenger:{name:"Michelle Lujan Grisham", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Stephanie Garcia Richard (D)",
    fakten:["Deb Haaland war von 2021 bis 2025 US-Innenministerin – als erste Native American im Kabinett.",
            "Sie gehört dem Laguna Pueblo an.",
            "Sie wird die erste indigene Gouverneurin eines US-Bundesstaats."] },

  { id:"OR", staat:"Oregon", alias:[], typ:"staat", hauptstadt:"Salem", region:"West", beitritt:33, beitrittJahr:1859, grid:[0,3],
    titel:"Gouverneurin", name:"Tina Kotek", partei:"D", geschlecht:"w", geburtsjahr:1966,
    seit:"2023-01-09", wiedergewaehlt:2026, vorgaenger:null, amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 8 Jahre in 12 Jahren", letzteAmtszeit:true,
    vize:null,
    fakten:["Tina Kotek war fast zehn Jahre Sprecherin des Repräsentantenhauses von Oregon.",
            "Sie ist – zusammen mit Maura Healey – eine der ersten offen lesbischen Gouverneurinnen.",
            "Oregon hat keinen Vize-Gouverneur."] },

  { id:"UT", staat:"Utah", alias:[], typ:"staat", hauptstadt:"Salt Lake City", region:"West", beitritt:45, beitrittJahr:1896, grid:[1,4],
    titel:"Gouverneur", name:"Spencer Cox", partei:"R", geschlecht:"m", geburtsjahr:1975,
    seit:"2021-01-04", wiedergewaehlt:2024, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Deidre Henderson (R)",
    fakten:["Spencer Cox war von 2013 bis 2021 Vize-Gouverneur von Utah.",
            "Als Vorsitzender der Gouverneursvereinigung startete er die Initiative „Disagree Better“."] },

  { id:"WA", staat:"Washington", alias:[], typ:"staat", hauptstadt:"Olympia", region:"West", beitritt:42, beitrittJahr:1889, grid:[0,2],
    titel:"Gouverneur", name:"Bob Ferguson", partei:"D", geschlecht:"m", geburtsjahr:1965,
    seit:"2025-01-15", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:"Denny Heck (D)",
    fakten:["Bob Ferguson war von 2013 bis 2025 Attorney General von Washington.",
            "2017 stoppte er als erster vor Gericht Trumps Einreiseverbot."] },

  { id:"WY", staat:"Wyoming", alias:[], typ:"staat", hauptstadt:"Cheyenne", region:"West", beitritt:44, beitrittJahr:1890, grid:[2,3],
    titel:"Gouverneur", name:"Eric Barlow", partei:"R", geschlecht:"m", geburtsjahr:1966,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Mark Gordon", partei:"R", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 8 Jahre in 16 Jahren", letzteAmtszeit:false,
    vize:null,
    fakten:["Eric Barlow ist Tierarzt und Rancher aus Gillette.",
            "Früher war er Sprecher des Repräsentantenhauses von Wyoming.",
            "In der Vorwahl setzte er sich gegen Trumps Wunschkandidaten durch."] },

  // ---------------------------------------------------------------- D.C. & TERRITORIEN
  { id:"DC", staat:"District of Columbia", alias:["Washington D.C.","Washington DC"], typ:"dc", hauptstadt:"Washington", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[8,5],
    titel:"Bürgermeisterin", name:"Janeese Lewis George", partei:"D", geschlecht:"w", geburtsjahr:1988,
    seit:"2027-01-02", wiedergewaehlt:null, vorgaenger:{name:"Muriel Bowser", partei:"D", von:2015, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:null,
    fakten:["D.C. hat keinen Gouverneur – die Bürgermeisterin übernimmt viele Aufgaben eines Gouverneurs.",
            "Janeese Lewis George vertrat im Stadtrat den Bezirk Ward 4.",
            "Sie ist die erste demokratische Sozialistin an der Spitze der Hauptstadt."] },

  { id:"PR", staat:"Puerto Rico", alias:[], typ:"territorium", hauptstadt:"San Juan", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[9,8],
    titel:"Gouverneurin", name:"Jenniffer González-Colón", partei:"PNP", geschlecht:"w", geburtsjahr:1976,
    seit:"2025-01-02", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:false, begrenzung:"keine Begrenzung", letzteAmtszeit:false,
    vize:null,
    fakten:["Jenniffer González-Colón vertrat Puerto Rico von 2017 bis 2025 als Delegierte im US-Kongress.",
            "Ihre Partei PNP setzt sich dafür ein, dass Puerto Rico Bundesstaat wird.",
            "Auf Bundesebene ist sie Republikanerin."] },

  { id:"GU", staat:"Guam", alias:[], typ:"territorium", hauptstadt:"Hagåtña", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[0,8],
    titel:"Gouverneur", name:"Vicente „Tony“ Ada", partei:"R", geschlecht:"m", geburtsjahr:null,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Lou Leon Guerrero", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Edward Calvo (R)",
    fakten:["Vicente Ada sitzt im Parlament von Guam.",
            "2018 und 2022 war er Vize-Kandidat der Republikaner.",
            "Er holte das Amt 2026 mit rund 51,5 Prozent für die Republikaner zurück."] },

  { id:"VI", staat:"U.S. Virgin Islands", alias:["Amerikanische Jungferninseln","Jungferninseln"], typ:"territorium", hauptstadt:"Charlotte Amalie", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[10,8],
    titel:"Gouverneurin", name:"Stacey Plaskett", partei:"D", geschlecht:"w", geburtsjahr:1966,
    seit:"2027-01-04", wiedergewaehlt:null, vorgaenger:{name:"Albert Bryan Jr.", partei:"D", von:2019, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Milton Potter (D)",
    fakten:["Stacey Plaskett war seit 2015 Kongressdelegierte der Jungferninseln.",
            "Sie wird die erste Gouverneurin der Amerikanischen Jungferninseln.",
            "Sie ist die erste Schwarze Frau, die in einem US-Territorium zur Gouverneurin gewählt wurde."] },

  { id:"AS", staat:"American Samoa", alias:["Amerikanisch-Samoa"], typ:"territorium", hauptstadt:"Pago Pago", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[2,8],
    titel:"Gouverneur", name:"Pula Nikolao Pula", partei:"R", geschlecht:"m", geburtsjahr:null,
    seit:"2025-01-03", wiedergewaehlt:null, vorgaenger:null, amtsende:"2029-01", wahl:2028, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Pulu Ae Ae Jr. (R)",
    fakten:["Pula Nikolao Pula leitete im US-Innenministerium die Abteilung für die Außengebiete.",
            "Gouverneurswahlen in Amerikanisch-Samoa sind offiziell parteilos."] },

  { id:"MP", staat:"Northern Mariana Islands", alias:["Nördliche Marianen","CNMI"], typ:"territorium", hauptstadt:"Saipan", region:"Territorien", beitritt:null, beitrittJahr:null, grid:[1,8],
    titel:"Gouverneur", name:"Ralph Torres", partei:"R", geschlecht:"m", geburtsjahr:1979,
    seit:"2027-01", wiedergewaehlt:null, vorgaenger:{name:"David M. Apatang", partei:"I", von:2025, bis:2027},
    amtsende:"2031-01", wahl:2030, amtszeitJahre:4,
    begrenzt:true, begrenzung:"max. 2 Amtszeiten in Folge", letzteAmtszeit:false,
    vize:"Ben Jones Jr. (R)",
    fakten:["Ralph Torres war bereits von 2015 bis 2023 Gouverneur.",
            "Er gewann 2026 die Stichwahl mit 53,1 Prozent.",
            "Sein Bruder Joaquin Torres wird Attorney General."] }
];

/* Regionen in Anzeigereihenfolge */
const REGIONEN = [
  { id:"Northeast",   name:"Northeast",   de:"Nordosten" },
  { id:"Midwest",     name:"Midwest",     de:"Mittlerer Westen" },
  { id:"South",       name:"South",       de:"Süden" },
  { id:"West",        name:"West",        de:"Westen" },
  { id:"Territorien", name:"D.C. & Territorien", de:"D.C. & Außengebiete" }
];

/* Parteien */
const PARTEIEN = {
  D:   { kurz:"D",   name:"Demokraten" },
  R:   { kurz:"R",   name:"Republikaner" },
  I:   { kurz:"I",   name:"Parteilos" },
  PNP: { kurz:"PNP", name:"Neue Fortschrittspartei (PR)" }
};
