import { dormantHands } from '../../../app/utils/chaosTools.mjs'
import { atlas } from './atlas.mjs'
import { block, disc, ellipse, group, path, posts, rect, repeat, steps, tree, wall } from './draw.mjs'

export default function ancient(guide) {
  const a=atlas(guide,{
    start:'apollo',width:1250,height:960,theme:'stone',
    orientation:'Amphitheater west  ·  Spartan Monument east',
    note:'Start in Delphi. Ride Pegasus for the first crossing. The red portals cost 500 each and have different outbound and return locations. The Olympus inset shows the island order for the boss fight.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  const ref=a.cite('PvtLoganator · Delphi layout','https://www.reddit.com/r/CODZombies/comments/b8vtvk/finally_got_to_play_ancient_evil_yesterday_so_ive/')
  a.cite('RayPoopertonIII · Ancient Evil reference','https://www.reddit.com/r/CODZombies/comments/cry59h/ancient_evil_detailed_map_fanart_feedback_welcome/')
  a.cite('MMMrKennedy · Oracle clues and islands','https://mmmrkennedy.com/games/BO4/ancient_evil/ancient_evil_guide')
  a.cite('Community weapon table','https://www.reddit.com/r/CODZombies/comments/cwzuuk/weapon_locations_table/')
  const mosaic=(x,y,r)=>disc(x,y,r,'#77502f')+disc(x,y,r*.52,'#6f8588')+group(x,y,0,repeat(12,i=>group(0,0,30*i,path('M0 0L-4 -'+r*.62+'L0 -'+r*.91+'L4 -'+r*.62+'Z','#cead69','none'))))
  const crystal=(x,y,angle=0)=>group(x,y,angle,path('M-14 9L-13 -13L-6 -1L0 -22L6 -2L18 -10L11 10L-4 16Z','#a34537','#e47951',2)+path('M0 -18L-2 5L10 9M-2 5L-13 -9','none','#ffc898',1))
  level('delphi','Delphi','From Apollo, take Marketplace or Temple Terrace to reach the theater. Cross either section of the Treasuries to find Pegasus in the east.')
  room('apollo','Temple of Apollo',544,535,'M389 361H683V445H649V580H711V707H376V586H433V452H389Z','The Oracle and tribute bowls are inside. Take the single stairs to Marketplace or the opposite doors to Temple Terrace.',14,{tone:'marble',aliases:'spawn apollo temple oracle'})
  room('market','Marketplace',539,841,'M379 783H450L480 754H599L629 783H712V922H426V887H379Z','Find the shield bench under the awning by Saug. The trap leads into the baths on the right.',42,{tone:'sand'})
  room('craterus','Monument of Craterus',263,788,'M85 727H221L255 695H339V885H116Z','Climb the steps from Marketplace to the GKS outline and the yellow shrine.',54,{short:'Craterus',tone:'lawn'})
  room('spring','Castalian Spring',290,580,'M219 499H358V649H313V669H225Z','The entrance court links the theater to the upper bridge and Craterus.',63,{tone:'water'})
  room('amphitheater','Amphitheater',106,585,'M183 462V690H127A114 114 0 1 1 127 462Z','Fight the lockdown around the artifact. Return with Redeemed hands for the colored trial.',68,{tone:'gold',aliases:'amphitheatre theater sentinel'})
  room('upper','Upper Road',284,259,'M199 146H386V281H337V455H199Z','Cross the bridge above the stream, or go under its arch to check the rocks for a handle.',83,{tone:'lawn'})
  room('riverpass','Upper Road · river pass',117,357,'M67 214H167V428H80L40 404V279Z','At water level, go under the stone bridge by Swordfish. This path returns to Upper Road.',88,{short:'River pass',tone:'water',aliases:'river pass under bridge'})
  room('terrace','Temple Terrace',542,252,'M419 181H543V154H632V193H693V322H412Z','The MOG faces the road. The route past the circular pedestal leads to Danu.',96,{tone:'marble'})
  room('offering','Offering of the Attalids',661,80,'M536 21H759V63H805V144H675L644 119H540Z','The sundial and the root targets surround Danu and a possible box site.',113,{short:'Offering',tone:'gold'})
  room('sacred','Sacred Way',858,166,'M836 78H938V231H828V176H804V159H836Z','This slope descends past the Maddox toward the ruined column at Stoa.',121,{tone:'lawn'})
  room('stoa','Stoa of the Athenians',843,328,'M775 267H951V444H797L759 395Z','The ruined façade splits the route. Cut toward the Treasuries, or take the outer stairs to Spartan Monument.',128,{tone:'sand',short:'Stoa',aliases:'stoa of athenians serpent pass'})
  room('spartan-stairs','Spartan Monument · stairs',1021,327,rect(981,241,83,170,7),'The box platform and two flights of steps lead around the monument.',140,{short:'Stairs'})
  room('spartan','Spartan Monument',1152,328,'M1101 193H1217V481H1100V442H1085V379H1101Z','Zeus and the blue Pegasus circle are at the far end of Delphi. Go down to the Gaia shrine and the portal.',150,{tone:'gold',short:'Spartan',aliases:'pegasus zeus'})
  room('gaia','Spartan Monument · lower',1105,563,'M1034 512H1151V496H1224V638H1127V649H1034Z','Look for the green shrine just beyond ICR-7. The inner steps bring you back to the box platform.',160,{tone:'lawn',short:'Gaia landing'})
  room('treasuries','Intersection of Treasuries',926,621,'M841 480H921L993 544V718H860L820 654Z','Mozu and Auger stand on different sides of the divided road. Check both levels for spear shafts and cogs.',187,{tone:'rust',short:'Treasuries',aliases:'intersection of treasuries'})
  room('crystal','Treasuries · crystal',779,605,'M688 489H806V549H784V687H812V745H742L722 683V561H688Z','Take the side path past the chaos crystal toward the bathhouse.',212,{tone:'clay',short:'Crystal path',aliases:'intersection of treasuries'})
  room('bath','Gymnasium Bathhouse',899,849,'M766 775H1002L1032 813V906L985 935H748V822Z','Ra looks across the pool. Take either entry from the divided road or go through the trap to Marketplace.',222,{tone:'water',short:'Bathhouse',aliases:'gymnasium baths'})
  way('apollo','market',[534,668,534,761],'Use the stairs past Strife.',{source:34,width:60,kind:'stairs'})
  for(const [i,x] of [459,634].entries()) way('apollo','terrace',[x,431,x,265],'Cross the columned front and exit toward MOG 12.',{id:'temple-exit-'+i,source:99})
  way('market','craterus',[368,837,276,837],'Go up the steps by GKS.',{kind:'stairs',source:51})
  way('craterus','spring',[301,692])
  for(const [i,y] of [540,623].entries()) way('spring','amphitheater',[283,y,151,y],'Pass the two wall weapons into the arena.',{id:'theater-'+i,source:64})
  way('spring','upper',[279,458,279,328])
  way('upper','riverpass',[244,220,121,253],'Follow the stream under the arch.',{source:85})
  way('riverpass','upper',[106,414,242,418,282,374],'The other bank connects beside the bridge.',{id:'riverbank',source:90})
  way('upper','terrace',[302,214,419,214])
  way('terrace','offering',[587,170,587,92])
  way('offering','sacred',[779,104,865,104])
  way('sacred','stoa',[861,243])
  way('stoa','spartan-stairs',[957,329],'Take the outer staircase.',{kind:'stairs',source:137})
  way('spartan-stairs','spartan',[1018,265,1144,258],'Pass the box toward Zeus.',{source:144})
  way('spartan-stairs','gaia',[1023,451,1103,509],'The short steps below the box cut straight across to the shrine.',{source:169,kind:'stairs'})
  way('spartan','gaia',[1171,457,1171,563])
  way('gaia','treasuries',[1021,579,928,586])
  way('stoa','treasuries',[873,447,887,537],'Follow the inside curve toward Mozu.',{source:202})
  way('treasuries','crystal',[903,535,800,522,756,542],'Take the steps to the red crystal.',{source:208,kind:'stairs'})
  way('crystal','bath',[753,659,786,795,807,845])
  way('treasuries','bath',[909,730,909,807],'The lower steps pass the arrow toward Ra.',{source:217,kind:'stairs'})
  way('bath','market',[789,867,716,867],'Pass the trap between the pools and market stalls.',{source:229})
  detail(posts([419,489,568,649],[386,423],8)+posts([406,679],[606,657],10)+mosaic(538,468,38)+block(454,594,172,75)+disc(540,576,18)+steps(535,729,60,63))
  detail(block(453,884,174,23)+block(406,800,37,62)+tree(573,801,32)+steps(367,837,31,63,90)+block(164,755,60,45)+disc(286,765,22)+tree(152,830,23)+steps(300,682,30,39))
  detail(repeat(4,i=>path('M139 '+(475+i*13)+'a'+(101-i*13)+' '+(101-i*13)+' 0 0 0 0 '+(202-i*26),'none','#dfb977',5))+mosaic(128,579,43)+posts([263,313],[560,610],7))
  detail(steps(275,342,79,44)+tree(235,204,24)+tree(347,187,19)+disc(495,265,31)+block(581,52,70,29,-13)+mosaic(710,90,27))
  detail(steps(966,329,30,61,90)+steps(1082,262,32,55,90)+steps(1062,478,33,67,-53)+mosaic(854,328,47)+disc(1018,370,21)+posts([1122,1192],[217,342],9)+disc(1155,283,26,'#246480'))
  detail(block(1073,595,75,27)+steps(810,525,32,40,90)+steps(909,749,31,46)+tree(926,668,22)+crystal(730,629)+disc(885,573,19)+wall('M908 498L949 554')+mosaic(766,867,22)+path(rect(836,792,106,112,20),'#22525c','#e2c285',3)+posts([814,965],[817,889],7))
  level('dark','Dark Side','From Odin, take the left path to Cliff Ruins or the right path through the serpent. Both join at Pack-a-Punch. The two marked exits lead to different parts of Delphi.')
  room('sorrow','River of Sorrow',606,829,'M360 765H782L833 797V918H470V881H373Z','From the upper stairs, take either path around the river to Odin. The return portal points to Marketplace.',260,{tone:'water',aliases:'river of sorrows portal landing'})
  room('sorrow-west','River of Sorrow · west',362,683,'M285 741V653L359 558H446V655L389 746Z','Climb past VAPR to the Odin junction at the foot of Cliff Ruins.',275,{tone:'steel',short:'West river'})
  room('sorrow-east','River of Sorrow · east',866,676,'M800 602H905L957 673V742L866 800L811 757Z','Pass Spitfire and the symbol door on this side of the river.',268,{tone:'steel',short:'East river'})
  room('odin','River of Sorrow · Odin',616,582,'M485 533H727L763 611H466Z','The red river for Charon runs beside Odin. The two paths meet here under the cliffs.',280,{tone:'water',short:'Odin junction'})
  room('cliffs','Cliff Ruins',257,380,'M124 290H335V437L282 466H179L127 423Z','Check the ground cage by Koshka. Cross the broken bridge toward Pack-a-Punch.',339,{tone:'ash',aliases:'cliff ruins eagle'})
  room('forge','Cliff Ruins · forge',148,584,'M39 509H243V691H95L39 650Z','The forge, second tribute bowl and a possible anvil spawn are along the outer edge.',347,{tone:'wood',short:'Forge'})
  room('cliffs-box','Cliff Ruins · box',359,494,'M319 471H349V394H431V525H317Z','Pass the ruined column and the Mystery Box platform above the forge.',355,{tone:'ash',short:'Cliff box'})
  room('bridge','Cliff Ruins · broken bridge',369,249,'M251 260L317 160H389L433 207L375 298H318Z','Look right on the broken bridge when heading to Center of the World.',335,{tone:'steel',short:'Broken bridge'})
  room('python','Python Pass',867,504,'M774 436H926V536H886L866 581H771Z','The red shrine and box are together. The path forks around the hanging cage.',287,{tone:'rust',aliases:'serpent pass charon'})
  room('cage','Python Pass · high path',1081,399,'M966 261H1152L1210 329L1104 498H970Z','Shoot down the eagle cage and use a Specialist. The Titan is on the far wall.',304,{tone:'slate',short:'Cage ridge',aliases:'serpent pass titan'})
  room('mouth','Python Pass · throat',889,238,'M791 125H915L993 192L917 333H836L789 271Z','Enter the serpent through the rocks by the venom trap. The other end comes out beside the blue shrine.',313,{tone:'moss',short:'Venom trap',aliases:'serpent pass'})
  room('center','Center of the World',603,226,'M454 157H744V250L695 293H661V330H557V297H488L454 256Z','Survive the eagle defense for Pack-a-Punch. Ouranos faces the machine across the open court.',323,{tone:'marble',short:'World Center',aliases:'center of the world dark side pack-a-punch'})
  room('crest','Center of the World · ramp',607,69,'M398 143L468 33H758L799 118H710L668 103H521L475 128Z','The curving ramps behind the machine run up to the separate return portal to Temple Terrace.',328,{tone:'gold',short:'Upper ramp'})
  way('sorrow','sorrow-west',[418,820,325,724])
  way('sorrow','sorrow-east',[754,834,875,747])
  way('sorrow-east','odin',[827,609,710,576])
  way('sorrow-west','odin',[401,608,483,569])
  way('odin','cliffs-box',[470,562,389,512])
  way('cliffs-box','forge',[318,536,226,614])
  way('cliffs-box','cliffs',[366,438,290,401])
  way('cliffs','forge',[171,405,171,527])
  way('cliffs','bridge',[280,313,314,249])
  way('bridge','center',[397,186,490,211])
  way('odin','python',[750,572,821,496])
  way('python','cage',[940,494,1050,450],'Walk around the outer ledge to Titan.',{source:297})
  way('python','mouth',[837,455,873,367],'Take the inside path beside Charon.',{source:290})
  way('cage','mouth',[1067,328,938,219])
  link('cage','python','drop',[983,379],[898,463],'Drop from the upper ledge onto the inside path. Use the long way to climb back.',299,{oneWay:true,title:'Ledge drop'})
  way('mouth','center',[809,232,740,218])
  for(const [i,x] of [431,769].entries()) way('center','crest',[i?681:500,222,x,157,i?734:488,76],'Use the sloping path behind Pack-a-Punch.',{id:'pap-ramp-'+i,source:327})
  detail(mosaic(607,224,53)+posts([494,709],[181,248],10)+block(574,166,66,23)+disc(604,67,23,'#934533')+crystal(513,75,30)+crystal(639,275))
  detail(steps(316,267,56,63,27)+block(212,346,50,34,23)+posts([143,202],[540,629],9)+disc(86,600,25,'#893732')+crystal(388,479)+crystal(379,650))
  detail(disc(624,574,22,'#26586c')+steps(395,762,33,40,-36)+steps(883,762,32,62,35)+steps(603,850,79,47)+block(740,871,63,23)+crystal(761,802)+crystal(924,685)+posts([455,717],[786,856],8))
  detail(disc(844,480,21,'#872529')+block(897,464,17,44)+crystal(1037,384,-7)+crystal(1117,314,18)+path(ellipse(885,229,42,62),'#315433','#73945a',3)+repeat(3,i=>path('M810 '+(199+i*19)+'Q837 '+(192+i*20)+' 852 '+(210+i*19),'none','#e1d3ae',7)))
  link('spartan','sorrow','ride',[1155,281],[583,800],'With the Golden Bridle, gather at the blue circle and ride to the river. This is the first crossing.','setup-2',{oneWay:true,title:'Pegasus',requires:'Golden Bridle',essential:true})
  for(const [r,to,p,q,t,essential] of [
    ['amphitheater','cliffs',[45,576],[245,342],72],['stoa','python',[789,372],[819,501],129],['gaia','sorrow',[1119,528],[555,790],252],
    ['crest','terrace',[608,69],[525,223],328,true],['sorrow','market',[578,891],[524,795],366,true],
  ]) link(r,to,'portal',p,q,'Spend 500 points at the red portal after opening Pack-a-Punch. The reverse trip uses a different portal.',t,{oneWay:true,title:'Red portal',requires:'Pack-a-Punch unlocked',cost:500,essential})
  const olympus=a.cite('FCPSITSGEP · Olympus arrival and all three island pairs','https://www.youtube.com/watch?v=xRtnUNqiiGY')
  level('olympus','Olympus','Arrive on Columns. The blue pads work while both islands remain. Forest falls first and Fountain falls second. Stay on Columns for Perseus.',
    {width:1000,height:770,encounter:true,orientation:'Columns at lower left · face the red pillar from the portal'})
  const islands=[
    ['forest','Forest',500,143,'Leave by a blue pad before Pegasus destroys this island first. Look for grass, white flowers and trees.',307,'lawn'],
    ['fountain','Fountain',778,551,'The statue and shallow water mark the second island to fall. Jump to Columns before the collapse.',280,'water'],
    ['olympus','Columns',222,551,'The portal brings you here. Return for the final phase. Perseus moves between the central pillar and this island.',215,'slate'],
  ]
  for(const [i,[key,name,x,y,h,time,tone]] of islands.entries()) {
    room(key,'Mount Olympus · '+name,x,y,ellipse(x,y,190,132),h,olympus+'&t='+time+'s',{short:name,tone,aliases:'boss arena pegasus perseus '+(key==='fountain'?'fountains':'')})
    pin('island-'+i,'reference-landmark',key,x,y+(i?-53:48),['First collapse · Forest','Second collapse · Fountain','Arrival & last stand · Columns'][i],h,olympus+'&t='+time+'s',
      {overview:true,availability:'conditional'})
  }
  // The inaccessible central pillar is only a direction landmark. A route
  // must use the two pads on each island and may never walk across this gap.
  detail(repeat(5,i=>tree(390+i*54,88+(i%2)*48,20+i*3))+
    path('M620 529H760V463H798V529H928V577H798V635H760V577H620Z','#2e6270','#9cbac4',3)+disc(778,551,54,'#346277')+disc(778,551,25,'#998455')+
    disc(222,551,59,'#50496d')+disc(222,551,36,'#665d87')+posts([130,314],[475,625],14)+disc(125,552,18)+disc(317,552,18))
  detail(path('M451 357L480 326L487 292L525 315L550 350L536 393L476 400Z','#532a30','#bb7562',3)+disc(501,350,21,'#c34c39'),true)
  link('center','olympus','portal',[628,204],[192,616],'After the ballista fires, interact together behind Pack-a-Punch. The gold portal leads to Columns.',olympus+'&t=158s',
    {oneWay:true,noPin:true,requires:'Ballista fired',essential:true,title:'Boss portal'})
  for(const [from,to,start,end,t] of [
    ['olympus','fountain',[384,546],[616,546],272],
    ['fountain','forest',[687,466],[593,224],295],
    ['olympus','forest',[313,466],[407,224],337],
  ]) {
    const [x,y]=start,[u,v]=end
    detail(path('M'+x+' '+y+'L'+u+' '+v,'none','#81bacc',4,'stroke-dasharray="7 10"'),true)
    detail(disc(x,y,21,'#1b81ad')+disc(u,v,21,'#1b81ad'))
    link(from,to,'launch',start,end,'Use the blue pad facing the destination. If it turns red, wait for it to recharge. Leave before the island falls.',olympus+'&t='+t+'s',
      {title:'Jump pad',essential:true,requires:'Both islands intact and pad active'})
  }
  pin('spawn','spawn-area','apollo',542,551,'Temple spawn','Face the tribute bowls. Find the stairs to Marketplace behind you.',13)
  pin('artifact','power-switch','amphitheater',136,577,'Sentinel Artifact','Start the lockdown in the arena. Aim for the skeletons’ heads.',69)
  pin('shield','workbench','market',614,890,'Apollo’s Will bench','Beside Saug. Collect the spear, handle and a shield body from a Gegenees.',44)
  pin('pegasus','quest-mechanism','spartan',1139,262,'Pegasus summon circle','Stand here with the Golden Bridle to enter the Dark Side.','setup-2')
  pin('pap','pack-a-punch','center',602,178,'Pack-a-Punch','Free both eagles, then defend the court to reveal the machine.',324,'conditional')
  pin('flame','ritual-site','apollo',660,670,'Eternal Flame','Earn nine tribute points per player and ignite the shield spear at the blue flame.','flame-1')
  pin('forge','workbench','forge',96,593,'Pegasus Strike forge','Combine the hammer, anvil and tongs by the forge fire.',346)
  pin('ballista','quest-mechanism','sorrow',613,863,'Ballista','Place Pegasus Strike on the blue mark above the stairs. Use charged Ouranos shots to rotate the launcher.','boss-1','conditional')
  pin('boss-portal','boss-arena','center',628,204,'Olympus portal','Behind the machine. Take the team through after firing the ballista.','ballista-ready','conditional')
  pin('bowl','challenge-starter','apollo',613,499,'Tribute bowl · temple','Accept challenges and collect your rewards at the pillars.',13)
  pin('bowl-dark','challenge-starter','forge',204,645,'Tribute bowl · Cliff Ruins','Take another tribute on the forge side of the path.',349)
  pin('door','code-symbol','sorrow-east',894,725,'Symbol door','Beside Spitfire. Use the six shots pictured in the guide.','ballista-door')
  a.perks([['Danu','offering',574,62,114],['Ra','bath',997,842,220],['Zeus','spartan',1173,225,145],['Odin','odin',616,562,279]])
  a.boxes([['spring',331,614,60],['offering',772,106,116],['spartan-stairs',1018,326,142],['bath',797,907,223],['python',799,462,286],['cliffs-box',386,443,354]])
  a.wall([
    ['Essex Model 07','apollo',451,499,17],['Strife','apollo',666,685,30],['Saug 9mm','market',534,899,46],['GKS','craterus',316,843,53],
    ['Bowie Knife','amphitheater',159,515,63],['KN-57','amphitheater',152,647,66],['Swordfish','upper',306,395,82],
    ['MOG 12','terrace',458,238,96],['MX9','offering',678,113,111],['Maddox RFB','sacred',908,174,121,'At the turn from Sacred Way toward Stoa.'],
    ['ICR-7','spartan',1195,412,154],['Auger DMR','treasuries',970,672,186],['Mozu','treasuries',862,511,194],
    ['M1897 Trebuchet','bath',776,891,226],['Spitfire','sorrow-east',871,766,268],['VAPR-XKG','sorrow-west',325,692,275],
    ['Titan','cage',1129,393,305],['Koshka','cliffs',206,325,341],
  ])
  const rows=(type,key,title,source,items,availability='conditional')=>pack(type,items.map(([r,x,y,h],i)=>[key+'-'+(i+1),r,x,y,title+' · '+(i+1),h,source,availability]))
  const bridle=rows('quest-item','bridle','Golden Bridle','setup-1',[['treasuries',855,681,'Pedestal between the red crystal and cart.'],['stoa',919,365,'Pedestal beside the descending stairs.']],'candidate')
  a.group('bridle','Golden Bridle',bridle,'candidates')
  const shield=[
    ...rows('buildable-part','handle','Apollo’s Will · handle','setup-2',[['riverpass',133,382,'Near the bridge support.'],['upper',229,316,'Rock on the upper path.'],['riverpass',85,323,'Rock in the stream beneath the bridge.']],'candidate'),
    ...rows('buildable-part','spear','Apollo’s Will · spear','setup-2',[['stoa',818,416,'Behind the Mozu wall.'],['treasuries',910,509,'Opposite Mozu.'],['treasuries',876,634,'At the statue across from Auger.']],'candidate'),
  ]
  pin('eagle-python','quest-mechanism','cage',1027,402,'Hanging eagle cage','Shoot down the cage by Titan before you break it with your Specialist.','setup-2')
  pin('eagle-cliff','quest-mechanism','cliffs',254,395,'Ground eagle cage','Break this cage beside Koshka with your Specialist.','setup-2')
  a.group('eagles','Two eagle cages','eagle-python eagle-cliff')
  const shrines=pack('ritual-site',[
    ['hemera','craterus',139,792,'Hemera','Yellow shrine at the monument. For Exalted, use an Electric Catalyst.'],
    ['gaia','gaia',1173,573,'Gaia','Green shrine on the lower level. For Exalted, use a Fire Catalyst.'],
    ['charon','python',820,523,'Charon','Red shrine near the box. For Exalted, use a Poison Catalyst.'],
    ['ouranos','center',600,293,'Ouranos','Blue shrine across from the machine. For Exalted, use a Water Catalyst.'],
  ].map(([id,r,x,y,title,h])=>[id,r,x,y,'Hand of '+title,h,'hands-'+id,{overview:true}]))
  const handSpots=[
    ['crystal',736,625],['treasuries',967,624],['stoa',799,393],['stoa',868,294],['spartan-stairs',1007,284],
    ['spartan',1129,229],['spartan',1196,264],['gaia',1166,605],['treasuries',861,583],['sorrow',532,809],
    ['odin',574,560],['forge',74,559],['forge',107,620],['cliffs',211,401],['bridge',376,218],
    ['center',639,290],['crest',547,79],['mouth',838,243],['cage',1115,368],['python',856,511],
  ]
  const hands=pack('clue',dormantHands.map(({clue,location},i)=>['hand-'+(i+1),...handSpots[i],'Dormant hand · '+clue,location,'setup-3','candidate']))
  const oils=rows('quest-mechanism','oil','Oil patch','flame-oil',[['upper',230,242,'Rock above the stream.'],['treasuries',888,505,'Top of the stairs left of Mozu.'],['spartan-stairs',1024,378,'Landing below the stairs from Stoa.']])
  const cogs=rows('quest-mechanism','cog','Cog pair','flame-gears',[['treasuries',970,696,'Left of Auger.'],['treasuries',847,536,'By Mozu.'],['spartan-stairs',1027,408,'Below the steps.']])
  pin('lock','quest-mechanism','stoa',865,343,'Statue mechanism','Spear the final cog when all three statues face the white crystal.','flame-gears','conditional')
  pin('pool','ritual-site','spartan',1165,248,'Charon eye puzzle','Stand in a charged pool in front of Zeus to find the lit eyes.','flame-2','conditional')
  pin('roots','quest-mechanism','offering',608,49,'Gaia roots','Start left of Danu. Shoot each group at once, working toward the box.','roots-gaia','conditional')
  pin('sundial','quest-mechanism','offering',713,85,'Sundial','Install the golden pole. Kill an Electric Catalyst here before aligning each dial.','theater-1')
  pin('ankh','quest-item','crystal',750,673,'Ankh crystal','Line up a Gegenees shield blast to break the crystal.','roots-ankh','conditional')
  pin('scepter','quest-item','bath',815,804,'Ra’s scepter','Defend the beam. Grab the scepter from the chamber across the water.','flame-3','conditional')
  pin('stage','ritual-site','amphitheater',157,606,'Hand trial circles','Start at the home circle for the hand you carry.','theater-2','conditional')
  pin('gas','quest-mechanism','terrace',654,306,'Gas pillar','From the temple, throw the ignited spear just above the hissing pillar.','exalted-fire','conditional')
  pin('venom','trap','mouth',826,203,'Venom Trap','Run the burning spear through the active trap until the flame turns green.','boss-1')
  pin('bath-trap','trap','bath',769,864,'Bath trap','At the steps between the marketplace stalls and the pool.',230)
  const parts=[
    ...rows('buildable-part','anvil','Pegasus Strike · anvil','pegasus-parts',[['cliffs',200,357,'In front of Koshka.'],['cliffs-box',397,496,'By the broken pillar.'],['forge',222,586,'On the descent from the box.']],'candidate'),
    ...rows('buildable-part','hammer','Pegasus Strike · hammer','pegasus-parts',[['python',902,486,'Below a torch toward the cage.'],['cage',1046,440,'Beside the Titan cage.'],['python',815,439,'Near the box site.']],'candidate'),
    ...rows('buildable-part','tongs','Pegasus Strike · tongs','pegasus-parts',[['sorrow',505,887,'Left of the portal.'],['odin',646,561,'In the fire near Odin.'],['sorrow-east',902,681,'By the window on the portal stairs.']],'candidate'),
  ]
  const obols=rows('quest-item','obol','Charon Obol','hands-charon',[
    ['sorrow',537,848,'Check the portal stairs.'],['sorrow',676,886,'On the upper landing.'],['odin',706,575,'Behind Odin on the way to Python.'],
    ['python',872,453,'By the box windows.'],['cage',1003,420,'Check by the spear.'],['mouth',812,258,'Near the trap.'],
    ['center',556,276,'Near Ouranos.'],['center',480,239,'Across from the broken bridge.'],['cliffs',165,354,'Near Koshka.'],
    ['cliffs',289,410,'Path from cage to box.'],['forge',79,635,'In the forge fire.'],['cliffs-box',411,460,'Near the box.'],
  ],'candidate')
  const plants=rows('quest-item','plant','Gaia plant','hands-gaia',[['terrace',478,199,'Right of the MOG.'],['stoa',883,425,'Behind the Mozu wall.'],['treasuries',944,665,'Left of Auger.']])
  const mirrors=rows('quest-mechanism','mirror','Hemera mirror','hands-hemera',[['bath',795,806,'The bathhouse mirror. Rotate it, then shoot the light toward the bowl.'],['upper',220,385,'The mirror by the stream.'],['terrace',666,263,'The mirror on the temple approach.']])
  const arrows=rows('quest-mechanism','arrow','Ouranos feather','hands-ouranos',[['center',514,189,'Left of Pack-a-Punch.'],['python',786,492,'Next to Charon.'],['cliffs-box',367,415,'To the left of the box site.']])
  const coins=rows('music-item','coin','Stormbound coin','ancient-coins',[['market',655,909,'Window left of the bench.'],['spartan',1114,357,'On the bloody handrail.'],['odin',595,597,'At the base of the statue.'],['forge',126,644,'Under the table by the forge.']])
  bind('setup-1',['artifact',...bridle])
  bind('setup-2',[...shield,'shield','pegasus','eagle-python','eagle-cliff','pap'])
  bind('setup-3',[...hands,...shrines])
  bind('flame-1','bowl bowl-dark flame')
  bind('flame-oil',['flame',...oils])
  bind('flame-2','pool perk-zeus')
  bind('flame-gears',[...cogs,'lock'])
  bind('roots-gaia','roots')
  bind('roots-ankh','ankh sundial','sequence')
  bind('flame-3','perk-ra scepter')
  bind('theater-1','sundial')
  bind('theater-2','stage')
  bind('ballista-door','door')
  bind('boss-1','ballista flame venom')
  bind('ballista-ready','boss-portal')
  bind('boss-2','island-0 island-1 island-2','sequence')
  bind('boss-perseus','island-2')
  bind('hands-charon',['charon','perk-odin',...obols])
  bind('hands-gaia',['gaia',...plants])
  bind('hands-hemera',['hemera',...mirrors])
  bind('hands-ouranos',['ouranos',...arrows])
  bind('pegasus-parts',[...parts,'forge'])
  bind('exalted-fire',['flame','gas',...shrines,'pap'])
  bind('exalted-trials','pap')
  bind('ancient-coins',coins)
  run('Temple to the artifact','spawn shield area-craterus artifact','Locate the workbench, continue up the stairs and start the theater lockdown.')
  run('Bridle and first crossing','artifact bridle-1 bridle-2 pegasus area-sorrow','Check the two possible pedestals. Bring the bridle to the blue circle.')
  run('Both eagles to Pack-a-Punch','area-sorrow eagle-python eagle-cliff pap','Shoot down the hanging cage. Use a Specialist on each cage and defend the center last.')
  run('Pegasus Strike sweep','area-sorrow area-python area-cliffs forge','Look for the tongs at the river, hammer by the serpent and anvil at the cliffs. Each has three possible sites.')
  run('Ignite the three patches',['flame',...oils],'Light the tip of the shield spear in the temple and melee the three oil patches.')
  run('Fire the ballista','flame venom ballista','Once the portals open, use the Stoa portal to take the burning spear to the Venom Trap. Return to the launcher with a green flame.',{fast:true})
  a.reverseNotes({
    'temple-exit-0 temple-exit-1':'Pass under the columns toward the spawn chamber.',
    'market-craterus':'Use the steps down from GKS to the market.',
    'theater-0 theater-1':'Leave the arena between the two wall weapons.',
    'spartan-stairs-spartan':'Walk past Zeus toward the stairs near the box.',
    'spartan-stairs-gaia':'Go from the shrine to the short flight below the box.',
    'stoa-treasuries':'Follow the inner curve back from the Mozu wall.',
    'treasuries-crystal':'Return up the path from the red crystal.',
    'treasuries-bath':'Go up the lower steps past the arrow on the wall.',
    'python-cage':'Leave the Titan wall along the outer ledge.',
  })
  a.set('Apollo’s Will','handle-* spear-* shield')
  a.set('Pegasus & cages','bridle-* pegasus eagle-* pap')
  a.set('Dormant hands','hand-*')
  a.set('Hand shrines','hemera ouranos charon gaia')
  a.set('Pegasus Strike','anvil-* hammer-* tongs-* forge')
  a.set('Charon obols','obol-* charon')
  a.set('Gaia plants','plant-* gaia')
  a.set('Hemera mirrors','mirror-* hemera')
  a.set('Ouranos feathers','arrow-* ouranos')
  a.set('Stormbound coins','coin-*')
  a.set('Olympus islands','boss-portal island-*')
  return a.finish()
}
