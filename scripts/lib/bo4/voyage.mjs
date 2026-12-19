import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, grate, path, posts, rect, repeat, steps, wall } from './draw.mjs'
import { voyageProfile, connectVoyage } from '../voyage-cutaway.mjs'
import { clockLocations, outletLocations, voyagePlanets } from '../../../app/utils/voyage.mjs'

export default function voyage(guide) {
  const cutaway=voyageProfile()
  const a=atlas(guide,{
    start:'forecastle',width:2000,height:430,theme:'steel',cutaway,
    orientation:'Bow left • starboard above • stern right',
    note:'Use the Grand Staircase to change routes. Cargo only leads back to the bow on foot. Machinery only leads back to the stern. Heights are relative to the plan. Distances and search positions are approximate.',
  })
  const {way,link,detail,run,pin,pack,bind,group}=a
  const atlasRef=a.cite('TRPG · Voyage floor atlas','https://www.reddit.com/r/CODZombies/comments/9ztkzk/voyage_of_despair_complete_map_with_location/')
  a.cite('RayPoopertonIII · Annotated decks','https://www.reddit.com/r/CODZombies/comments/cxfzzg/detailed_maps_for_all_black_ops_4_zombies_maps/')
  a.cite('Voyage community wiki · Travel and equipment','https://www.reddit.com/r/CODZombies/wiki/voyage-of-despair/')
  a.cite('GamesRadar · Artifact and descent routes','https://www.gamesradar.com/call-of-duty-black-ops-4-zombies-voyage-of-despair-easter-eggs/')
  const hull='M23 211Q97 82 247 54H1690Q1967 57 1974 214Q1964 373 1690 376H247Q93 339 23 220Z'
  let slice
  const level=(n,label,hint)=>{
    slice=cutaway.levels.find(l=>l.index===n)
    a.level(slice.id,`${n>0?'+':''}${n} · ${label}`,hint,{index:n})
    detail(path(hull,'#1c2831','#7194a3',4)+path(hull,'none','#273842',14,'stroke-dasharray="4 15" opacity=".65"')+
      path('M68 215H1935','none','#708792',1.5,'stroke-dasharray="22 12 3 12"')+
      repeat(31,i=>path(`M${250+i*50} 67v14m0 268v14`,'none','#486071',3)),true)
  }
  function room(key,area,x,y,shape,description,time,tone,short,aliases) {
    const profile=cutaway.rooms.find(r=>r.id===area)
    const label=profile.label
    a.room(key,label,x,y,shape,description,time,{tone,short:short||profile.shortLabel,aliases,slice:`${area}-${slice.id}`})
  }
  // Opposite sides of this ship need different exits. Keep the hull registered
  // across all plans, including decks with just a single landing at one end.
  const bridge='bridge', bow='forecastle', upper='upper-grand-staircase', lower='lower-grand-staircase'
  const lounge='1st-class-lounge', state='state-rooms', suites='millionaire-suites', dining='dining-hall'
  const boat='boat-deck', mid='mid-deck', sun='sun-deck', aft='aft-decks', stern='poop-deck'
  const port='promenade-port-deck', star='promenade-starboard-deck', berths='3rd-class-berths'
  const mail='mail-rooms', cargo='cargo-hold', boiler='boiler-room', engine='engine-room', turbine='turbine-room'
  const stairWell=(x,y)=>path(`M${x-25} ${y-45}h24a45 45 0 1 1 0 90h-24Z`,'#141f27','#dfc692',4)+steps(x-11,y,65,29,90)
  const rail=(x,y,len)=>path(`M${x} ${y}h${len}`,'none','#bdceb9',3)+posts(Array.from({length:Math.floor(len/40)+1},(_,i)=>x+i*40),[y],3)
  level(3,'Bridge & open decks','Twin side passages meet at the dome. Continue outside. The upper route bends across the ship after Sun Deck.')
  room(bridge,bridge,453,214,'M335 119L360 79H527V153H505V280H527V351H360L335 311Z','Pass the wheel and take either side hallway around the central cabins. The far end opens beneath the dome.',77,'wood','Bridge','wheel captain helm')
  room(upper,upper,624,213,rect(552,129,143,174,21),'The blue skylight marks the top of the Grand Staircase. Cross by either side of the dome or descend to the Lounge landing.',119,'gold','Upper stairs','dome skylight')
  room(boat,boat,815,208,'M716 89H898V123H924V320H875V347H726L692 298V244H772V176H691V121Z','Both rails skirt the funnel. The box site and Auger wall are on the starboard side.',139,'wood')
  room(mid,mid,1030,195,'M939 89H1111V142H1059V264H1134V339H932V261H987V157H939Z','Look for the red portal toward Engine Room. Side stairs lead down to the promenades.',153,'ash')
  room(sun,sun,1213,115,rect(1135,78,173,75,10),'Follow the outer rail past the VAPR wall toward the GKS corner.',167,'wood')
  room('aft-upper',aft,1358,266,'M1329 87H1384V237H1443V340H1329Z','Round the GKS corner. The broken hull drops to the port promenade. Follow the wreckage toward the box deck.',178,'wood','Aft crossing')
  detail(wall('M393 171H479M393 263H479M453 203V231M515 187H534M515 243H534')+disc(364,215,16)+block(490,187,14,55)+stairWell(610,215)+posts([574,674],[156,274],6))
  detail(block(739,180,83,57)+disc(826,203,23)+rail(726,95,158)+rail(730,335,143)+crate(839,286,24,14)+crate(856,272,21)+grate(996,165,28,89))
  detail(rail(1146,89,144)+block(1198,128,52,15)+block(1367,292,46,18)+crate(1347,157,20))
  way(bridge,upper,[405,140,533,140,562,175],'Take the hall around the cabins toward the glass dome.',{source:113})
  way(bridge,upper,[407,292,520,292,567,263],'The other side hallway also leads to the dome.',{id:'bridge-port',source:115})
  way(upper,boat,[660,158,725,131,838,134],'Leave the dome along the starboard rail.',{source:139})
  way(upper,boat,[659,271,721,294,835,282],'Use the door on the port side of the dome.',{source:133,id:'dome-port'})
  way(boat,mid,[857,119,968,119,1022,129],'Pass the Auger wall along the outer rail.',{source:146,width:38})
  way(boat,mid,[836,289,924,293,1016,292],'Follow the outer rail on the opposite side.',{source:157,id:'boat-port',width:36})
  way(mid,sun,[1034,116,1126,116])
  way(sun,'aft-upper',[1356,116],'Round the GKS corner toward the other rail.')
  level(2,'Lounge & promenades','The Lounge opens onto port. Starboard is a separate passage from the Galley or Mid Deck. The isolated stern platform holds the Artifact.')
  room('bow-landing',bow,393,114,rect(343,73,109,82,10),'The side landing halfway between the forward deck and Bridge. Both sets of exterior stairs reach the Bridge.',67,'wood','Bow landing')
  room('bow-port',bow,393,316,rect(343,275,109,82,10),'The opposite stair landing between the forward deck and Bridge.',71,'wood','Port landing')
  room('upper-lounge',upper,614,214,rect(554,143,126,148,22),'The stairs turn under the skylight. Take the corridor toward the first-class rooms.',287,'gold','Upper stairs')
  room(lounge,lounge,825,237,'M698 265H735V210H755V163L806 117H876L926 153V260L880 314H836V348H698Z','Pass the Trebuchet, then follow the room around the fireplace and Zeus. Use the port-side corridor to leave.',304,'wood','1st Class Lounge','first class')
  room(port,port,1088,312,'M968 278H1112V300H1228L1277 327V356H968Z','From the Lounge, follow the open side to the broken hull. Climb the debris to reach the upper Aft crossing.',340,'steel','Port promenade')
  room(star,star,1176,111,'M963 73H1099L1126 88H1310V74H1424V156H1325L1296 142H1116V216H1042V144H963Z','The stairs through the dark stairwell link Galley and Mid Deck. Follow the GKS side past the ice to the Aft Decks.',498,'steel','Starboard promenade')
  room(aft,aft,1501,203,'M1447 112H1506V143H1568V283H1507V315H1447Z','The box and the opposite window distinguish this landing. Use the outer stairs to descend toward the stern.',207,'wood','Aft Decks')
  room('sentinel-deck',stern,1889,219,'M1840 160H1914V264H1840Z','Climb to the raised wheel above the Pack-a-Punch pedestal. The Artifact and return portal are on this platform.',235,'gold','Sentinel platform')
  way('upper-lounge',lounge,[646,268,726,289,797,293],'Take the corridor toward the Trebuchet and fireplace.')
  way(lounge,port,[875,279,912,309],'Leave by the exterior passage past Zeus.',{source:336})
  way(star,aft,[1396,117,1459,131],'Pass the GKS and continue along the open side.',{source:510})
  detail(stairWell(594,215)+posts([779,862],[206,275],9)+block(799,144,57,22)+disc(829,218,31,'#653835')+block(756,314,62,16))
  detail(rail(1008,345,214)+rail(1139,96,156)+wall('M1051 163h42M1335 121h54')+crate(1289,107,15,7)+disc(1885,219,21)+grate(1479,174,22,80))
  level(1,'Spawn, dining & stern','Choose the bow stairs or descend toward State Rooms. Dining Hall connects to Galley. The stern pedestal is one level below the Artifact.')
  room(bow,bow,164,215,'M63 207L151 129L225 94V336L151 303L63 232Z','Spawn at the bow. Descend either short flight to Danu, then choose the outside stairs or the cabin doors.',32,'wood','Forecastle','spawn bow front')
  room('bow-rise',bow,350,217,'M325 77H429V135H368V295H429V353H325Z','Take the next forward stairway to a side landing and continue up to the Bridge.',62,'wood','Bow stairs')
  room(lower,lower,616,215,'M520 95H675V322H520V274H567V154H520Z','The Swordfish wall is beside the dining level. Descend twice for the lowest pedestal.',446,'gold','Lower stairs')
  room(dining,dining,817,212,'M704 111L774 73H907V130H949V300H900V351H704V260H735V167H704Z','Walk around the fire and tables. The Ra perk sits between the passages to the Galley.',457,'marble')
  room('galley','galley',1014,210,'M974 79H1083V354H975V279H1000V158H974Z','Find the hanging body and kitchen shelving. The rear stairs come up on the starboard promenade.',472,'steel')
  room('aft-star',aft,1518,111,rect(1471,76,102,76,7),'This short flight joins the upper Aft landing to the lower Poop Deck on the starboard side.',212,'wood','Aft starboard')
  room('aft-port',aft,1518,319,rect(1471,280,102,76,7),'This is the matching port-side flight toward the shield bench.',214,'wood','Aft port')
  room(stern,stern,1816,219,'M1705 76Q1947 98 1947 215Q1947 327 1705 355Z','The open stern deck. The wheel is one flight higher. Return downstairs for the bench and third-class entrance.',225,'wood','Poop Deck','stern back rear')
  way(lower,dining,[655,214,747,213])
  way(dining,'galley',[863,143,988,119,1023,142],'Use the passage on the starboard side of Ra.',{source:470})
  way(dining,'galley',[862,288,993,307,1036,269],'Pass around the other side of Ra toward the knife.',{source:477,id:'dining-port'})
  detail(disc(152,189,12)+disc(152,244,12)+grate(107,206,33,24)+stairWell(606,213)+posts([768,856,893],[156,278],8))
  detail(disc(824,220,36,'#793d26')+block(746,302,82,13)+block(802,113,60,14)+wall('M1010 167h49M1012 250h63')+block(1051,318,25,18))
  detail(posts([1770,1817,1855],[160,265],9)+disc(1732,113,20)+disc(1732,314,20)+block(1775,193,93,12)+block(1775,232,93,12)+disc(1886,216,13))
  level(0,'State Rooms & suites','Two State Rooms corridors converge on the stairs and suites. The Poop Deck bench and third-class entrance are separate at the stern.')
  room('bow-low',bow,265,216,'M182 116H271V78H336V352H271V315H182Z','Danu marks the lower bow. Use the cabin doors, go up toward the Bridge, or head down to Mail after the Artifact.',53,'wood','Danu deck')
  room(state,state,443,213,'M369 101H465V130H515V257H548V350H491V307H427V263H369V238H343V163H369Z','Two carpeted lanes wrap around the cabins. The Saug side and MOG side both feed the rear passage.',379,'wood','State Rooms','staterooms cabins')
  room(lower+'-cabins',lower,629,173,rect(563,83,129,170,12),'The landing next to the suites has a box site. Go up to the dining floor or down to the bottom pedestal.',417,'gold','Lower stairs')
  room(suites,suites,643,309,rect(567,269,178,78,6),'Follow the bedroom to its end for the red Provisions portal. Take the Grand Staircase for a walking route.',401,'wood','Millionaire Suites')
  room('stern-low',stern,1675,216,'M1543 96H1690L1715 145V284L1690 334H1543L1620 240V188Z','Find the bench at the foot of the outer steps. Enter the white-tiled room between the stairs for third class.',215,'wood','Shield deck')
  room('berths-entry',berths,1785,218,rect(1736,145,104,141,14),'The tiled vestibule connects the stern to the wide third-class staircase.',617,'ash','3rd Class entry','third class')
  way('bow-low',state,[305,165,382,180],'Enter by the Saug corridor.',{source:378})
  way('bow-low',state,[322,249,391,250],'The second doorway rejoins the first corridor.',{id:'state-port',source:385})
  way(state,suites,[485,216,521,299,583,310],'Follow the corridor behind the MOG.',{source:395})
  way(state,lower+'-cabins',[498,223,547,222,634,214],'Take the bend at the end of the cabin corridor.',{source:413})
  way(suites,lower+'-cabins',[617,274,661,226],'Return from the bedroom toward the stairwell.',{source:411})
  way('stern-low','berths-entry',[],'Use the doorway between the stairs.',{source:615})
  detail(disc(279,135,18)+disc(279,294,18)+grate(208,179,39,70)+block(391,198,35,28)+wall('M369 144H424V163M468 156V184H443M458 234H472V267M392 244V264')+block(506,276,28,16))
  detail(stairWell(608,163)+block(578,315,48,21)+wall('M662 269V303H686')+block(706,279,25,41)+block(1621,250,21,52))
  level(-1,'Mail, pedestal & berths','Three separate landings. The middle one is the bottom of the Grand Staircase. There is no walk across this height.')
  room('mail-steps',mail,212,271,rect(155,220,114,105,9),'The first flight below the bow bends at the VAPR before descending into Mail Rooms.',550,'steel','Mail stairs')
  room('stairs-base',lower,622,215,rect(556,139,140,151,23),'The lowest landing ends at a pedestal. Go up one flight for the suites or two for dining.',439,'gold','Bottom landing')
  room(berths,berths,1665,217,'M1498 111H1632V141H1712V110H1826V312H1712V287H1632V313H1498Z','Walk either side of the open center toward the wooden staircase. The hole is a one-way drop into Provisions.',622,'ash','3rd Class Berths','third class')
  detail(stairWell(590,215)+block(1543,172,71,83)+block(1633,184,83,66)+posts([1750],[151,272],6)+grate(168,245,19,56))
  level(-2,'Mail & lower berths','Mail leads down to Cargo. The wooden stairs in the berths descend to Provisions.')
  room(mail,mail,204,207,rect(129,89,161,248,16),'The room with the mail sorting tables, safe and clock. Follow the metal steps through the Cargo door.',556,'ash')
  room('berths-steps',berths,1521,206,'M1461 139H1490V100H1557V146H1603V285H1553V330H1461Z','Turn at the foot of the large wooden stairs. Find the clock here and continue down the smaller flight.',638,'wood','Berths stairs','third class')
  detail(block(165,151,88,14)+grate(199,248,63,32)+crate(252,101)+wall('M163 235V280H183')+block(1480,267,42,37)+crate(1552,242))
  level(-3,'Cargo & machinery','Cargo is the bow dead end. Provisions, the workbench and the upper Boiler catwalk are in the stern branch.')
  room(cargo,cargo,168,215,'M48 204L140 139H187V100H255V142H305V287H263V328H188V300H135L48 232Z','Descend the metal steps from Mail. Follow the outside of the stacked crates to the Titan and pedestal. Return through Mail on foot.',568,'water','Cargo Hold','front flooded hold')
  room('boiler-top',boiler,1036,213,'M972 83H1093V141H1064V297H1093V350H972V294H1019V142H972Z','A narrow catwalk at the top of the boilers. The upper portal leads to Boat Deck.',696,'rust','Boiler catwalk')
  room('engine-top',engine,1289,214,rect(1245,118,99,193,9),'The Distillation Kit bench faces the catwalks. Descend to Odin or return past the freezer.',674,'steel','Engine bench')
  room('engine-west',engine,1115,216,rect(1083,94,77,242,7),'The forward upper walk connects the Engine Room stairs to the Boiler catwalk.',693,'steel','Engine gallery')
  room('provisions','provisions',1460,217,'M1369 128H1430V85H1542V129H1620V301H1501V335H1370Z','Pass the ICR and loop around the freezer. Return by the flight of stairs behind the crates.',648,'ash')
  way('boiler-top','engine-west',[1053,126,1112,126],'Cross the short upper catwalk.',{source:695})
  way('boiler-top','engine-west',[1054,317,1113,317],'Use the opposite side of the catwalk.',{id:'boiler-port',source:atlasRef})
  way('engine-top','provisions',[1307,284,1391,284,1451,265],'Leave the workbench catwalk through the freezer doorway.',{source:665})
  detail(posts([121],[193,245],11)+crate(160,195,31,14)+crate(202,204,27,-13)+crate(183,244,18,7)+block(235,174,43,59)+grate(1273,135,49,16))
  detail(wall('M1424 157H1555V258H1495M1415 190V247H1440')+crate(1382,231,20,9)+crate(1580,150)+grate(1440,111,50,26))
  level(-4,'Engine catwalks','Use the Engine catwalks to cross between the bench side and Odin. Descend toward the turbine pedestal.')
  room('boiler-stairs',boiler,1009,211,rect(963,105,95,220,8),'The side stairs of the Boiler Room link the upper gallery and boiler floor.',701,'rust','Boiler stairs')
  room(engine,engine,1171,213,'M1080 90H1235V121H1284V312H1236V341H1080Z','Odin is the landmark on this catwalk level. Cross the machinery to climb toward the bench or descend to the flooded floor.',683,'steel','Engine Room')
  room('turbine-rim',turbine,1361,215,'M1306 109H1413V160H1378V271H1413V321H1306Z','Approach the Turbine Room via the side steps or descend toward the pedestal.',731,'steel','Turbine steps')
  way(engine,'turbine-rim',[1203,163,1257,147,1327,148],'Follow the side steps toward the turbine.',{source:atlasRef})
  way(engine,'turbine-rim',[1205,264,1261,290,1328,290],'The opposite walkway also leads to the turbine.',{source:atlasRef,id:'turbine-port'})
  detail(block(995,156,29,118)+grate(1114,135,53,43)+grate(1196,191,50,63)+block(1138,251,35,59)+disc(1100,215,12))
  level(-5,'Boilers & turbine','The lower portal in Boiler goes to the Grand Staircase. The Turbine portal goes to Cargo. The pedestal sits in the turbine pit.')
  room(boiler,boiler,1021,215,'M954 93H1016V137H1085V295H1016V328H954Z','The lower Boiler floor has the Grand Staircase portal and a box site. Check the submerged wall to drain the machinery rooms.',704,'rust')
  room('engine-floor',engine,1206,217,'M1103 91H1227V159H1307V279H1227V342H1103Z','The Koshka wall marks the low machinery passage. Use the central steps to regain the catwalks.',718,'water','Engine floor')
  room(turbine,turbine,1381,219,rect(1329,123,140,190,23),'The pedestal and Cargo portal mark the flooded end of the machinery branch. Check the ceiling for leaking pipes.',737,'water')
  way(boiler,'engine-floor',[],'Pass the boiler and Koshka wall.',{source:717,width:51})
  way('engine-floor',turbine,[],'Continue between the machines to the flooded pedestal.',{source:749,width:52})
  detail(block(994,147,47,48)+block(994,237,47,48)+grate(1132,134,72,36)+grate(1132,266,72,36)+posts([1222,1265],[181,254],8)+disc(1418,215,32)+grate(1413,166,14,98))
  // Drops are distinct from return flights, visible at 9:57 and 12:43.
  const stairs=(from,to,p,q,hint,t,opts)=>link(from,to,'stairs',p,q,hint,t,opts)
  const locked={requires:'Sentinel Artifact'}
  stairs(bow,'bow-low',[197,165],[215,143],'Use the short stairs between the spawn platform and Danu.',43,{angle:[-90,90]})
  stairs(bow,'bow-low',[197,267],[215,287],'Take the matching stairs beside the other rail.',44,{angle:[-90,90],key:'port-spawn',title:'Port stairs'})
  stairs('bow-low','bow-rise',[309,113],[354,119],'Use the outdoor side stairs by the State Rooms doors.',60,{angle:[90,-90]})
  stairs('bow-low','bow-rise',[309,316],[354,313],'The opposite steps also reach the upper walkway.',65,{angle:[90,-90],key:'port-rise',title:'Port stairs'})
  for (const [r,y,side] of [['bow-landing',114,'Starboard'],['bow-port',316,'Port']]) {
    stairs('bow-rise',r,[409,y],[368,y],`Continue up the ${side.toLowerCase()} rail.`,67,{title:side+' stairs',angle:[90,-90]})
    stairs(r,bridge,[429,y],[439,y],'The last short flight opens outside the wheelhouse.',73,{angle:[90,-90]})
  }
  for(const [from,to,x,y,u,v,t] of [
    [upper,'upper-lounge',593,215,576,215,282],['upper-lounge',lower,633,215,592,216,290],
    [lower,lower+'-cabins',646,216,593,164,429],[lower+'-cabins','stairs-base',647,166,579,216,435],
  ]) stairs(from,to,[x,y],[u,v],'Follow the curved Grand Staircase by one landing. The lowest landing is a dead end.',t,{title:'Grand Staircase',angle:[-90,90]})
  stairs(mid,star,[971,119],[991,111],'Use the outside steps beside the ice.',149)
  stairs(mid,star,[1093,301],[1081,191],'The dark internal stairwell links Mid Deck, the starboard promenade and Galley.',489,{title:'Interior stairs',key:'mid-inside'})
  stairs(mid,port,[962,302],[987,306],'Use the outer staircase down toward the port side.',156)
  stairs('galley',star,[1045,151],[1082,145],'Take the stairwell behind the kitchen shelving. Clear the obstruction first.',483)
  link(port,'aft-upper','ramp',[1234,332],[1398,310],'Walk along the tilted hull debris at the open end of the port promenade.',345,{title:'Wreckage ramp',angle:[90,-90]})
  link('aft-upper',port,'drop',[1360,291],[1192,327],'Drop onto the broken hull below. The ramp is the way up.',181,{oneWay:true})
  link('aft-upper',aft,'ramp',[1414,273],[1471,279],'Use the sloping wreckage to reach the landing with the Mystery Box.',197,{title:'Deck ramp'})
  for (const [r,y,side] of [['aft-star',112,'Starboard'],['aft-port',318,'Port']]) {
    stairs(aft,r,[1537,y===112?160:265],[1493,y],'Go down beside the box landing toward the wide stern deck.',211,{title:side+' stairs',angle:[-90,90]})
    stairs(r,'stern-low',[1550,y],[1581,y],'One more short flight leads to the bench deck.',213,{angle:[-90,90]})
    stairs('stern-low',stern,[1678,y===112?157:269],[1734,y===112?164:272],'Climb the side steps above third class to reach the red pedestal.',221,{title:side+' stairs',angle:[90,-90],key:r+'-stern'})
  }
  stairs(stern,'sentinel-deck',[1902,181],[1860,185],'Go up the short flight behind the pedestal to the raised wheel.',234,{angle:[90,-90]})
  stairs('bow-low','mail-steps',[250,281],[244,252],'After the Artifact, use the hatch stairs beside the forward opening.',545,locked)
  stairs('mail-steps',mail,[181,282],[263,301],'Turn past the VAPR. The landing below contains the sorting tables.',550)
  stairs(mail,cargo,[154,132],[173,156],'Take the metal stairs by the clock. Open the Cargo door.',563)
  link('bow-low',mail,'drop',[228,220],[194,188],'The open hatch lands in Mail Rooms. Use the stairs to return.',541,{oneWay:true,...locked})
  stairs('berths-entry',berths,[1791,214],[1785,216],'Follow the tiled stairs inside the stern entrance.',616,locked)
  stairs(berths,'berths-steps',[1527,211],[1574,205],'Take the broad wooden stairs opposite the Maddox.',631)
  stairs('berths-steps','provisions',[1511,131],[1509,110],'The short flight by the clock leads into the freezer loop.',643)
  link(berths,'provisions','drop',[1580,211],[1575,226],'Drop through the opening in the floor. Return by the stairs through the freezer corridor.',626,{oneWay:true})
  stairs('engine-top',engine,[1298,278],[1253,297],'Take the side stairs at the workbench end of the catwalk.',679)
  stairs('engine-west',engine,[1113,127],[1108,119],'Take the flight next to Odin leading to the Boiler catwalk.',692)
  stairs('engine-west',engine,[1113,305],[1108,305],'The opposite flight also connects the catwalks.',694,{key:'engine-other'})
  stairs('boiler-top','boiler-stairs',[1000,116],[1006,132],'Follow the side stairs next to the upper portal.',699)
  stairs('boiler-stairs',boiler,[1006,301],[981,300],'Continue down toward the second portal and the box.',702)
  stairs(engine,'engine-floor',[1179,213],[1157,224],'Use the center stairs between the catwalks and the low passage.',719)
  stairs('turbine-rim',turbine,[1335,136],[1356,153],'Take the edge stairs down to the red pedestal.',747)
  link(engine,turbine,'drop',[1260,215],[1398,256],'Drop off the catwalk toward the turbine pit. Use the side stairs to climb back.',729,{oneWay:true})
  // Both cross-ship rides offer an early exit. It shares the original
  // portal and fare. The standard trip always goes to the opposite end.
  const shortcut=a.cite('Maka91Productions · All eight portal trips','https://www.youtube.com/watch?v=KASWMIWbJ6Y')
  const earlyExit=a.cite('DizzyOP · Drop prompt and machinery landings','https://www.youtube.com/watch?v=5-yvUYsOGU0')
  a.cite('MMMrKennedy · Fast travel, drains and side quests','https://mmmrkennedy.com/games/BO4/voyage_of_despair/voyage_of_despair_guide')
  const dry='Sentinel Artifact and drained machinery'
  const both='Sentinel Artifact and both areas drained'
  for (const [key,from,to,x,y,u,v,t,note,requires] of [
    ['forecastle-poop',bow,stern,117,214,1816,219,100,'Ride past the drop prompt to arrive on the deck with the KN-57, below the wheel.'],
    ['poop-forecastle','sentinel-deck',bow,1902,246,164,215,76,'Stay in the portal to the end for the raised spawn deck.'],
    ['suites-provisions',suites,'provisions',724,317,1571,220,253,'Follow the corridor through the bedrooms to its end. You arrive by the stairs in Provisions.'],
    ['turbine-cargo',turbine,cargo,1435,254,169,210,162,'Take the portal behind the turbine. Look for the yellow car in Cargo Hold.',both],
    ['cargo-boiler',cargo,boiler,81,216,1021,215,180,'Use the end of the hold beyond the car. Arrive on the bottom floor facing the lower Boiler portal.',both],
    ['boiler-boat','boiler-top',boat,1037,174,819,193,198,'Use the top catwalk above the boilers. You arrive outside on Boat Deck.',dry],
    ['boiler-stairs',boiler,lower+'-cabins',976,215,616,171,228,'The bottom portal returns to the tiled landing by Millionaire Suites. Descend once for the pedestal.',dry],
    ['mid-engine',mid,'engine-floor',1056,300,1171,213,141,'Enter at the base of the funnel. Cross the low machinery floor to the doorway between two stairways for Turbine.',dry],
  ]) {
    const flight=from===bow || from==='sentinel-deck'
    const instruction=note+(flight?' For Boat Deck, use the Drop Down prompt over midships.':'')
    link(from,to,'portal',[x,y],[u,v],instruction,shortcut+'&t='+t+'s',
      {drain:requires===both?'both':requires===dry?'machinery':undefined,requires:requires||locked.requires,key:'portal-'+key,title:'Fast travel',cost:500,oneWay:true})
    if(flight) link(from,boat,'portal',[x,y],[822,266],
      'Press interact when Drop Down appears above midships. Waiting takes you all the way across the ship.',
      earlyExit+'&t='+(from===bow?5:106)+'s',{...locked,key:'exit-'+key,title:'Drop onto Boat Deck',cost:500,oneWay:true,noPin:true,alternateOf:'portal-'+key})
  }
  pin('spawn','spawn-area',bow,169,272,'Bow spawn','Face the wheelhouse. The outside steps lead up to Bridge and the doors below lead to State Rooms.',31)
  pin('sentinel','quest-mechanism','sentinel-deck',1883,208,'Sentinel Artifact','Interact with the floating Artifact above the wheel to open the lower branches and power the portals.','setup-1',{overview:true})
  const pap=pack('pack-a-punch',[
    ['pap-poop',stern,1759,215,'Poop Deck','On the open deck below the raised wheel.',225],
    ['pap-stairs','stairs-base',672,215,'Grand Staircase','At the very bottom of the Grand Staircase.',438],
    ['pap-cargo',cargo,279,216,'Cargo Hold','Inside the flooded bow compartment beyond Mail Rooms.',584],
    ['pap-turbine',turbine,1363,212,'Turbine Room','In the low pit beyond the engine machinery.',734],
  ].map(([id,r,x,y,name,h,t])=>[id,r,x,y,'PaP pedestal · '+name,h+' The last activated site gets the machine first. It can move later.',t,'candidate']))
  pack('workbench',[
    ['shield-bench','stern-low',1633,274,'Ballistic Shield bench','At the base of the outer stairs by the third-class entrance. Return for repairs.',216],
    ['distillation-bench','engine-top',1304,144,'Distillation Kit bench','On the high walk as you enter from Provisions. Use it for Kraken upgrades.',674],
  ])
  const drains=a.cite('Doughnuts · Both drain valves','https://www.youtube.com/watch?v=80Xhu9UYoNo')
  pin('cargo-valve','quest-mechanism',cargo,179,287,'Cargo drain valve','Swim around the stacked cargo to the white wall pipes. Turn the wheel under the lamp beside the crate with red cases. Drain Cargo again before using the solar model.',drains+'&t=14s')
  pin('boiler-valve','quest-mechanism',boiler,1060,257,'Boiler drain valve','From the Koshka wall, enter Boiler Room on the lowest floor. Swim along the boilers. Turn the wheel under the white lamp beside the blue pipes.',drains+'&t=30s')
  a.perks([['Danu','bow-low',274,301,55],['Zeus',lounge,898,240,331],['Ra',dining,914,218,465],['Odin',engine,1102,210,686]])
  a.boxes([[boat,748,128,141],['upper-lounge',654,243,283],[lounge,833,143,327],[aft,1552,210,209],
    [lower+'-cabins',613,116,416],[dining,860,328,460],[mail,258,274,562],[boiler,987,259,705]])
  a.wall([
    ['Strife',bow,205,199,44],['Essex Model 07','bow-rise',353,250,64],['Escargot',bridge,415,198,81],['RK 7 Garrison',bridge,497,205,110],
    ['Spitfire',upper,651,160,122],['Auger DMR',boat,878,134,145],['VAPR-XKG',sun,1230,139,165],['GKS','aft-upper',1374,266,178],
    ['KN-57',stern,1857,293,229],['M1897 Trebuchet',lounge,767,192,307],['Bowie Knife',lounge,803,310,322],
    ['Saug 9mm',state,386,172,380],['MOG 12',state,509,258,393],['Swordfish',lower,542,128,447],
    ['MX9','galley',1037,110,471],['Bowie Knife','galley',1001,304,476,'Look on the other side of the kitchen.','wall-bowie-galley'],
    ['GKS',star,1150,132,507,'At the window before continuing toward Aft Decks.','wall-gks-starboard'],
    ['VAPR-XKG','mail-steps',201,244,549,'Turn down the first flight below the bow.','wall-vapr-mail'],
    ['Titan',cargo,277,261,583],['Maddox RFB',berths,1808,270,620],['ICR-7','provisions',1400,294,656],
    ['Koshka','engine-floor',1122,214,716],
  ])
  const parts=pack('buildable-part',[
    [bridge,471,272,'Maintenance room.'],[bridge,482,165,'Passage railing behind the RK 7.'],[bridge,361,151,'Outside railing facing the bow.'],
    [state,429,166,'Towel cupboard opposite the Saug room.'],[state,392,120,'Chair in the left room when coming from spawn.'],[state,483,231,'Rolling chair beside the MOG room.'],
    ['provisions',1396,257,'Apple crates by the ICR.'],['provisions',1461,111,'Boxes behind the stairs up to third class.'],['berths-entry',1808,249,'Railing by the stairs to Poop Deck.'],
  ].map(([r,x,y,h],i)=>['shield-'+(i+1),r,x,y,'Shield · '+['Bridge','State Rooms','rear'][Math.floor(i/3)]+' part',h+' One spawn in each group of three.','setup-shield','candidate']))
  const kit=pack('buildable-part',[
    [lounge,776,308,'Table by the knife.'],[lounge,858,160,'Corner table.'],['galley',1011,291,'Counter by the fires.'],
    ['galley',1058,313,'Shelf beside the clock.'],[cargo,213,136,'Wall crates.'],[cargo,181,217,'Central crates.'],
  ].map(([r,x,y,h],i)=>['kit-'+(i+1),r,x,y,'Distillation Kit part',h+' One piece per room.','distillery-parts','candidate']))
  const clocks=pack('code-symbol',[
    [mail,156,275],[bridge,361,215],[upper,609,206],[lounge,797,194],['galley',1050,325],['berths-steps',1492,285],
  ].map(([r,x,y],i)=>['clock-'+(i+1),r,x,y,'Clock · '+clockLocations[i].name,clockLocations[i].hint.replace('; symbol','. Look for the symbol'),'clocks-1','candidate']))
  const outlets=pack('quest-mechanism',[
    [upper,640,146],[state,398,119],[dining,781,117],[aft,1462,183],[berths,1750,140],[lounge,841,166],
  ].map(([r,x,y],i)=>['outlet-'+(i+1),r,x,y,'Outlet · '+outletLocations[i].name,outletLocations[i].hint+' Check for an active element.','outlets-find','candidate']))
  const planets=pack('code-symbol',[
    [mail,177,186],[suites,609,326],[lower,545,304],['boiler-top',1036,229],[engine,1126,215],
    [bridge,452,212],[state,492,175],[aft,1523,261],[bow,147,161],
  ].map(([r,x,y],i)=>['planet-'+voyagePlanets[i].image,r,x,y,`${voyagePlanets[i].name} · ${voyagePlanets[i].glyph}`,voyagePlanets[i].hint+' '+voyagePlanets[i].sky,'pipes-2']))
  const chests=pack('weapon-crate',[[mail,180,244],['provisions',1415,178],[state,529,303],[turbine,1448,263],['galley',1049,94]]
    .map(([r,x,y])=>['chest-'+r,r,x,y,'Kraken chest','Check for the active chest. Use the Stoker key, then kill nearby until it moves.','kraken-key','candidate']))
  const drops=pack('quest-item',[['Compass',boat,776,104],['Telescope',stern,1880,265],['Globe',mid,1091,107],['Binoculars',bow,179,293],['Pliers',aft,1501,291]]
    .map(([item,r,x,y])=>['kraken-'+r,r,x,y,'Kraken delivery · '+item,`Look along the rail for ${item.toLowerCase()} on a crate matching the chest clue.`,'kraken-item','candidate']))
  const safes=pack('quest-mechanism',[[berths,1725,255],[lounge,870,276],[bridge,439,240],[suites,654,320]]
    .map(([r,x,y])=>['safe-'+r,r,x,y,'Shield safe','Fit the code breaker and take the matching bone from Mail. Bash the breaker free before moving on.','shield-safes']))
  pack('quest-mechanism',[
    ['breaker',mail,223,262,'Safe & bone codes','Bash the safe with the shield. Read the papers beside the four bones.','shield-codebreaker'],
    ['car',cargo,224,271,'Flying car','Return with the bones deposited. Interact with the car and relaunch it here if necessary.','shield-car'],
    ['minutes',bridge,381,211,'Clock levers · minutes','Match the minute hands by symbol. A single movement changes five minutes.','clocks-2'],
    ['engine-hours',engine,1143,160,'Clock levers · Fire & Water','Use the lower-left and upper-right controls for Fire and Water hours.','clocks-2'],
    ['stern-hours','sentinel-deck',1859,239,'Clock levers · Air & Earth','Face the wheel. Use the left control for Air hours and the right for Earth.','clocks-2'],
    ['pipes',turbine,1381,145,'Nine leaking pipes','Scan the walls and ceiling with the Decayed Kraken. Watch the steam turn to water.','pipes-1'],
    ['solar',cargo,255,256,'Solar system model','Drain Cargo after activating the nine symbols. Interact and record the flashes.','pipes-2'],
  ])
  const sprint=a.cite('MysteryHQ · Continuous ice run along the port side','https://www.youtube.com/watch?v=38UXtUKgt08')
  const eye=a.cite('Fast Guides Glitch · Final ice block, underwater socket and five arenas','https://www.youtube.com/watch?v=wk_T29xR8Ug')
  const iceStops=pack('ice-block',[
    ['ice-bow','bow-low',296,298,'Ice · Forecastle stairs','Facing the stern, open the path up the outside stairs on your right. Leave the cabin doors alone.',sprint+'&t=368s','conditional'],
    ['ice-bridge',bridge,495,287,'Ice · Bridge hallway','Turn into the Bridge from the port landing. Clear the corridor toward the glass dome.',sprint+'&t=385s','conditional'],
    ['ice-dome',upper,669,271,'Ice · Grand Staircase exit','Stay up top. Clear the ice in the doorway to Boat Deck instead of descending to the Lounge.',sprint+'&t=395s','conditional'],
    ['ice-boat',boat,883,298,'Ice · Boat Deck rail','Follow the rail with the funnel on your left. Open the lane toward the lifeboats.',sprint+'&t=412s','conditional'],
    ['ice-ramp',port,1208,327,'Ice · broken hull','Below the lifeboats, break through to the tilted wreckage. Run up the debris toward Aft Decks.',sprint+'&t=429s','conditional'],
    ['ice-aft',aft,1513,262,'Ice · Aft stairs','Pass the box landing and clear the right stairway. The opposite flight has its own block.',sprint+'&t=444s','conditional'],
    ['ice-lower','stern-low',1675,269,'Ice · third-class door','Clear the stairs by the entrance to the berths. Climb onto the open stern deck.',eye+'&t=787s','conditional'],
    ['ice',stern,1891,193,'Final ice block','Destroy the block at the steps up to the wheel. Take the shot early if the previous stairs give you a clear sightline.',eye+'&t=795s','conditional'],
  ])
  pin('sun-orb','orb',bow,154,218,'Sun orb · start the ice sprint','The orb settles at the mast near spawn. Restock first, then hold interact together. Take the right side while facing the stern.',eye+'&t=727s','conditional')
  pin('boss-circle','boss-arena',stern,1812,237,'Eye of Odin entrance','Hold interact together inside the orange circle. Swim down to the glowing socket among the rune-covered tentacles. Interact as a team.',eye+'&t=808s','conditional')
  const waves=pack('ritual-site',[
    ['eye-first',stern,1781,167,'1 · Poop Deck','Survive the first wave on the stern. Save your ammunition for the enemies around you. The Eye is immune.',eye+'&t=845s','conditional'],
    ['eye-engine',engine,1193,142,'2 · Engine Room','Keep moving around the catwalks and watch the stairs. Clear the second wave before the ship moves you again.',eye+'&t=867s','conditional'],
    ['eye-state',state,455,210,'3 · State Rooms','Watch the two lanes toward the bow. Peek around the active doorway and fire at the pupil during the beam.',eye+'&t=895s','conditional'],
    ['eye-rail',star,1174,114,'4 · Starboard promenade','Use the rail-side cover to fire down the long corridor. Damage the pupil while it fires.',eye+'&t=943s','conditional'],
    ['eye-final',stern,1927,216,'5 · Poop Deck finale','Track the Eye toward the stern. When it shakes and charges, focus fire on the pupil to interrupt the wipe. Stop three charges.',eye+'&t=971s','conditional'],
  ])

  group('area-upper','Upper ship','area-bridge area-state-rooms area-1st-class-lounge')
  group('area-poop','Poop Deck','area-poop-deck area-stern-low area-sentinel-deck')
  group('area-mail','Mail Rooms','area-mail-rooms area-mail-steps')
  group('area-stairs','Grand Staircase','area-upper-grand-staircase area-upper-lounge area-lower-grand-staircase area-lower-grand-staircase-cabins area-stairs-base')
  group('area-berths','Third class & Provisions','area-3rd-class-berths area-provisions')
  group('area-cargo','Cargo Hold','area-cargo-hold')
  group('area-turbine','Turbine Room','area-turbine-room')
  group('area-engine','Machinery','area-engine-room area-boiler-room')
  bind('setup-1',['sentinel',...pap])
  bind('setup-shield',[...parts,'shield-bench'])
  bind('setup-drain','cargo-valve boiler-valve')
  bind('setup-2 distillery-parts',[...kit,'distillation-bench'])
  bind('clocks-1',clocks,'candidates')
  bind('clocks-2','minutes engine-hours stern-hours')
  bind('clocks-3 outlets-find outlets-create',outlets,'candidates')
  bind('outlets-trials','area-poop-deck area-cargo-hold area-boat-deck area-boiler-room','sequence')
  bind('pipes-1','pipes boiler-valve')
  bind('pipes-artifact','pap-turbine')
  bind('pipes-2 pipes-3',[...planets,'solar'])
  bind('boss-1',['sun-orb',...iceStops],'sequence')
  bind('boss-2','boss-circle eye-first eye-engine','sequence')
  bind('boss-staterooms','eye-state eye-rail','sequence')
  bind('boss-3','eye-final')
  bind('kraken-key',chests,'candidates')
  bind('kraken-item',drops,'candidates')
  bind('distillery-upgrade','distillation-bench')
  bind('shield-codebreaker','breaker')
  bind('shield-safes',['breaker',...safes])
  bind('shield-car','car area-bridge area-promenade-starboard-deck area-3rd-class-berths area-1st-class-lounge area-engine-room area-mail-rooms area-millionaire-suites')
  bind('shield-fireworks','area-forecastle area-poop-deck shield-bench')
  run('First trip to the Artifact','spawn area-bridge area-boat-deck area-mid-deck area-promenade-starboard-deck area-aft-decks sentinel','Follow the open upper deck. Use the starboard stairs beside the ice, then continue past the GKS to the stern. Budget for debris.')
  run('Lounge & wreckage','spawn area-bridge area-upper-lounge area-1st-class-lounge area-promenade-port-deck area-aft-upper sentinel','Go down one landing at the dome. Leave the Lounge on the port side and climb the broken hull.')
  run('Cabins & dining route','spawn area-state-rooms area-lower-grand-staircase-cabins area-dining-hall area-galley area-promenade-starboard-deck area-aft-decks pap-poop','Take the cabin entrance below the Bridge. Climb one level from the suites for Dining Hall. Open the stairwell behind the Galley.')
  run('Four Pack-a-Punch pedestals','sentinel pap-poop pap-turbine pap-cargo pap-stairs','After taking the Artifact, do the stern branch first. With both areas drained, take the Turbine portal to reach Cargo. Save the Grand Staircase for last to start the machine there.')
  run('Cargo & the bow drain','spawn area-mail-steps area-mail-rooms cargo-valve pap-cargo','After the Artifact, use the hatch stairs. The room under Mail is a dead end on foot.')
  run('Machinery & the stern drain','shield-bench area-3rd-class-berths area-berths-steps area-provisions distillation-bench perk-odin boiler-valve pap-turbine','Descend through third class and the freezer. Look for the blue pipes and the white lamp on the lowest floor. Return through Engine to the last pit.')
  run('Ice sprint · port side',['sun-orb',iceStops[0],'area-bow-port',...iceStops.slice(1,6),'area-aft-port',...iceStops.slice(6)],
    'Rehearse before touching the Sun orb. Take the port side, on your right facing the stern. Break only the ice on this path. Use the outer stairs below the lifeboats.',
    {walkingOnly:true,preferred:['port-spawn','port-rise','bridge-port','dome-port','boat-port','aft-port-stern']})
  run('Eye of Odin · five waves',waves,
    'After the orange circle, swim to the glowing socket below the ship. The fight moves you to each arena automatically. Advance when the screen flashes.',
    {scripted:true})
  a.reverseNotes({
    'bridge-upper-grand-staircase bridge-port':'Walk away from the dome through the side corridor toward the ship’s wheel.',
    'upper-grand-staircase-boat-deck dome-port':'Use the door on the outer rail nearest the blue dome.',
    'upper-lounge-1st-class-lounge':'Take the passage back past the Trebuchet toward the curved staircase.',
    '1st-class-lounge-promenade-port-deck':'Enter by Zeus from the open port walkway.',
    'dining-port':'Enter the dining room by the Ra side passage.',
    'millionaire-suites-lower-grand-staircase-cabins':'Take the lower passage into the bedroom suites.',
    'engine-top-provisions':'Go through the freezer side of Provisions to reach the workbench.',
    'engine-floor-turbine-room':'Leave the pedestal through the doorway between the two metal stairs.',
    'port-rise':'Return down the port steps to Danu beside the State Rooms entrance.',
    'engine-west-engine-room engine-other':'Climb the side stairs beside Odin for the upper Boiler catwalk.',
    'galley-promenade-starboard-deck':'Enter the dark stairwell beside the ice and descend to the kitchen shelves.',
    'mail-rooms-cargo-hold':'Return through the Cargo door and climb the metal steps to the sorting tables.',
    'bow-low-state-rooms state-port':'Leave either cabin passage for Danu on the lower bow.',
    'promenade-port-deck-aft-upper':'Follow the tilted debris down toward the open port walkway.',
    'sun-deck-aft-upper':'Round the corner above the raised stern paths. Continue along the rail past the VAPR.',
    'engine-room-turbine-rim turbine-port':'Follow the side walkway back toward Odin.',
    'bow-rise-bow-landing':'Descend one flight on the starboard side.',
    'bow-rise-bow-port':'Descend one flight on the port side.',
    'bow-landing-bridge bow-port-bridge':'Walk out of the wheelhouse and down one short flight toward the bow.',
    'mid-deck-promenade-port-deck':'Take the outside stairs up from the port rail.',
    'aft-upper-aft-decks':'Climb the sloping debris near the box toward the GKS corner.',
    'aft-decks-aft-star aft-decks-aft-port':'Climb to the landing with the box and the opposite window.',
    'aft-star-stern-low aft-port-stern-low':'Go up from the workbench deck toward the Aft Decks.',
    'aft-star-stern aft-port-stern':'Go down from the pedestal to the rail outside third class.',
    'poop-deck-sentinel-deck':'Descend from the wheel to the pedestal on the deck below.',
    'mail-steps-mail-rooms':'Climb from the sorting tables to the VAPR landing.',
    'berths-steps-provisions':'Climb by the crates to the landing beside the clock.',
    'boiler-stairs-boiler-room':'Use the side stairs from the flooded boiler floor.',
    'turbine-rim-turbine-room':'Use the side steps at the edge of the turbine pit.',
  })
  a.set('Ballistic Shield','shield-*')
  a.set('Distillation Kit','kit-* distillation-bench')
  a.set('Four pedestals & drains','pap-* cargo-valve boiler-valve')
  a.set('Clocks & levers','clock-* minutes engine-hours stern-hours')
  a.set('Elemental outlets','outlet-*')
  a.set('Planet symbols','planet-* solar')
  a.set('Kraken chests & deliveries','chest-* kraken-*')
  a.set('Shield safes','safe-* breaker')
  const side={activityIds:['side-quests']}
  const music=a.cite('Call of Duty Maps · Drowning coins','https://callofdutymaps.com/zombies/voyage-of-despair/')
  for (const [key,r,x,y,color,hint] of [
    ['bow','bow-rise',377,113,'green','Check behind the burning crate beneath the next stairs above Danu.'],
    ['stairs','stairs-base',604,246,'blue','At the bottom pedestal, turn around and scan the ceiling above the stairwell.'],
    ['sun',sun,1171,105,'red','Look toward the lifeboat beside the VAPR and aim between the bags.'],
    ['stern',stern,1763,304,'purple','Find a box by the coils of rope and barrel below the Artifact platform.'],
  ]) pin('song-'+key,'music-item',r,x,y,'Drowning · '+color+' coin',hint+' Shoot all four coins to play the song.',music,side)
  const fish=a.cite('COD Zombies Guides · Free perk fish','https://www.codzombiesguides.com/side-quests/black-ops-4/voyage-of-despair/fish-free-perk/')
  for(const [key,r,x,y,spot,hint] of [
    ['boiler','boiler-top',1055,116,'Boiler pipe','Look up at the pipe over the rear doorway. The fish falls to the submerged floor.'],
    ['grate',star,1082,176,'Galley grate','Look through the grate beside the Galley and shoot the fish on the beam. Collect it beside Odin in Engine Room.'],
    ['funnel',sun,1152,126,'Funnel','Look up at the rim of the funnel. Check the ground beside the Mid Deck portal after the shot.'],
    ['stern',stern,1757,134,'Stern wire','Look for the fish hanging overhead. Check between the two side stairways after firing.'],
    ['aft',aft,1517,187,'Aft wire','Look above the box site. Check the ground at the box after your shot.'],
    ['bow',bow,185,151,'Crow’s nest','Aim underneath the lookout and collect the fish directly below.'],
  ]) pin('fish-'+key,'perk-fish',r,x,y,'Perk fish · '+spot,hint+' Only one fish appears at a time. Collect it before checking the other spots.',fish,{...side,availability:'candidate'})
  pin('fish-crate','perk-reward',sun,1282,107,'Sun Deck fish crate','Find the crate with two fish on it. Deposit all six collected fish for a random perk.',fish,{...side,availability:'conditional'})
  a.set('Drowning coins','song-*')
  a.set('Free perk fish','fish-*')
  a.set('Ice sprint · port side','sun-orb ice-* ice')
  a.set('Eye of Odin','boss-circle eye-*')
  const result=a.finish()
  connectVoyage(result.data)
  return result
}
