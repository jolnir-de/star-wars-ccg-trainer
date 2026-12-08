'use strict';
// Species and printed characteristics cross-checked against the MIT-licensed
// PlayersCommittee/gemp-swccg-public set7 classes, revision
// fa00ed8fcb7a9d39d62b8962339770186730264b. No later/virtual cards.
const seTraits=Object.freeze({
 "Light:76": {
  "keywords": [
   "swoop"
  ]
 },
 "Light:81": {
  "keywords": [
   "operative"
  ]
 },
 "Light:115": {
  "species": "hnemthe",
  "keywords": [
   "operative"
  ]
 },
 "Light:313": {
  "species": "bothan",
  "keywords": [
   "spy"
  ]
 },
 "Light:315": {
  "species": "gran",
  "keywords": [
   "operative"
  ]
 },
 "Light:329": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:417": {
  "keywords": [
   "operative"
  ]
 },
 "Light:429": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:440": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Light:443": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Light:446": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Light:454": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Light:462": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Light:506": {
  "species": "corellian",
  "keywords": [
   "commander",
   "leader",
   "rogue squadron"
  ]
 },
 "Light:528": {
  "keywords": [
   "operative"
  ]
 },
 "Light:531": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:562": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:674": {
  "keywords": [
   "prison"
  ]
 },
 "Light:711": {
  "keywords": [
   "desert"
  ]
 },
 "Light:766": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:810": {
  "keywords": [
   "blaster rifle"
  ]
 },
 "Light:829": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:975": {
  "keywords": [
   "forest"
  ]
 },
 "Light:1024": {
  "keywords": [
   "general",
   "commander"
  ]
 },
 "Light:1048": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:1049": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:1051": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:1082": {
  "species": "corellian",
  "keywords": [
   "musician"
  ]
 },
 "Light:1109": {
  "species": "ishi tib",
  "keywords": [
   "accountant"
  ]
 },
 "Light:1149": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:1164": {
  "keywords": [
   "deploys on site"
  ]
 },
 "Light:1296": {
  "keywords": [
   "deploys on site"
  ]
 },
 "Light:1325": {
  "keywords": [
   "missile",
   "starship weapon that deploys on starfighters"
  ]
 },
 "Light:1396": {
  "species": "yuzzum",
  "keywords": [
   "musician",
   "thief"
  ]
 },
 "Light:1400": {
  "keywords": [
   "jungle"
  ]
 },
 "Light:1410": {
  "keywords": [
   "sandcrawler",
   "enclosed"
  ]
 },
 "Light:1415": {
  "keywords": [
   "operative"
  ]
 },
 "Light:1432": {
  "species": "pacithhip",
  "keywords": [
   "scout"
  ]
 },
 "Light:1437": {
  "species": "snivvian",
  "keywords": [
   "operative"
  ]
 },
 "Light:1443": {
  "keywords": [
   "operative"
  ]
 },
 "Light:1451": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:1474": {
  "keywords": [
   "blaster rifle"
  ]
 },
 "Light:1502": {
  "keywords": [
   "blaster rifle"
  ]
 },
 "Light:1530": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:1531": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:1662": {
  "keywords": [
   "deploys on characters"
  ]
 },
 "Light:1666": {
  "species": "sarkan",
  "keywords": [
   "smuggler"
  ]
 },
 "Light:1900": {
  "keywords": [
   "enclosed"
  ]
 },
 "Light:1947": {
  "species": "alderaanian",
  "keywords": [
   "female",
   "senator",
   "leader"
  ]
 },
 "Light:2018": {
  "keywords": [
   "smuggler",
   "scout"
  ]
 },
 "Light:2020": {
  "keywords": [
   "operative"
  ]
 },
 "Light:2058": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:2064": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:2065": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:2066": {
  "keywords": [
   "red squadron"
  ]
 },
 "Light:2122": {
  "keywords": [
   "enclosed",
   "snowspeeder",
   "rogue squadron"
  ]
 },
 "Light:2132": {
  "keywords": [
   "ronto"
  ]
 },
 "Light:2144": {
  "keywords": [
   "gold squadron"
  ]
 },
 "Light:2168": {
  "keywords": [
   "enclosed",
   "sandspeeder"
  ]
 },
 "Light:2228": {
  "keywords": [
   "cloud city trooper"
  ]
 },
 "Light:2230": {
  "keywords": [
   "echo base trooper"
  ]
 },
 "Light:2280": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:2315": {
  "keywords": [
   "spaceport site"
  ]
 },
 "Light:2317": {
  "keywords": [
   "spaceport site",
   "docking bay"
  ]
 },
 "Light:2321": {
  "keywords": [
   "spaceport site"
  ]
 },
 "Light:2391": {
  "keywords": [
   "swamp"
  ]
 },
 "Light:2433": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:2453": {
  "keywords": [
   "jabbas palace site"
  ]
 },
 "Light:2486": {
  "species": "nimbanel",
  "keywords": [
   "female"
  ]
 },
 "Light:2536": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Light:2548": {
  "species": "jawa",
  "keywords": [
   "leader"
  ]
 },
 "Light:2557": {
  "keywords": [
   "red squadron",
   "smuggler"
  ]
 },
 "Light:2594": {
  "species": "rodian",
  "keywords": [
   "operative"
  ]
 },
 "Light:2612": {
  "species": "corellian",
  "keywords": [
   "spy",
   "smuggler"
  ]
 },
 "Light:2692": {
  "species": "jawa",
  "keywords": [
   "thief"
  ]
 },
 "Light:2822": {
  "species": "wookiee"
 },
 "Light:2839": {
  "models": [
   "x wing",
   "x wing",
   "x wing"
  ]
 },
 "Light:2840": {
  "keywords": [
   "laser cannon",
   "starship weapon that deploys on starfighters"
  ]
 },
 "Light:2850": {
  "keywords": [
   "trooper"
  ]
 },
 "Dark:14": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:20": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:77": {
  "species": "weequay"
 },
 "Dark:114": {
  "keywords": [
   "mercenary",
   "operative"
  ]
 },
 "Dark:201": {
  "species": "bith",
  "keywords": [
   "musician",
   "gambler"
  ]
 },
 "Dark:286": {
  "keywords": [
   "bounty hunter"
  ]
 },
 "Dark:320": {
  "keywords": [
   "gambler"
  ]
 },
 "Dark:413": {
  "keywords": [
   "female"
  ]
 },
 "Dark:431": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:439": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:445": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:451": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:456": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:460": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:461": {
  "keywords": [
   "cloud city location"
  ]
 },
 "Dark:479": {
  "keywords": [
   "enclosed"
  ]
 },
 "Dark:542": {
  "keywords": [
   "death star trooper"
  ]
 },
 "Dark:549": {
  "keywords": [
   "death star trooper",
   "guard"
  ]
 },
 "Dark:557": {
  "keywords": [
   "operative"
  ]
 },
 "Dark:565": {
  "keywords": [
   "docking bay"
  ]
 },
 "Dark:610": {
  "species": "pacithhip",
  "keywords": [
   "operative"
  ]
 },
 "Dark:653": {
  "keywords": [
   "death squadron"
  ]
 },
 "Dark:656": {
  "keywords": [
   "no hyperdrive"
  ],
  "models": [
   "tie advanced x1",
   "tie ln",
   "tie ln"
  ]
 },
 "Dark:710": {
  "keywords": [
   "desert"
  ]
 },
 "Dark:712": {
  "keywords": [
   "deploys on characters"
  ]
 },
 "Dark:724": {
  "keywords": [
   "dewback"
  ]
 },
 "Dark:750": {
  "species": "rodian",
  "keywords": [
   "musician",
   "information broker"
  ]
 },
 "Dark:770": {
  "keywords": [
   "blaster"
  ]
 },
 "Dark:798": {
  "keywords": [
   "enclosed"
  ]
 },
 "Dark:881": {
  "keywords": [
   "operative"
  ]
 },
 "Dark:935": {
  "keywords": [
   "rifle"
  ]
 },
 "Dark:956": {
  "keywords": [
   "swoop"
  ]
 },
 "Dark:961": {
  "keywords": [
   "refinery"
  ]
 },
 "Dark:974": {
  "keywords": [
   "forest"
  ]
 },
 "Dark:1015": {
  "keywords": [
   "smuggler"
  ]
 },
 "Dark:1072": {
  "species": "rodian",
  "keywords": [
   "female",
   "musician"
  ]
 },
 "Dark:1239": {
  "species": "jawa"
 },
 "Dark:1324": {
  "keywords": [
   "missile",
   "starship weapon that deploys on starfighters"
  ]
 },
 "Dark:1344": {
  "species": "hutt",
  "keywords": [
   "gangster",
   "leader"
  ]
 },
 "Dark:1348": {
  "keywords": [
   "deploys on characters"
  ]
 },
 "Dark:1365": {
  "keywords": [
   "cruiser"
  ]
 },
 "Dark:1399": {
  "keywords": [
   "jungle"
  ]
 },
 "Dark:1414": {
  "keywords": [
   "operative"
  ]
 },
 "Dark:1428": {
  "keywords": [
   "mercenary",
   "operative"
  ]
 },
 "Dark:1436": {
  "keywords": [
   "operative"
  ]
 },
 "Dark:1458": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:1560": {
  "species": "lobel"
 },
 "Dark:1612": {
  "species": "twilek",
  "keywords": [
   "female",
   "musician"
  ]
 },
 "Dark:1751": {
  "species": "hnemthe",
  "keywords": [
   "operative"
  ]
 },
 "Dark:1762": {
  "species": "jawa",
  "keywords": [
   "leader"
  ]
 },
 "Dark:1855": {
  "species": "aqualish",
  "keywords": [
   "operative"
  ]
 },
 "Dark:1863": {
  "keywords": [
   "no hyperdrive",
   "obsidian squadron"
  ]
 },
 "Dark:1865": {
  "keywords": [
   "no hyperdrive",
   "obsidian squadron"
  ]
 },
 "Dark:1876": {
  "keywords": [
   "smuggler",
   "scout"
  ]
 },
 "Dark:1899": {
  "keywords": [
   "enclosed"
  ]
 },
 "Dark:1923": {
  "keywords": [
   "blaster"
  ]
 },
 "Dark:2015": {
  "keywords": [
   "operative"
  ]
 },
 "Dark:2025": {
  "species": "shawda ubb",
  "keywords": [
   "musician"
  ]
 },
 "Dark:2034": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:2086": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:2131": {
  "keywords": [
   "ronto"
  ]
 },
 "Dark:2136": {
  "species": "tusken raider"
 },
 "Dark:2145": {
  "keywords": [
   "musician",
   "female"
  ]
 },
 "Dark:2169": {
  "keywords": [
   "sandtrooper"
  ]
 },
 "Dark:2223": {
  "models": [
   "sentinel class landing craft",
   "modified light freighter"
  ]
 },
 "Dark:2233": {
  "keywords": [
   "leader",
   "snowtrooper"
  ]
 },
 "Dark:2235": {
  "keywords": [
   "commander",
   "death star trooper"
  ]
 },
 "Dark:2236": {
  "keywords": [
   "commander",
   "cloud city trooper"
  ]
 },
 "Dark:2237": {
  "keywords": [
   "snowtrooper"
  ]
 },
 "Dark:2239": {
  "keywords": [
   "death star trooper"
  ]
 },
 "Dark:2246": {
  "keywords": [
   "laser cannon",
   "starship weapon that deploys on starfighters"
  ]
 },
 "Dark:2264": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:2314": {
  "keywords": [
   "spaceport site"
  ]
 },
 "Dark:2316": {
  "keywords": [
   "spaceport site",
   "docking bay"
  ]
 },
 "Dark:2318": {
  "keywords": [
   "spaceport site"
  ]
 },
 "Dark:2320": {
  "keywords": [
   "spaceport site"
  ]
 },
 "Dark:2390": {
  "keywords": [
   "swamp"
  ]
 },
 "Dark:2395": {
  "species": "palowick",
  "keywords": [
   "female",
   "musician"
  ]
 },
 "Dark:2427": {
  "keywords": [
   "bounty",
   "deploys on characters"
  ]
 },
 "Dark:2434": {
  "keywords": [
   "deploys on location"
  ]
 },
 "Dark:2599": {
  "models": [
   "tie defender"
  ]
 },
 "Dark:2668": {
  "species": "klatooinian",
  "keywords": [
   "musician",
   "spy"
  ]
 },
 "Dark:2685": {
  "keywords": [
   "bantha"
  ]
 },
 "Dark:2681": {
  "species": "tusken raider"
 },
 "Dark:2704": {
  "models": [
   "lambda class shuttle"
  ]
 },
 "Dark:2712": {
  "keywords": [
   "death squadron"
  ]
 },
 "Dark:2818": {
  "keywords": [
   "sandcrawler",
   "enclosed"
  ]
 }
});
