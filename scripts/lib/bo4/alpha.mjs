import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, tree, wall } from './draw.mjs'

export default function alpha(guide) {
  const a=atlas(guide,{
    start:'checkpoint',width:1190,height:1070,theme:'ash',
    orientation:'Power House ↑  ·  Green left  ·  Yellow right',
    note:'Face the Power House from spawn. The town and bunker use the same orientation. Four of six vents need repair. Telepads are movable, so directions only use the server shortcut when you enable fast travel and place that pair.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  a.cite('PvtLoganator · Surface and bunker','https://www.reddit.com/r/CODZombies/comments/chax94/two_weeks_overdue_but_here_it_is_my_map_layout/')
  a.cite('RayPoopertonIII · Nuketown reference','https://www.reddit.com/r/CODZombies/comments/cxfzzg/detailed_maps_for_all_black_ops_4_zombies_maps/')
  const manual=a.cite('MMMrKennedy · Alpha Omega','https://mmmrkennedy.com/games/BO4/alpha_omega/alpha_omega_guide')
  const tvRef=a.cite('Cod Zombie Guides · Static screens','https://www.codzombieguides.com/alpha-omega')
  const ventRef=a.cite('Gfinity · Vent locations','https://gfinityesports.fly.dev/article/black-ops-4-dlc-3-zombies-alpha-omega-pack-a-punch-guide-operation-apocalypse-z')
  a.cite('ZFRR · Wall weapons','https://zfrr.me/hub/alpha-omega-weapons/')
  const pad=(x,y)=>disc(x,y,20,'#26546b')+disc(x,y,9,'#58bbcc')
  const car=(x,y,angle=0,w=43,h=87,color='#3b584d')=>group(x,y,angle,path(rect(0,0,w,h,8),color,'#202931',4)+block(4,15,w-8,14)+block(4,h-28,w-8,14)+path('M5 6h9M'+(w-14)+' 6h9','none','#e7d5ae',5))
  level('town','Town','Follow the road to power. Green and Yellow have bunker hatches out back. Two more entrances sit behind APD Interrogation and Operations.')
  room('checkpoint','Security Checkpoint',586,989,'M483 907H726V1039H483Z','Begin at the end of the road. Look at the yellow bunker board before dropping onto the street.',39,{tone:'steel',short:'Checkpoint',aliases:'spawn military checkpoint site entrance camp edward'})
  room('entrance','Site Entrance',584,817,rect(458,705,272,176,10),'Walk between the vehicles. APD Interrogation is on your left and Operations is on your right.',54,{aliases:'military checkpoint spawn'})
  room('street','Central Street',591,564,'M464 453H723V677H456V493Z','Brew and GKS sit on the approach to the cul-de-sac. Both the medical facility and the prison block open onto this street.',66,{tone:'steel'})
  room('circle','Cul-de-sac',590,351,'M423 269L483 193H671L766 266V391L681 446H489L424 400ZM577 228V310H716V228Z','The bus and moving truck divide the road. Go straight past them to Power House.',73,{short:'Cul-de-sac',aliases:'nuketown cul de sac bus'})
  room('truck','Red moving truck',648,284,rect(577,228,139,82,6),'Enter the cargo bay for Galvaknuckles and ICR-7.',86,{tone:'rust',short:'Red truck'})
  room('power','Power House',580,89,'M421 30H762V143H663L581 173L503 143H421Z','Open the garage beyond the truck. Find the switch and the server at the rear.',79,{tone:'slate',aliases:'garage power station'})
  room('green','Green House Downstairs',296,299,'M190 236L347 156L403 274L384 310L403 359L255 412L208 324Z','Spitfire is downstairs. Go through the kitchen to the garden stairs.',232,{tone:'moss',short:'Green House',aliases:'blue house b'})
  room('green-yard','Green House Backyard',125,191,'M33 80L204 36L304 116L147 208L194 375H45Z','Enter the hatch beyond the gazebo to reach Diner. Use the outdoor staircase for the workbench.',221,{tone:'lawn',short:'Green yard',aliases:'blue house backyard'})
  room('yellow','Yellow House Downstairs',875,283,'M780 251L850 152L1018 241L954 393L801 340Z','Find Cola inside the garage. The interior staircase leads up to the clock and locked desk.',160,{tone:'gold',short:'Yellow House',aliases:'a kitchen cola'})
  room('yellow-yard','Yellow House Backyard',1063,200,'M918 139L982 102L984 44L1142 92V403H1004L1059 239Z','Pass MX9 to the shelter leading to Lounge. Check the table under the stairs for a TV.',147,{tone:'lawn',short:'Yellow yard'})
  room('shed','Yellow House shed',937,87,rect(844,35,98,65,5),'The shed in the yard has a power-up behind its door.',153,{tone:'wood',short:'Shed'})
  room('transfusion','Transfusion Facility',326,552,'M232 472H260V444H366V475H417V654H232Z','Look for the operating chair, the canister rack and the barrier for the red crawler.',206,{tone:'stone',short:'Transfusion',aliases:'house d'})
  room('med-yard','Transfusion Facility Backyard',115,499,'M46 404H199V610H42Z','Check the box site and the stacks of materials. Continue along the fence toward Green House.',200,{tone:'lawn',short:'Medical yard'})
  room('interrogation','APD Interrogation',324,804,'M232 709H409V885H358V925H246V891H219Z','The Saug and broken A.D.A.M. are in the surface building. Use its backyard bunker to reach APD Control.',181,{tone:'steel',short:'Interrogation',aliases:'house f'})
  room('apd-yard','APD Interrogation Backyard',123,765,'M41 637H189V936H107L40 884Z','Look behind the house for the vent and the Solitary shelter entrance.',194,{tone:'lawn',short:'APD yard',aliases:'solitary bunker entrance'})
  room('prisoner','Prisoner Holding',841,554,rect(770,438,157,207,8),'Watch for the cell and the Escargot wall next to the garage.',130,{tone:'slate',short:'Prisoner Holding',aliases:'house c prison'})
  room('prison-yard','Prisoner Holding Backyard',1030,541,rect(963,433,181,219,13),'The marked Telepad site and a possible Mystery Box are here. Cut through to Operations.',136,{tone:'lawn',short:'Prison yard'})
  room('operations','Operations',847,810,'M771 722H826V681H945V903H771Z','Use the ground floor for Rushmore and the server. Take the inside stairs to the assembly kit bench.',96,{tone:'clay',aliases:'house e'})
  room('ops-yard','Operations Backyard',1057,825,'M982 687H1144V952H986Z','Look for the concrete shelter in this yard to reach Storage.',111,{tone:'lawn',short:'Ops yard'})
  a.group('area-houses','Yellow and Green Houses','area-green area-green-yard area-green-up area-yellow area-yellow-yard area-yellow-up')
  way('checkpoint','entrance',[580,902],'Leave spawn between the barriers.',{width:63})
  way('entrance','street',[574,667],'Walk toward Brew.',{width:73})
  way('street','circle',[590,428],'Follow the street into the original Nuketown block.',{width:86})
  way('circle','truck',[642,340,647,301],'Enter from the back of the cargo bay.',{width:43})
  way('circle','power',[538,307,550,179],'Go around the moving truck and into the garage.',{width:61})
  way('circle','green',[437,310,392,310])
  way('circle','yellow',[774,335,826,322])
  way('green','green-yard',[257,289,169,263,111,267])
  way('yellow','yellow-yard',[976,277,1042,287,1085,281])
  way('yellow-yard','shed',[1027,117,928,66])
  way('entrance','interrogation',[441,821,399,821])
  way('interrogation','apd-yard',[213,783,167,782])
  way('apd-yard','med-yard',[125,625])
  way('med-yard','transfusion',[192,520,245,520])
  way('transfusion','street',[413,567,495,567])
  way('med-yard','green-yard',[124,378,117,312],'Continue through the rear gate after restoring power.',{source:215,requires:'Power on',gate:[124,389,0,35],essential:true})
  way('entrance','operations',[753,846,814,846])
  way('operations','ops-yard',[961,817])
  way('ops-yard','prison-yard',[1069,671])
  way('prison-yard','prisoner',[926,538])
  way('prisoner','street',[773,556,686,557])
  way('prison-yard','yellow-yard',[1065,405,1084,321],'Power opens the rear gate toward the MX9.',{source:141,requires:'Power on',gate:[1064,418,0,36],essential:true})
  way('prisoner','operations',[813,636,848,682,849,722],'Use the door beside the cell toward the Rushmore building.',{source:123})
  way('transfusion','interrogation',[323,676,316,720],'Pass between the two houses along the alley.',{source:201})
  detail(path('M601 858V444','none','#e1cd75',4,'stroke-dasharray="24 16"')+car(495,298,-20,49,116,'#9e7925')+car(673,391,-64)+car(623,605,10)+car(523,755,23,57,105,'#695743')+car(682,829,178))
  detail(crate(511,921,32)+crate(656,960,31,8)+wall('M534 1020H673M434 120H512')+car(613,43,4,54,82,'#904735')+block(689,42,54,25)+pad(464,79)+pad(504,639))
  detail(tree(81,154,38)+tree(149,116,20)+tree(1071,121,26)+tree(890,137,12)+tree(1071,609,26)+tree(1024,848,17)+tree(98,897,30)+tree(170,547,17)+tree(88,316,20)+tree(1108,368,19))
  detail(wall('M280 201L321 279L373 255M238 326L297 301M884 177L852 230M828 288L892 317L877 352')+block(276,351,54,22,-25)+block(939,233,24,73,26)+pad(90,235)+pad(1117,514)+pad(69,671))
  detail(block(304,499,48,77)+wall('M263 506V593H331M847 633V554H903M911 484H802V533')+grate(805,459,92,28)+block(276,740,84,23)+block(374,804,25,48)+grate(793,784,46,52)+block(858,726,57,27)+wall('M818 730V768H894V837'))
  level('upstairs','Upstairs','These are separate upper floors. Both painted houses have back stairs and a drop toward the street. There is no walkway between rooftops.',{width:1120,height:780})
  room('green-up','Green House Upstairs',262,185,'M47 89H144V45H433V152H479V246H430V337H135V216H47Z','Craft at the bench, check the painting by the stairs and look beside the back balcony for clock B.',239,{tone:'moss',short:'Green upstairs',aliases:'green house blue b'})
  room('yellow-up','Yellow House Upstairs',838,183,'M676 45H965V89H1061V223H974V337H667V251H624V153H676Z','Unlock Pernell’s drawer with the Solitary key. Check the desk lamp and shelf for tubing.',169,{tone:'gold',short:'Yellow upstairs',aliases:'yellow house a'})
  room('apd-up','APD Interrogation Upstairs',297,583,'M118 459H414V520H472V705H118Z','Check the computer desk for Sawyer’s code. The opening leads down to the backyard.',187,{tone:'steel',short:'APD upstairs'})
  room('ops-up','Operations Upstairs',844,587,'M666 487H765V423H1004V704H666Z','Look by the filing cabinet and the door to the Ray Gun bench. A hole returns to the floor below.',103,{tone:'clay',short:'Ops upstairs'})
  detail(ghost('M490 185V152Q551 92 615 149V221L574 246V682H531V248L490 217Z'),true)
  detail(wall('M143 214H253V302M330 49V160H384M334 255H427M740 47V218H821M899 149H960M899 248H961')+block(158,82,79,37)+block(355,57,65,36)+block(155,292,76,30)+block(841,43,105,42)+block(889,273,67,36)+pad(812,244))
  detail(wall('M177 463V520H297V617M399 524V632H335M805 425V552H846M765 628H901V692')+block(190,497,63,23)+block(357,658,78,32)+block(696,505,56,29)+grate(918,463,49,87)+block(789,655,75,25))
  for(const [from,to,p,q,t] of [
    ['green','green-up',[336,299],[395,212],237],['yellow','yellow-up',[836,245],[712,216],164],
    ['green-yard','green-up',[162,326],[104,151],229],['yellow-yard','yellow-up',[1037,356],[1012,154],169],
    ['interrogation','apd-up',[325,859],[156,651],184],['operations','ops-up',[917,863],[735,670],101],
  ]) link(from,to,'stairs',p,q,from.includes('yard')?'Use the outside stairs on the garden side.':'Use the inside stairs.',t,{title:from.includes('yard')?'Back stairs':'Inside stairs'})
  for(const [from,to,p,q,t] of [
    ['green-up','circle',[450,201],[456,277],244],['yellow-up','circle',[648,193],[741,308],176],
    ['apd-up','apd-yard',[142,548],[155,741],189],['ops-up','operations',[868,585],[856,799],106],
  ]) link(from,to,'drop',p,q,'Jump down here. To go back up, take the stairs.',t,{oneWay:true,title:'Window drop'})
  level('bunker','Bunker','Cross the road below ground via Diner → Beds → Lounge or Solitary → Generators → Storage. APD Control links Solitary to the rear Storage exit.')
  room('diner-entry','Diner · bunker stairs',185,158,'M62 79H310V167H239V246H95V184H62Z','From Green House, stop at Marlton’s door on the way to Diner.',250,{tone:'steel',aliases:'green house entrance marlton',short:'Diner stairs'})
  room('diner','Diner',196,381,'M43 280H290V314H351V440H266V504H132V460H40Z','Soda is behind the counter. Follow the red tiles to the circular passage for Beds.',255,{tone:'rust'})
  room('beds','Beds',562,235,'M407 65H712V306H680V365H441V314H407Z','The machine at the center of the sleeping quarters opens once the vents are clear. Two passages lead to Generators.',275,{tone:'steel',aliases:'pack-a-punch beds barracks'})
  room('lounge','Lounge',910,223,'M815 63H983V151H1031V315H958V360H810Z','Pass the bar and T.E.D.D. to reach the right-hand bunker stairs.',293,{tone:'wood',aliases:'bar tedd'})
  room('lounge-entry','Lounge · bunker stairs',1102,267,rect(1064,145,91,243,7),'These are the stairs to the Yellow House Backyard.',304,{short:'Exit stairs',tone:'steel'})
  room('generators','Generators',561,563,'M405 428H677V491H737V655H624V712H472V659H395Z','Start ventilation at the console. Follow the signs for Storage or Solitary on the opposite side.',334,{tone:'moss',aliases:'power ventilation tonic'})
  room('storage','Storage',964,677,'M863 586H987V543H1105V753H1028V794H862Z','Follow the yellow cable from Generators past the shelving to the exit. Check for Sergeant A.D.A.M.',353,{tone:'stone'})
  room('storage-exit','Storage · rear junction',947,926,'M861 841H993V901H1074V1000H898V957H859Z','Choose the stairs to Operations Backyard or take the side tunnel to APD Control.',360,{tone:'steel',short:'Rear junction'})
  room('solitary','Solitary',211,692,'M44 646H151V591H266V644H323V749H41Z','M1927 marks the short red passage. Take the steps into APD Control or go straight to the shelter behind Interrogation.',382,{tone:'rust'})
  room('apd','APD Control',419,896,'M123 813H329V786H576V861H664V1017H141L96 970Z','The pyramid chamber has exits toward Solitary and the Storage stairs. Approach the console to begin the final fight.',398,{tone:'slate',aliases:'pyramid boss avogadro'})
  way('diner-entry','diner',[145,228,142,283],'Pass the shelter door and follow the tiled floor.')
  way('diner','beds',[293,359,368,359,368,158,446,158],'Use the circular tunnel opposite the exit stairs.',{source:265})
  way('beds','lounge',[649,129,800,129,900,129],'Go across Beds from Diner toward the lounge sign.',{source:288})
  way('lounge','lounge-entry',[1041,231,1104,231])
  way('beds','generators',[455,260,454,383,467,547],'Take the left tunnel under the Generators sign.',{source:322})
  way('beds','generators',[673,275,766,282,765,403,618,402,618,503],'The second passage goes around the side of Beds.',{id:'beds-right',source:327})
  way('generators','storage',[713,584,808,584,847,662,945,662],'Follow the cables toward Storage.',{source:349})
  way('storage','storage-exit',[930,780,931,849],'Follow the exit sign to the crossover.',{source:360})
  way('generators','solitary',[525,699,515,760,387,760,349,694],'Follow the red-lit tunnel by Tonic.',{source:378})
  way('solitary','apd',[224,788,224,884],'The stairs near M1927 lead to APD Control.',{source:393})
  way('apd','storage-exit',[574,920,783,921,880,904],'Take the crossover corridor to the junction behind Storage.',{source:410})
  for(const [from,to,x,y,u,v,t] of [
    ['green-yard','diner-entry',81,116,151,110,249],['yellow-yard','lounge-entry',1112,274,1107,344,304],
    ['apd-yard','solitary',91,712,83,698,387],['ops-yard','storage-exit',1085,892,1031,951,365],
  ]) link(from,to,'stairs',[x,y],[u,v],'Use the concrete bunker entrance at the back of the house.',t,{title:'Bunker stairs'})
  detail(grate(71,141,28,42)+pad(311,388)+block(71,293,174,27)+block(74,335,42,68)+block(156,344,97,34)+posts([160,188,216,244],[399],8)+steps(368,250,31,53))
  detail(repeat(3,i=>block(432+i*90,85,58,30)+block(434+i*86,260,33,47))+block(532,142,64,42)+pad(598,106)+grate(469,325,124,22))
  detail(block(856,152,58,102)+path(rect(861,157,48,92),'#256255','#b3aa81')+block(965,175,34,102)+block(844,295,89,35)+steps(1046,228,31,44,90))
  detail(block(423,469,47,99)+grate(465,530,198,64)+posts([481,646],[520,604],11)+block(564,675,46,23)+steps(831,625,30,50,-30))
  detail(repeat(3,i=>block(883+i*73,608,35,85))+crate(890,727,26)+crate(978,735,35,-13)+grate(1054,566,29,78)+steps(932,818,31,36))
  detail(steps(224,785,31,51)+grate(135,671,27,52)+block(184,608,64,27)+steps(777,922,31,50,-90)+pad(609,981)+wall('M310 813V848H259V964H466V931H502')+block(336,862,92,72)+block(135,873,31,84)+block(516,810,35,51))
  pin('spawn','spawn-area','checkpoint',567,991,'Camp Edward spawn','Face the main road. The two-story buildings flank the checkpoint.',40)
  pin('power-switch','power-switch','power',669,68,'Power House switch','Enter the garage beyond the truck and use the switch inside.',80)
  pin('ventilation','generator','generators',438,518,'Ventilation lockdown console','Gather the team and start the lockdown here. Then look for four gassing houses above ground.','setup-1')
  pin('pap','pack-a-punch','beds',565,173,'Beds Pack-a-Punch','Clear all four active vents. If the alarm sounds, check the houses again.','setup-1','conditional')
  pin('rushmore','quest-mechanism','operations',812,784,'Rushmore','After Pack-a-Punch is open, advance a round to start using the computer.',98,{overview:true})
  pin('knuckles','wall-buy','truck',609,272,'Galvaknuckles','Buy the melee upgrade in the cargo bay for the TV step.',86)
  pin('green-bench','workbench','green-up',194,301,'Green House workbench','Build a shield or pair of Telepads up here.',239)
  pin('apd-bench','workbench','apd',153,936,'APD workbench','Craft Telepads or a shield by the chamber.',396)
  pin('mark-ii-bench','workbench','ops-up',941,479,'Ray Gun Mark II bench','Collect the three assembly kit parts and build the bench here.',103,'conditional')
  pin('server-origin','quest-item','power',448,113,'Server core','Lure a Jolting Jack into firing at the rack. Set both pads before lifting the core.','tasks-2','conditional')
  pin('server-target','quest-mechanism','operations',914,746,'Server slot','Take the core through the Prisoner Holding Telepad, then run straight to this slot.','tasks-2','conditional')
  a.perks([['Brew','street',534,578,67],['Cola','yellow',953,272,159],['Soda','diner',160,477,258],['Tonic','generators',710,524,338]])
  a.boxes([
    ['circle',681,368,82],['prison-yard',1097,567,137],['med-yard',104,461,200],
    ['green-yard',102,343,14],['yellow-yard',997,174,14],['diner',307,352,14],
    ['beds',667,110,14],['generators',689,618,14],['apd',534,828,14],
  ])
  a.wall([
    ['Strife','entrance',667,730,55],['Essex Model 07','entrance',510,731,59],['GKS','street',665,492,69],['ICR-7','truck',684,272,88],
    ['MOG 12','operations',790,727,95],['Escargot','prisoner',790,502,130],['MX9','yellow-yard',1105,330,144],
    ['Swordfish','yellow',918,351,165],['Saug 9mm','interrogation',269,734,183],['RK 7 Garrison','transfusion',350,621,206],
    ['M1897 Trebuchet','green-yard',141,206,218],['Spitfire','green',344,230,235],['VAPR-XKG','diner',78,374,254],
    ['KN-57','beds',456,248,274],['Auger DMR','lounge',948,88,294],['Maddox RFB','generators',634,466,334],
    ['Bowie Knife','generators',507,462,335],['Titan','storage',1021,699,352],['M1927','solitary',268,725,382,'The Tommy Gun wall is near the stairs into APD Control.'],
    ['Koshka','apd',132,893,398],
  ])
  const teleporters=pack('teleporter',[
    ['power',464,79,78],['prison-yard',1117,514,135],['street',504,639,61],['yellow-up',812,244,172],['apd-yard',69,671,199],
    ['green-yard',90,235,221],['diner',311,388,262],['beds',598,106,281],['apd',609,981,408],
  ].map(([r,x,y,t],i)=>['pad-'+r,r,x,y,'Telepad site',i<2?'Use the Power House and Prisoner Holding pair for the server delivery.':'Place one of your two Telepads here to connect it to the other deployed pad.',t,{availability:'conditional',overview:false}]))
  link('power','prison-yard','teleporter',[464,79],[1117,514],'Install the Power House and Prisoner Holding Telepads before taking the server core.','tasks-2',{title:'Server shortcut',requires:'Server Telepads placed',noPin:true})
  const vents=pack('generator',[
    ['ops','operations',855,703,'On the back room wall.'],['apd','apd-yard',171,807,'Outside on the rear wall of APD Interrogation.'],
    ['prison','prisoner',899,518,'By the cell near the back entrance.'],['transfusion','med-yard',181,491,'Outside the medical building, next to its rear exit.'],
    ['yellow','yellow',966,250,'Inside the garage near Cola.'],['green','green-yard',151,283,'Outside beside the rear steps.'],
  ].map(([key,r,x,y,h])=>['vent-'+key,r,x,y,'Ventilation unit',h+' Repair only if green gas is escaping.',ventRef,{availability:'candidate',overview:false}]))
  const clocks=pack('quest-mechanism',[
    ['yellow-up',742,135,'Wall beside the upstairs opening.'],['green-up',134,162,'By the upstairs balcony door.'],
    ['prisoner',831,613,'Near the side door facing Operations.'],['transfusion',273,491,'Beside the medical table.'],
    ['ops-up',833,557,'Under the lamp by the workbench room.'],['interrogation',287,845,'Left wall beside the stairs.'],
  ].map(([r,x,y,h],i)=>['clock-'+('abcdef'[i]),r,x,y,'Clock '+('ABCDEF'[i]),h+' Interact for 15 minutes, melee for an hour.',manual]))
  const rows=(type,key,title,source,items,availability='candidate')=>pack(type,items.map(([r,x,y,h],i)=>[key+'-'+(i+1),r,x,y,title+' · '+(i+1),h,source,availability]))
  const shield=rows('buildable-part','shield','Riot Shield','setup-shield',[
    ['circle',516,355,'Rear wheel on the driver side of the bus.'],['circle',682,408,'Front wheel on the driver side of the green car.'],['circle',542,267,'Beneath the couch in the debris near the truck.'],
    ['operations',909,822,'Filing cabinet in the garage.'],['operations',850,752,'Desk by green screens.'],['ops-up',730,534,'Upstairs filing cabinet.'],
    ['beds',448,114,'Cardboard boxes on a shelf.'],['beds',521,85,'Dresser at the barrier.'],['beds',620,249,'Chair by the fallen shelf.'],
  ])
  const pads=rows('buildable-part','telepart','Telepad part','telepads-parts',[
    ['transfusion',382,559,'Locker near the front door.'],['transfusion',321,559,'Under the treatment chair.'],['med-yard',148,544,'On stacked boxes.'],
    ['green',356,287,'Corner near the front entrance.'],['green',266,330,'Under the broken kitchen barrier.'],['green-up',96,196,'Outside on the balcony.'],
    ['generators',445,618,'Yellow railing opposite Tonic.'],['generators',550,648,'By the yellow buckets.'],['generators',492,458,'Blue barrels by the Beds tunnel.'],
  ])
  const kit=rows('buildable-part','kit','Assembly kit','extras-1',[
    ['yellow',878,289,'Tubing on the kitchen table.'],['yellow-up',923,283,'Tubing on the lamp table.'],['yellow-up',829,85,'Tubing on a shelf.'],
    ['storage',934,657,'Canister on the shelf.'],['storage',888,636,'Barrel near Generators.'],['storage',976,752,'Barrel by the exit.'],
    ['apd',559,818,'Container on the cart by the box.'],['apd',450,965,'Chair near the terminal.'],['solitary',186,625,'Desk by the mannequin.'],
  ])
  const tvs=rows('code-symbol','clock-tv','Clock broadcast TV',tvRef,[
    ['beds',497,167,'Left of Pack-a-Punch by writing on the wall.'],['beds',649,151,'Corner to the right by a sofa.'],
    ['diner',219,347,'On a cardboard box opposite Soda.'],['lounge',954,273,'Face T.E.D.D. and look to his left.'],
  ])
  const frames=rows('code-symbol','frame-tv','Mark II frame TV','frames',[
    ['entrance',581,772,'By the yellow gate.'],['yellow-yard',1084,345,'On the table below the stairs.'],['diner',225,398,'On the divider by Soda.'],['apd',186,869,'Cart left of the Koshka wall.'],
  ],'conditional')
  const breakers=pack('power-switch',[
    ['diner',249,311,'UP'],['beds',620,341,'UP'],['lounge',840,218,'DOWN'],['generators',574,677,'UP'],['storage',887,695,'DOWN'],['solitary',263,688,'DOWN'],
  ].map(([r,x,y,dir])=>['switch-'+r,r,x,y,'Breaker · '+dir,'After the shutdown, set this switch '+dir.toLowerCase()+'. Leave it alone if the green light is already on.','tasks-3',{availability:'conditional',overview:false}]))
  const mannequins=rows('quest-mechanism','mannequin','Sparking mannequin','finale-1',[
    ['yellow-yard',1130,228,'Fence across from the bunker.'],['green-yard',141,95,'Right of the shelter.'],['prisoner',807,532,'By the weapon lockers.'],
    ['med-yard',93,552,'Between the box and the shelter.'],['diner',187,357,'Across from Soda.'],['lounge',881,168,'Between T.E.D.D. and the Beds door.'],
  ])
  const orb=rows('orb','orb','Elemental orb','mannequin-orb',[
    ['yellow-up',938,171,'Check the upper window.'],['green',266,242,'Check the lower windows.'],['beds',569,97,'At a barrier.'],
  ])
  const codes=rows('code-symbol','sawyer','Sawyer code','adam-codes',[
    ['interrogation',303,758,'Desk behind the TV.'],['interrogation',349,834,'Under the stairs.'],['apd-up',230,512,'Computer desk upstairs.'],
  ])
  pin('mccain','code-symbol','apd',527,852,'McCain code','Clear the paper stack from the desk.','adam-codes')
  pin('key','key','solitary',223,619,'Desk drawer key','Take it from the box on the wall.','adam-codes')
  pin('pernell','code-symbol','yellow-up',867,74,'Pernell code','Use the key from Solitary on the locked drawer.','adam-codes')
  pin('adam','npc','storage',919,738,'Sergeant A.D.A.M.','Enter the four codes in order at Rushmore before activating him.','adam-canister','conditional')
  pin('marlton','npc','diner-entry',263,138,'Marlton’s door','Bring Sergeant A.D.A.M. here and melee the closed door if needed.','adam-canister')
  pin('rack','quest-mechanism','transfusion',270,511,'115 canister rack','Take Marlton’s canister to the shelf by the exit toward Green House.','adam-canister')
  pin('barrier','quest-mechanism','transfusion',302,640,'Crawler barrier','Escort the red crawler here and let it pass through the barrier.','tasks-1')
  pin('broken','quest-mechanism','interrogation',384,763,'Broken A.D.A.M.','Install the arms and head on the seated unit, then bring back the orb.','mannequin-orb')
  pin('terminal','boss-arena','apd',399,976,'APD Control terminal','With all players ready, activate the terminal. The surface becomes inaccessible in this fight.','boss-start')
  const backups=rows('quest-mechanism','backup','Backup canister','boss-canisters',[
    ['storage',1048,643,'Check the storage room.'],['diner',110,420,'Find the Diner canister.'],['lounge',933,301,'Look in the lounge.'],['beds',541,250,'Check the sleeping quarters.'],
  ],'conditional')
  const paintings=rows('code-symbol','painting','Painting code','painting-codes',[['green-up',351,228,'Top of stairs.'],['lounge',1004,202,'Toward the exit stairs.'],['beds',551,321,'Across from Pack-a-Punch.']],'conditional')
  const v=rows('quest-item','yellow','II-V · yellow panel','mark-v-canister',[['generators',484,498,'Beds entrance.'],['generators',425,547,'Next to the console.'],['generators',699,562,'Near Tonic.']])
  const x=rows('quest-item','blue','II-X · blue cabinet','mark-x-canister',[['interrogation',247,744,'Box left of Saug.'],['prisoner',876,571,'Filing cabinet.'],['operations',926,808,'Garage filing cabinet.']])
  const y=rows('quest-item','orange','II-Y · dirt mound','mark-y-canister',[['green-yard',97,278,'By the shed.'],['street',489,524,'By a light pole.'],['yellow-yard',1065,294,'Near the back door.']])
  const z=rows('quest-item','purple','II-Z · orange mist','mark-z-canister',[['green',286,347,'Kitchen cabinet.'],['yellow',932,262,'Kitchen cabinet.'],['lounge',837,179,'Near the pool table.']])
  const poles=rows('quest-mechanism','pole','II-V · electric pole','mark-v-charge',[
    ['med-yard',152,419,'Between the two gardens.'],['street',695,474,'Above Prisoner Holding.'],['street',490,477,'Above Transfusion Facility.'],
    ['entrance',481,791,'By APD Interrogation.'],['med-yard',64,591,'Look up in the medical yard.'],
  ],'conditional')
  pin('frame','weapon-crate','operations',898,871,'Ray Gun frame cabinet','Opposite Rushmore. Submit the TV digits in the order they appeared.','frames','conditional')
  pin('locker','weapon-crate','operations',792,859,'Mark II locker','Pick up a free upgraded Mark II after completing the clock step.','extras-1','conditional')
  pin('charge-v','quest-mechanism','circle',731,354,'II-V · charging generator','Green generator beside Yellow House. Charge with Kill-a-Watt kills.','mark-v-charge','conditional')
  pin('charge-x','quest-mechanism','apd',481,829,'II-X · broken container','Deposit the canister by the wall map.','mark-x-charge','conditional')
  pin('charge-y','quest-mechanism','storage',1061,717,'II-Y · soul circle','Follow the yellow orb after pushing it through the Telepads.','mark-y-charge','conditional')
  const chimneys=rows('quest-mechanism','charge-z','II-Z · chimney','mark-z-charge',[
    ['yellow',894,221],['green',245,303],['prisoner',806,470],['transfusion',316,477],['operations',781,817],['interrogation',357,792],
  ].map(row=>[...row,'Check this house for purple smoke before using its fireplace.']))
  bind('setup-1',['power-switch','ventilation',...vents,'pap'])
  bind('setup-shield',[...shield,'green-bench','apd-bench'])
  bind('setup-2','rushmore knuckles pap')
  bind('clocks-1',['knuckles',...tvs])
  bind('clocks-2',clocks)
  bind('clocks-3',[...clocks,'rushmore'])
  bind('tasks-1','rushmore barrier')
  bind('adam-codes',[...codes,'mccain','key','pernell','rushmore'])
  bind('adam-canister','adam marlton rack rushmore','sequence')
  bind('tasks-2','server-origin pad-power pad-prison-yard server-target','sequence')
  bind('painting-codes',[...paintings,'rushmore'])
  bind('tasks-3',[...breakers,'power-switch','rushmore'])
  bind('finale-1',mannequins)
  bind('mannequin-orb',['broken',...orb])
  bind('boss-start','rushmore terminal','sequence')
  bind('boss-canisters',backups)
  bind('finale-2','terminal')
  bind('telepads-parts',[...pads,'green-bench','apd-bench'])
  bind('telepads-route',teleporters)
  bind('extras-1',[...kit,'locker','mark-ii-bench'])
  bind('frames',[...frames,'rushmore','frame'])
  bind('extras-2','mark-ii-bench')
  bind('mark-v-canister',v)
  bind('mark-v-charge',[...poles,'charge-v','mark-ii-bench','pap'])
  bind('mark-x-canister',x)
  bind('mark-x-charge','charge-x mark-ii-bench pap','sequence')
  bind('mark-y-canister',y)
  bind('mark-y-charge',[...teleporters,'charge-y','mark-ii-bench','pap'])
  bind('mark-z-canister',z)
  bind('mark-z-charge',[...chimneys,'mark-ii-bench','pap'])
  run('Power to ventilation','spawn power-switch area-green-yard area-diner area-beds ventilation','After the bunker lockdown, clear green gas at four of the six vent sites to unlock the machine.')
  run('Cross below the street','area-green-yard area-diner pap area-lounge area-yellow-yard','The painted house entrances are opposite one another. Stay in Beds to cross between them.')
  run('APD crossover','area-apd-yard area-solitary apd-bench area-storage-exit area-storage ventilation','Use the short connection from APD Control to the Storage exit.')
  run('Marlton’s canister','adam marlton rack rushmore','Escort the robot to the door in the Diner stairs, then bring the canister back to the rack.')
  run('Carry the server core','server-origin pad-power pad-prison-yard server-target','First place this pair of Telepads. Use the shortcut the instant you pick up the core.',{fast:true})
  run('Reset the six breakers','switch-diner switch-beds switch-lounge switch-generators switch-solitary switch-storage power-switch rushmore','Diner, Beds and Generators up. The other three down. Check the green lights before going back to power.')
  run('Avogadro · backup canisters',['terminal',...backups,'terminal'],'Stay in the bunker. Charge one canister at a time, then push the Avogadro back into the chamber.')
  a.reverseNotes({
    'checkpoint-entrance':'Follow the road back to the checkpoint barriers.',
    'entrance-street':'Leave the Brew side of the street toward the entrance.',
    'street-circle':'Leave the moving truck along the main street.',
    'circle-truck':'Leave through the open rear of the moving truck.',
    'circle-power':'Exit the garage and head past the moving truck.',
    'prison-yard-yellow-yard':'Use the powered gate by MX9 to reach the prison yard.',
    'prisoner-operations':'Go through the doorway back to the cells.',
    'diner-entry-diner':'Leave the tiled diner through the shelter door.',
    'beds-lounge':'Follow the Beds sign back through the bunker.',
    'beds-generators':'Pass the overhead pipes and enter the passage toward Beds.',
    'generators-storage':'Follow the cables toward the generator room.',
    'storage-storage-exit':'From the junction take the passage back to Storage.',
    'solitary-apd':'Descend the steps from APD Control to the M1927 wall.',
    'apd-storage-exit':'Go through the crossover at the junction toward APD Control.',
    'green-yard-diner-entry yellow-yard-lounge-entry apd-yard-solitary ops-yard-storage-exit':'Use the concrete stairs to reach the back yard on the surface.',
  })
  a.set('Riot Shield','shield-* green-bench apd-bench')
  a.set('Ventilation','ventilation vent-*')
  a.set('Telepad parts & sites','telepart-* pad-*')
  a.set('Rushmore clocks & TVs','clock-* rushmore')
  a.set('Breaker switches','switch-*')
  a.set('Sparking mannequins','mannequin-*')
  a.set('A.D.A.M. codes','sawyer-* mccain key pernell adam')
  a.set('Mark II frames & kit','frame-tv-* frame kit-* mark-ii-bench locker')
  a.set('Mark II canisters','yellow-* blue-* orange-* purple-* charge-* pole-*')
  a.set('APD backup canisters','backup-* terminal')
  const song=a.cite('COD Zombies Guides · I Am the Well','https://www.codzombiesguides.com/side-quests/black-ops-4/alpha-omega/i-am-the-well/')
  for(const [r,x,y,hint] of [
    ['green-up',187,123,'Look beneath the bed upstairs in Green House.'],
    ['lounge',864,235,'Check the edge of the pool table.'],
    ['solitary',232,671,'Check the floor below the wall writing about light.'],
  ]) pin('song-'+r,'music-item',r,x,y,'I Am the Well · mannequin head',hint+' Interact with all three heads for the song. After Pack-a-Punch, 7664 at Rushmore also works.',song,{activityIds:['side-quests']})
  a.set('I Am the Well','song-*')
  return a.finish()
}
