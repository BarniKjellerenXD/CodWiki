import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, tree, wall } from './draw.mjs'

export default function blood(guide) {
  const a=atlas(guide,{
    start:'spawn',width:1060,height:730,theme:'ash',
    orientation:'West Grounds → prison → waterfront',
    note:'Separate plans enlarge the western buildings, the cell tiers and the waterfront. Use the labeled crossings between them. The compact passages and item locations are approximate.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  const ref=a.cite('PvtLoganator · Blood of the Dead layout','https://www.reddit.com/r/CODZombies/comments/ae5hjm/as_requested_here_is_the_map_layout_for_blood_of/')
  a.cite('COD Zombies Blog · Prison and docks diagrams','https://codzombified.blogspot.com/2019/03/blood-of-dead-map-layout-call-of-duty.html')
  a.cite('TrueAchievements · Blood of the Dead','https://www.trueachievements.com/game/Call-of-Duty-Black-Ops-4/walkthrough/12')
  a.cite('Community weapon table','https://www.reddit.com/r/CODZombies/comments/cwzuuk/weapon_locations_table/')
  const fight=a.cite('tatum · Lab, Dark Mechanism and Richtofen’s return','https://www.youtube.com/watch?v=mq_qIVd9bGA')
  const cellRow=(x,y,n,angle=0)=>group(x,y,angle,repeat(n,i=>grate(i*27,0,25,23)))
  level('west','West Grounds','Go up from the lab. Circle through New Industries and the tunnel for power, then cross the Catwalk.')
  room('spawn','Richtofen’s Laboratory',121,609,rect(42,535,167,148,14),'Start beside the cryopods. Take the weapon stairs up to Model Industries.',14,{tone:'steel',short:'Richtofen’s Lab',aliases:'spawn lab richtofen richtofen’s laboratory'})
  room('final-landing','Laboratory · final landing',105,385,rect(36,321,139,128,9),
    'The stairs beside the cryopods open after the final orb. Gather at the illuminated floor lights by the shutter. The encounter starts when the team interacts.',fight+'&t=141s',
    {tone:'rust',short:'Final landing',aliases:'boss entrance lit circles shutter gate'})
  way('spawn','final-landing',[116,566,116,416],'Follow the second staircase beside the cryopods to the yellow floor lights.',{source:fight+'&t=137s',reverseNote:'Go downstairs into the lab before committing to the fight.',gate:[116,527,0,47],requires:'Final orb on the map',essential:true})
  detail(steps(116,483,37,60)+grate(54,329,98,21)+repeat(4,i=>disc(58+i*30,365,8,'#b99337')))
  room('model','Model Industries',296,540,'M204 484H375V508H393V614H224V565H216V515Z','Go past the office equipment to the door into the open yard. Return here with the punch card.',24,{tone:'steel'})
  room('west','West Grounds',402,389,'M225 394L315 302L419 319L494 247L544 297L511 391L453 429L443 482H323L264 463Z','The central yard links Model Industries to New Industries, the Power House stairs and the Catwalk.',33,{tone:'lawn'})
  room('new','New Industries',620,533,'M486 476L569 400H602L756 559L648 670L501 569Z','Go past the blade trap for the wall dog and press. The rear exit enters the Transverse Tunnel.',59,{tone:'rust'})
  room('transverse','Transverse Tunnel',607,341,'M537 377L659 247L737 309L589 459L537 424Z','The brick passage holds a fast-travel grate and leads to the other side of the Power House.',76,{tone:'stone',short:'Transverse Tunnel'})
  room('power-yard','Power House courtyard',598,211,'M499 209L592 114L698 198L653 255L579 285Z','The Brew machine stands outside. Use the stairs back to West Grounds after flipping the switch.',88,{tone:'lawn',short:'Power yard'})
  room('power','Power House',422,140,'M257 132L359 36H448L496 87L537 51L613 116L484 244L429 192L364 250Z','Circle the generators to the first switch. A Pack-a-Punch site sits along this loop.',93,{tone:'steel'})
  room('catwalk','Catwalk',839,197,'M695 217L763 150H952V235H787L726 285L694 253Z','Power opens this narrow gauntlet. Cross the bars toward the burning Recreation Yard.',125,{tone:'rust',aliases:'bridge gauntlet'})
  room('yard','Recreation Yard',899,368,'M800 330L865 272H956L1020 341V462L939 515L867 429L813 427Z','Pass the flames and climb the stairs against the prison wall. Find the blue barrel before carrying the Magmagat.',138,{tone:'lawn',short:'Rec Yard'})
  way('spawn','model',[147,607,196,563,239,553],'Climb the short stairs out of the laboratory.')
  way('model','west',[273,496,337,435])
  way('west','new',[448,401,536,493],'The main workshop door is beside the blade trap.')
  way('new','transverse',[571,463,571,412],'Pass the dog wall and workbench to enter the tunnel.')
  way('transverse','power-yard',[661,288,655,236])
  way('power-yard','power',[550,174,497,171])
  way('power','west',[357,195,318,258,347,337],'Use the exterior stairs to return to the central yard.',{source:109})
  way('west','power-yard',[460,330,528,277],'Open the central shortcut.',{source:116})
  way('power-yard','catwalk',[682,227,726,241,768,194],'Open the powered gate by the yard.',{source:123,gate:[686,227,110],requires:'West power',essential:true})
  way('catwalk','yard',[956,193,985,227,985,304,944,340],'Descend into the yard after the fenced crossing.')
  detail(disc(104,609,27)+posts([67,98,129,160],[658],10)+steps(181,577,38,46,49)+block(266,490,74,28)+block(329,563,31,29)+crate(240,488,21))
  detail(block(338,160,52,31,-42)+block(446,117,58,32,39)+grate(539,115,30,28)+steps(325,271,36,58,-14)+crate(332,385,31,27)+disc(455,371,13))
  detail(block(585,509,78,25,45)+block(672,550,43,55,-41)+posts([556,585],[517],7)+grate(594,372,32,31,43)+grate(790,181,118,31)+steps(978,282,36,33,180))
  detail(tree(921,325,21)+crate(858,382,30,12)+disc(948,412,24,'#9c492b')+steps(977,433,42,41,-27))
  level('prison','Prison','Michigan Avenue runs past the Citadel stairs to Sally Port. Turn toward Eagle Plaza to reach the Warden’s House.')
  room('entry','Cell Block Entrance',271,483,rect(220,415,109,130,5),'Climb from the yard. The short hall opens toward the Cafeteria and D-Block.',149,{short:'Cell entrance',aliases:'Alcatraz entrance'})
  room('cafeteria','Cafeteria',126,398,'M37 291H197V367H221V428H196V503H37Z','The Acid Trap guards the entrance. Inside are a box site, the West Grounds grate and the second set of Infirmary stairs.',163,{tone:'steel'})
  room('times','Times Square',295,339,'M225 249H365V308H426V378H327V409H225Z','Look for the Auger wall, the Showers staircase and the entrance to Michigan Avenue.',183,{tone:'ash'})
  room('michigan','Michigan Avenue',525,276,rect(392,234,288,85,4),'The long cell run links Times Square with Sally Port. Turn off at the Citadel sign for the lower prison.',273,{tone:'rust',aliases:'Michigan ave'})
  room('d-block','D-Block',411,591,'M244 558H582V641H244Z','The old spawn corridor along the cells returns to Cell Block Entrance.',257,{short:'D-Block',aliases:'D Street D-Street old spawn'})
  room('library','Library',673,572,rect(601,491,153,145,9),'Check the bookshelves for a sparking electrical box. The MOG wall faces the cell corridor.',244,{tone:'wood'})
  room('cd','C-D Street',594,455,rect(482,406,190,66,4),'Climb to the dog wall on the second floor. Inspect the cells for the monkey and skull.',245,{aliases:'CD street C D'})
  room('sally','Sally Port',771,277,'M708 223H856V352H805V327H708Z','The locked cage holds the telegraph and Acid Gat motor. Continue through Administration for the office.',282,{tone:'steel',aliases:'Sallyport'})
  room('admin','Administration',807,184,rect(750,145,122,67,6),'Follow the office passage above the Sally Port fan trap.',285,{tone:'wood'})
  room('office','Warden’s Office',699,116,'M589 54H747V84H788V144H750V170H589Z','Read the digits on the pillars with the shield. The Blundergat reward desk is near Tonic.',288,{tone:'wood',aliases:'warden office'})
  room('eagle','Eagle Plaza',873,86,rect(803,41,141,87,10),'The outdoor plaza between the office and house has a dog head, a pole skull and a blue barrel.',295,{tone:'lawn'})
  room('wardens','Warden’s House',946,226,'M898 144H1021V330H887V241H903Z','Find the fireplace, the grate back to Showers and the staircase to the breakable wall.',300,{tone:'wood',aliases:'warden home'})
  link('yard','entry','passage',[967,431],[246,496],'Use the outdoor stairs against the wall between the burning yard and prison.',144,{title:'Yard stairs'})
  way('entry','times',[271,405],'Follow the main entrance hall.')
  way('times','cafeteria',[224,397,176,397],'Pass the Acid Trap beside the mess hall.',{source:181})
  way('times','michigan',[293,267,426,267],'Take the long aisle above the Showers.')
  way('michigan','sally',[699,278])
  way('sally','admin',[813,243])
  way('admin','office',[800,152,738,115])
  way('office','eagle',[733,106,811,88])
  way('eagle','wardens',[949,88,952,172])
  way('entry','d-block',[272,593])
  way('d-block','library',[612,593])
  way('library','cd',[700,451])
  detail(cellRow(396,239,10)+cellRow(285,603,10)+cellRow(498,412,6)+grate(793,293,42,24)+block(738,258,42,8))
  detail(block(94,325,69,23)+block(72,388,62,42)+block(137,422,26,55)+posts([612,686,727],[79,146],7)+block(641,99,39,30))
  detail(block(633,512,17,83)+block(700,543,19,66)+disc(886,67,13)+block(909,263,40,19)+block(980,179,24,56))
  detail(ghost(rect(348,397,107,120,5))+ghost(rect(485,337,172,50,5)),true)

  level('gallery','Upper cells','The second tier has the dog head. Climb to the next walkway for the workbench, gondola and Infirmary. The house landing is separate.')
  room('second','Cell Block 2nd Floor',347,524,'M141 407H511V493H445V582H514V663H135V578H215V487H141Z','Find the dog and Mozu on the middle gallery. Stairs descend to C-D Street and Michigan Avenue.',230,{short:'2nd floor',tone:'rust'})
  room('cells','Cell Block 3rd Floor',413,221,'M98 154H651V107H776V253H638V284H98Z','The high walkway has a workbench and an Infirmary door. Cross to the far end for the gondola passage.',492,{short:'3rd floor',tone:'steel'})
  room('upper-gondola','Upper Gondola Platform',861,148,rect(814,56,178,183,9),'Take the high grated passage to the gondola station above the docks.',474,{short:'Upper gondola'})
  room('landing','Warden’s House Upstairs',741,481,rect(665,364,143,236,12),'The Titan is at the stairhead. Scratch the wall with the Spoon, then lure Brutus to break it.',310,{short:'House landing',tone:'wood'})
  room('ritual','Ritual Room',928,462,rect(853,368,147,190,10),'The secret room hides the chair, lever and red stone. Return with the Kronorium.','setup-2',{tone:'rust'})
  way('cells','upper-gondola',[723,220,723,149],'Take the top gallery to the exterior platform.',{source:472})
  way('landing','ritual',[822,461],'Scratch the wall at the top of the stairs and bait the Warden’s slam.',{source:'setup-2',requires:'Spoon and Brutus slam',essential:true,gate:[831,461,90]})
  link('wardens','landing','stairs',[974,292],[725,562],'Take the inner stairs beside the fireplace.',308)
  link('cd','second','stairs',[616,454],[468,620],'Follow the steps between the cell doors and the dog wall.',242)
  link('michigan','second','stairs',[487,295],[190,448],'Use the gallery stairs off Michigan Avenue.',230)
  link('second','cells','stairs',[375,448],[647,214],'Climb from the middle tier to the walkway by the gondola.',468)
  detail(cellRow(103,157,20)+cellRow(111,253,18)+cellRow(152,414,11)+cellRow(153,633,12)+grate(262,488,123,93)+grate(840,122,112,82))
  detail(block(682,379,33,65)+block(884,394,83,15)+disc(922,484,27)+posts([696,775],[467],7))
  level('roof','Infirmary & Roof','The two wings of the Infirmary meet at Soda. Use the final stair door to get onto the Roof.')
  room('ward-east','Infirmary · cell entrance',818,189,rect(697,68,251,252,10),'The high Cell Block door and the stairs from the Cafeteria meet here.',504,{tone:'moss',short:'Infirmary entry'})
  room('infirmary','Infirmary',463,174,'M308 48H664V313H308V250H271V139H308Z','Follow either side of the hospital beds. Locate the bathtub, the stretcher and the locked acid bottle.',515,{tone:'moss'})
  room('soda','Infirmary · roof stairs',154,206,rect(57,113,177,202,12),'The perk machine and locked cage are close to the final flight up to the Roof.',531,{short:'Roof stairs'})
  room('roof','Roof',460,530,'M194 397H476V365H595V404H753V609H667V673H255V610H194Z','Use a charged Spirit Blast on the voltmeter. The machine starts here and can later move.',549,{tone:'steel'})
  way('ward-east','infirmary',[724,108,594,96,462,94],'Follow the ward around the beds.',{source:517})
  way('ward-east','infirmary',[707,275,586,273,449,256],'The other ward passage returns to the same end.',{id:'ward-south',source:524})
  way('infirmary','soda',[390,190,309,191],'Go past the KN-57 and electrical box.')
  link('cells','ward-east','passage',[128,211],[894,111],'The door beside the workbench links the high cells to the ward.',498,{title:'Ward door'})
  link('cafeteria','ward-east','stairs',[167,475],[866,281],'Use the stairs just inside the Cafeteria.',507)
  link('soda','roof','stairs',[119,266],[238,463],'The final stairway by Soda opens onto the Roof.',541)
  detail(repeat(4,i=>block(335+i*78,57,35,57)+block(348+i*73,243,37,56))+block(494,137,117,86)+block(747,135,61,112)+grate(68,128,51,42))
  detail(block(267,446,109,57)+block(551,457,72,91)+block(674,498,57,27)+crate(583,608,27)+block(390,625,139,24)+posts([307,630],[421,584],8))

  level('basement','Citadel','The Showers and Citadel form a short loop back to the main prison. Take the long spiral down for China Alley.')
  room('showers','Showers',176,305,rect(50,139,248,359,22),'Circle the central partition. The grate travels to the Warden’s House and passes the floating Retriever.',193,{tone:'steel'})
  room('citadel','Citadel',515,310,'M353 240H462V174H624V315H588V419H472V383H353Z','The brick corridor connects Showers to Michigan Avenue. The Trebuchet marks the fork for the long descent.',327,{tone:'stone'})
  room('spiral','Citadel Tunnels · spiral',807,294,ellipse(807,294,159,158),'Wind down past the locked doors and hanging bodies to the number pad. Watch for the shield door.',366,{short:'Citadel spiral',tone:'stone'})
  room('pad','Citadel Tunnels · number pad',726,538,rect(594,480,271,123,10),'The keypad is below the spiral, next to the elevator. Use a charged shield to activate it.',372,{short:'Number pad',tone:'rust'})
  room('tunnel','Citadel Tunnels · lower passage',431,607,'M269 581H367L423 538H551V605H462L405 662H269Z','Take the steps past the Spitfire and head into the open air at China Alley.',377,{tone:'stone',short:'Lower passage'})
  way('showers','citadel',[291,319,408,319],'Use the passage at the back of the Showers.',{source:345})
  way('citadel','spiral',[591,306,693,310],'At the Trebuchet turn toward the winding stairwell.',{source:361})
  way('spiral','pad',[842,227,900,280,866,366,773,396,715,354,713,284,756,245,810,256,818,305,790,374,772,477,769,530],'Follow the spiral down. The elevator and keypad are at the bottom.',{source:368})
  way('pad','tunnel',[602,555,483,562],'Continue down past the Spitfire.',{source:377})
  link('times','showers','stairs',[250,277],[117,178],'Take the stairs at Times Square near the Cafeteria.',190)
  link('michigan','citadel','stairs',[638,256],[539,211],'Turn at the Citadel sign near Sally Port.',324)
  link('showers','wardens','tunnel',[183,472],[924,300],'Ride the grate between Showers and the house. After feeding three dogs, hold interact as you pass the Retriever.',209,{title:'Fast travel',requires:'Power'})
  link('transverse','cafeteria','tunnel',[593,372],[66,326],'The grate crosses between Transverse Tunnel and Cafeteria.',174,{title:'West grate',requires:'Power'})
  detail(wall('M166 207V423H199V207Z',12)+posts([75,274],[192,246,300,354,408],7)+grate(147,457,72,26)+grate(417,250,29,54)+block(481,324,35,38))
  detail(disc(809,295,57)+repeat(23,i=>group(809,295,i*14+112,path('M68 0H137','none','#dec89d',2)))+path('M677 328A135 135 0 1 1 798 429','none','#292322',6))
  detail(block(644,488,90,31)+grate(762,551,69,39)+steps(527,571,39,37,-90)+steps(306,617,42,43,-90))
  level('waterfront','Docks','The route splits at China Alley. Enter Building 64 for the second switch or climb toward Cola and the gondola.')
  room('china','China Alley',500,591,'M169 457H269V542H786V487H907V630H228L169 583Z','Check for a shield part along the brick wall. Look for the door to Building 64 or go up to the bridge.',383,{tone:'stone'})
  room('b64','Building 64',600,423,'M318 361H489V321H732V349H916V481H766V515H318Z','Find the switch by the generators, then open the waterside door to the bench and crane.',392,{tone:'rust'})
  room('docks','Docks',631,212,'M310 78H481V126H564V76H912V138H988V292H910V321H786V292H310Z','The wooden piles, crane net and spoon crate line the water. Take the steps back up to Docks Bridge.',408,{tone:'steel'})
  room('dock-bridge','Docks Bridge',223,345,'M110 262H279V431H182V397H110Z','Cola is in the courtyard above Building 64. Go to the exterior gondola or down to the pier.',386,{tone:'ash'})
  room('lower-gondola','Lower Gondola Platform',150,140,rect(53,65,193,128,13),'Ride the gondola up to the high prison tier once power is on.',427,{short:'Lower gondola'})
  way('china','b64',[407,580,405,475],'Enter the generating room from the alley.',{source:392})
  way('china','dock-bridge',[244,581,217,524,213,400],'Take the outside stairs up to the Cola machine.',{source:387})
  way('b64','docks',[389,412,385,252],'Exit by the door facing the workbench.',{source:402})
  way('docks','dock-bridge',[388,211,308,209,222,282],'Climb the steps beside the water.',{source:420})
  way('dock-bridge','lower-gondola',[144,303,147,200],'Walk to the end platform.',{source:427})
  link('tunnel','china','passage',[296,617],[211,522],'Use the last stairs from the spiral to reach the alley below the prison.',381,{title:'Tunnel exit'})
  link('lower-gondola','upper-gondola','gondola',[129,125],[888,142],'Call the gondola to travel between the docks and Cell Block 3rd Floor.',426,{title:'Gondola',requires:'Both power switches',cost:500})
  detail(path('M16 22H1028V123H926V108H267V227H16Z','#17394e','#36516c',2)+repeat(28,i=>path(`M${43+i*35} 55h20m-8 13h11`,'none','#406482',1)),true)
  detail(grate(95,96,96,59)+steps(275,231,46,45,48)+steps(221,459,36,37)+block(407,144,84,41)+block(606,116,76,52)+group(814,176,-20,disc(0,0,26)+block(-12,-112,24,115)))
  detail(posts([361,430,537,651,759,876],[280],8)+block(459,395,70,71)+block(621,373,78,85)+grate(819,397,64,35)+crate(707,182,26)+crate(734,210))
  pin('start','spawn-area','spawn',75,593,'Cryopod spawn','Face the stairs. The Essex is on the way to Model Industries.',15)
  pack('power-switch',[
    ['power-spawn','power',320,130,'Power House switch','Follow the row of controls around the back of the generators. Open the Catwalk after using the switch.',104],
    ['power-docks','b64',884,386,'Building 64 switch','Look along the generator wall on the water side of the building.',394],
  ])
  const benches=pack('workbench',[
    ['shield-cell','cells',547,245,'Cell Block 3rd Floor bench','On the high walk between the gondola stairs and Infirmary.',494],
    ['shield-docks','docks',359,269,'Docks workbench','Outside the waterside exit from Building 64.',406],
    ['shield-west','transverse',554,395,'Transverse Tunnel workbench','At the turn behind New Industries, near the fast-travel grate.',75],
  ])
  const pap=pack('pack-a-punch',[
    ['pap-roof','roof',462,621,'Roof Pack-a-Punch','Use a Spirit Blast on the voltmeter after both switches. The machine can relocate.',555,'candidate'],
    ['pap-spawn','power',421,196,'Power House Pack-a-Punch','Check here if the machine leaves the Roof.',93,'candidate'],
    ['pap-docks','b64',863,420,'Building 64 Pack-a-Punch','Check beside the second switch if the machine moves.','setup-1','candidate'],
  ])
  a.perks([['Brew','power-yard',636,201,88],['Tonic','office',616,115,291],['Cola','dock-bridge',162,354,386],['Soda','soda',93,154,543]])
  const boxes=a.boxes([
    ['new',531,483,71],['power',543,96,98],['yard',850,387,136],['cafeteria',89,471,169],['office',733,117,289],['docks',393,105,413],
  ])
  a.wall([
    ['Essex Model 07','spawn',178,626,20],['RK 7 Garrison','model',356,501,24],['MOG 12','west',314,360,39],['GKS','new',720,561,67],
    ['VAPR-XKG','transverse',626,341,81],['MX9','power',469,181,96],['Swordfish','yard',822,362,134],
    ['ICR-7','cafeteria',65,411,170],['Maddox RFB','showers',254,161,198],['Auger DMR','times',307,275,216],
    ['Mozu','second',280,429,233],['MOG 12','library',731,587,247,'Check the wall by the shelves.','wall-mog-library'],
    ['Saug 9mm','d-block',293,583,258],['VAPR-XKG','sally',829,255,284,'Look by the Sally Port cage.','wall-vapr-prison'],
    ['Titan','landing',705,502,308],['M1897 Trebuchet','citadel',563,300,337],['Spitfire','tunnel',516,556,374],
    ['ICR-7','b64',600,467,399,'Between the large machines.','wall-icr-docks'],['M1927','docks',940,229,409,'Tommy Gun on the wall toward the crane.'],
    ['KN-57','infirmary',334,221,531],
  ])
  const dogs=pack('doghouse',[
    ['dog-new','new',653,517],['dog-cells','second',418,509],['dog-eagle','eagle',887,60],
  ].map(row=>[...row,'Hellhound wall','Kill one zombie at a time nearby. Let the head finish chewing before each kill.','setup-1']))
  const shield=pack('buildable-part',[
    ['essence-library','library',672,615,'Shield essence · Library','Inspect the box near the bookshelves.'],
    ['essence-michigan','michigan',437,251,'Shield essence · Michigan','Look along the wall of cells.'],
    ['essence-times','times',303,357,'Shield essence · Times Square','Inspect the electrical box by the passage.'],
    ['door-spiral','spiral',721,309,'Shield door · stairs','Check the gated side of the winding stairs.'],
    ['door-lower','tunnel',354,641,'Shield door · lower section','Check the lower tunnel after the number pad.'],
    ['door-alley','china',643,608,'Shield door · alley','Search along the wall by Building 64.'],
  ].map(([key,r,x,y,title,h])=>[key,r,x,y,title,h+' One of three possible positions.','setup-1','candidate']))
  const acid=pack('buildable-part',[
    ['acid-case','transverse',647,298,'Acid Gat case','Inspect the tunnel between New Industries and the first power switch.','side-acidgat'],
    ['acid-motor','sally',825,307,'Acid Gat motor','Unlock the Sally Port cage with the Warden’s Key.','side-acidgat','conditional'],
    ['acid-bottle','soda',147,144,'Acid bottle','Use the Warden’s Key to open the Infirmary cage.','side-acidgat','conditional'],
  ])
  const charge=pack('power-up',[
    ['library',648,589],['michigan',475,247],['times',325,275],['spiral',814,185],['showers',73,177],
    ['infirmary',374,248],['power',397,77],['new',593,460],['dock-bridge',181,303],['cells',280,265],
  ].map(([r,x,y])=>['spark-'+r,r,x,y,'Shield charge box','Look for sparks and equip the shield. One recharge is available per round.','side-charge','candidate']))
  const challenges=pack('ritual-site',[['power',389,165],['docks',759,264],['new',655,581],['showers',211,367],['michigan',555,295]]
    .map(([r,x,y])=>['trial-'+r,r,x,y,'Spectral trial portal','Follow the lighthouse beam after entering the Kronorium code. Reveal and Spirit Blast the active portal.','birds-3','conditional']))
  const skulls=pack('collectible',[
    ['west',356,451,'Outside the stairs of Model Industries.'],['cd',571,442,'In the cell toilet.'],['roof',589,621,'On the crate by Pack-a-Punch.'],
    ['docks',641,279,'On a wooden pillar by the water.'],['eagle',848,73,'On the power pole.'],
  ].map(([r,x,y,h])=>['skull-'+r,r,x,y,'Blundergat skull',h+' Use shield vision, then throw the Retriever.','side-skulls']))
  const barrels=pack('quest-mechanism',[['eagle',908,101],['michigan',481,268],['entry',288,514],['yard',926,441],['west',438,370]]
    .map(([r,x,y],i)=>['barrel-'+r,r,x,y,'Blue barrel '+(i+1),'Refresh the heated Blundergat. Do not fire or use fast travel.','side-magma-route']))
  const traps=pack('trap',[
    ['blades','new',551,453,'Blade trap','Switch on the blades ahead of the fully drained ghost.','industries-trap'],
    ['acid','cafeteria',182,395,'Acid Trap','Inside the mess hall entrance. Use the green rock here.','side-scalpel'],
    ['fan','sally',770,241,'Fan trap','Guarding the office route. Use the blue rock here.','side-scalpel'],
  ])
  pack('quest-mechanism',[
    ['lab-map','spawn',162,553,'Laboratory quest map','Place the stones on the map. Check the floor for the book.','setup-3'],
    ['citadel-pad','pad',672,516,'Citadel number pad','Charge the pad with a Spirit Blast. Use 872 for Zombie Blood or 115 to play Where Are We Going.','birds-2',{aliases:'music song Where Are We Going',activityIds:['side-quests']}],
    ['ritual-chair','ritual',931,474,'Electric chair','Use the lever and check the table opposite. Return with the Kronorium and Summoning Key.','setup-2','conditional'],
    ['wall','landing',781,420,'Breakable wall','Scratch the wall with the Spoon and lure Brutus into an electric slam.','setup-2'],
    ['desk','office',664,108,'Blundergat desk','Collect the weapon here after retrieving the five skulls.','side-skulls','conditional'],
    ['crane','docks',816,177,'Crane & spoon crate','Spirit Blast the meter, throw the Retriever at the skeleton and check the crate.','setup-spoon'],
    ['monkey','cd',633,431,'Monkey statue','Build to Specialist level two and get kills by this cell. Shoot the glowing hat.','side-monkey'],
    ['generator','b64',599,357,'Sparking generator','Repeat the five panel patterns during the Power House challenge.','challenges-1'],
    ['computer','model',311,511,'Card reader','Insert the Building 64 card and inspect the monitors.','powerhouse-card'],
    ['levers','power',438,85,'Ghost levers','Match the symbols and Spirit Blast the spirit on each lever.','powerhouse-levers'],
    ['morse','sally',820,329,'Morse telegraph','Enter the buoy total in the locked cage.','morse-2'],
    ['press','new',623,611,'Magmagat press','Bring the weapon here after the barrel run. Also used to forge the Scalpel.','side-magma-route'],
    ['fire','wardens',921,270,'Fireplace','Place the Blundergat here. Feed the skulls and deposit the essence.','side-magma-fill'],
    ['tub','infirmary',503,77,'Infirmary bathtub','Put the Spoon in the bath, then earn kills on the Roof.','side-spork'],
    ['tower','catwalk',802,169,'Water tower sightline','Shoot the yellow supports. Throw the Retriever at the branch under the fallen tower.','side-spork'],
    ['red-tub','new',620,489,'Dark-red tub','Place the Golden Spork or Scalpel here for the respective upgrade.','side-scalpel'],
  ])
  pack('clue',[
    ['digits','office',700,143,'Spoon code','Use shield vision to read the three pillar numbers.','setup-spoon'],
    ['buoys','docks',870,96,'Three buoy sightlines','Read the five Morse pulses of each buoy through the shield.','morse-1'],
    ['sketch','michigan',641,282,'DEAL WITH IT sign','Melee the sign with the Golden Spork and look below.','side-sketch'],
    ['sign','catwalk',893,190,'Knife and cloth sign','Finish a Warden under the sign with a normal melee strike.','side-sporknife'],
    ['window','yard',974,349,'Shadowman window','Use the sniper sightline in the guide from the yard.','side-jumpscare'],
  ])
  pin('punch-card','quest-item','b64',583,408,'Punch card','On a shelf between the generators after the sequence.','powerhouse-card','conditional')
  pin('retriever','quest-item','showers',171,439,'Hell’s Retriever in transit','Use the Warden’s House grate and hold interact during the ride. The weapon is between the two rooms.','setup-1','conditional')
  level('warden','Warden arena','Keep the machine in sight. Move inside the Warden’s red zone when it forms. The zone changes position.',{
    width:950,height:690,encounter:true,orientation:'Approach below · Dark Mechanism at center',
  })
  room('mechanism','Warden arena',471,423,'M73 216L141 152L211 159L287 65L378 79L450 39L548 69L618 56L705 130L759 116L791 191L873 232L893 366L819 447L831 510L713 551L662 610L554 586L493 648L369 623L313 578L221 607L195 533L89 476L106 394L48 329Z',
    'The open ground surrounds the Dark Mechanism. Stay inside the red zone until the orbs are gone. A Spirit Blast on the exposed central orb ends each cycle.',fight+'&t=148s',
    {tone:'ash',aliases:'dark mechanism boss fight richtofen chair warden arena'})
  detail(repeat(7,i=>group(469,332,51.4*i,
    path('M-9 -77L-2 -154L-11 -183L4 -218L-4 -258M-2 -154L35 -182L43 -219','none','#242d39',5)+
    path('M-2 -154L-11 -183L4 -218','none','#cb7345',2)+
    path('M-18 -257L3 -283L22 -248L-7 -231Z','#273239','#828693',2)))+
    disc(469,332,78,'#303f51')+disc(469,332,53,'#172533')+disc(469,332,24,'#467eab')+
    repeat(8,i=>group(469,332,i*45,block(-10,-79,20,34)+disc(0,-67,5,'#6be4ff')))+
    steps(469,417,38,36)+grate(406,566,125,31))
  link('final-landing','mechanism','passage',[107,362],[468,572],'Activate the lights together. The arena has no normal return route. Only the scripted Richtofen sequence passes through the lab again.',fight+'&t=142s',
    {title:'Start the Warden fight',requires:'All players on the lit circles',oneWay:true,essential:true,noPin:true})
  const finale={availability:'conditional',overview:true}
  pin('lit-circles','challenge-starter','final-landing',107,362,'Illuminated positions','The yellow circles are at the shutter above the final staircase. Hold interact when everyone is ready.',fight+'&t=142s',{availability:'conditional'})
  pin('dark-mechanism','quest-mechanism','mechanism',469,326,'Dark Mechanism','After the orbs above the Warden break, use a Spirit Blast on the blue orb above this machine.',fight+'&t=179s',finale)
  pin('mechanism-chair','ritual-site','mechanism',467,406,'Richtofen’s chair','Approach the central device in the last phase. The story returns Richtofen to the cryopod.',fight+'&t=216s',finale)
  pin('cryo-return','reference-landmark','spawn',78,655,'Cryopod · return to the arena','With the Fire Staff crystal, go back up the final stairs. Stand on the light by the shutter to rejoin the fight.',fight+'&t=242s','conditional')
  pin('boss-door','boss-arena','spawn',116,566,'Final stairway','After returning to the lab, follow the opened stairs and gather on the illuminated positions.','finale-door','conditional')
  bind('setup-1',['power-spawn','power-docks',...shield,...benches,...pap,...dogs,'retriever'])
  bind('setup-spoon','digits citadel-pad crane','sequence')
  bind('setup-monkeys side-monkey','monkey area-spawn')
  bind('setup-2','wall ritual-chair citadel-pad')
  bind('setup-3','lab-map')
  const birdVideo=a.cite('Absoulem · Spectral bird search','https://www.youtube.com/watch?v=EqAOTaa-I-I')
  // Mark the viewing side when a perch is on the far side of a wall,
  // fence or window. The last sound cue is a cry instead of a bird call.
  const perches=[
    ['model',261,499,20,'On the high shelf near the office windows.'],
    ['west',381,456,26,'Outside on the boxes underneath the stair.'],
    ['west',349,367,35,'On top of the truck in the yard.'],
    ['power-yard',593,157,40,'Check the pipes overhead just outside Power House.'],
    ['power',416,96,48,'Inside the passage under the single lamp.'],
    ['transverse',614,371,52,'Look along the low wall beside the wall weapon.'],
    ['new',548,531,58,'On the low pipes beside the tank.'],
    ['catwalk',770,201,64,'Look up at the bent fence near the tower.'],
    ['catwalk',841,168,68,'Check the overhead walkway above the lamp.'],
    ['catwalk',919,206,73,'Look up at the end of the fenced section.'],
    ['yard',857,346,82,'Check the broken barricades along the wall.'],
    ['yard',963,419,92,'Look toward the outer wall beyond the grating.'],
    ['showers',248,181,99,'On the washing machine under the light.'],
    ['cafeteria',84,410,106,'Check the burning tables below the collapsed structure.'],
    ['cafeteria',181,319,110,'Look along the wall through the barred opening.'],
    ['infirmary',383,119,116,'On the cabinet behind the bars.'],
    ['infirmary',594,209,120,'Check the bench right against the cell bars.'],
    ['roof',450,419,128,'Aim up at the edge of the rooftop structure near the writing.'],
    ['roof',666,558,132,'Look along the outer rail toward the cable tower.'],
    ['times',258,311,136,'On the sloping debris under the upper windows.'],
    ['d-block',363,614,146,'Look high above the graffiti on the wall.'],
    ['library',652,544,150,'On the bookshelf at the window end.'],
    ['cd',531,435,154,'On the obstruction in the hall toward Michigan.'],
    ['second',341,435,162,'Look up at the overhead grating between cell rows.'],
    ['cells',555,211,172,'Check above the stairs behind the metal grid.'],
    ['michigan',542,288,178,'On the ledge above the metal sheets.'],
    ['michigan',448,251,188,'Check the high ledge beside the wire partition.'],
    ['sally',743,239,194,'Above the doorway under the lamp.'],
    ['admin',780,166,198,'On the wall by the tall window and door.'],
    ['office',614,90,205,'Inside the dark opening near the office desk.',true],
    ['eagle',897,94,213,'Look across the burning rubble outside.'],
    ['citadel',548,218,217,'On the overhead pipe beyond the doorway.',true],
    ['citadel',431,344,225,'On the rubble at the corner.'],
    ['citadel',507,367,230,'On the radiator beneath the chalk markings.'],
    ['spiral',895,304,242,'Check the supports below the spiral path.',true],
    ['tunnel',465,579,248,'Look through the low passage at the lit opening.'],
    ['china',639,574,252,'On the pipe beside the fence.',true],
    ['b64',690,374,258,'Above the machinery at the electrical panel.',true],
    ['docks',724,146,268,'Aim across the water at the wooden posts.'],
    ['dock-bridge',184,303,278,'On the fence by the upper part of the steps.',true],
  ]
  const birds=perches.map(([r,x,y,time,hint,last],i)=>pin('bird-'+(i+1),'spectral-bird',r,x,y,
    (last?'Fourth bird · ':'Bird · ')+hint.replace(/\.$/,''),
    (last?'Listen for crying and check in shield vision before using Zombie Blood. ':'Listen for the call and confirm through the shield. ')+hint,
    birdVideo+`&t=${time}s`,{availability:'candidate',aliases:'seagull spectral bird Kronorium'}))
  bind('birds-1',birds,'candidates')
  bind('birds-2',['citadel-pad',...birds.filter((_,i)=>perches[i][5])])
  bind('birds-3',['ritual-chair','citadel-pad',...challenges])
  bind('challenges-1','trial-power generator')
  bind('powerhouse-card','punch-card computer','sequence')
  bind('powerhouse-levers','levers')
  bind('challenges-2 challenges-3',challenges)
  bind('morse-1','trial-docks buoys')
  bind('morse-2','morse')
  bind('morse-3','area-infirmary area-docks')
  bind('showers-banjo showers-return','trial-showers')
  bind('industries-reveal','trial-new area-library')
  bind('industries-trap','blades')
  bind('michigan-reveal michigan-escort','area-cafeteria trial-michigan')
  bind('finale-1','lab-map ritual-chair')
  bind('finale-door','lab-map boss-door lit-circles','sequence')
  bind('finale-2','dark-mechanism')
  bind('finale-3','mechanism-chair cryo-return lit-circles','sequence')
  bind('side-skulls',[...skulls,'desk'])
  bind('side-magma-fill','fire')
  bind('side-magma-route',['fire',...barrels,'press'],'sequence')
  bind('side-acidgat',[...acid,...benches])
  bind('side-attuned',boxes,'candidates')
  bind('side-charge',charge,'candidates')
  bind('side-spork','tub area-roof tower')
  bind('side-redeemer-kills','area-yard')
  bind('side-redeemer-mark','area-yard area-eagle area-citadel','candidates')
  bind('side-redeemer-dog','retriever via-showers-wardens-return')
  bind('side-scalpel',['red-tub','area-d-block','crane','area-wardens',...traps])
  bind('side-scalpel-forge','via-transverse-cafeteria-return press')
  bind('side-sporknife','red-tub sign')
  bind('side-song','citadel-pad')
  bind('side-powerups','area-times area-michigan')
  bind('side-sketch','sketch')
  bind('side-jumpscare','window')
  run('Both switches & the Roof','start power-spawn power-docks shield-docks pap-roof','Find the shield parts along the way. Drain three souls before you reach the Roof.')
  run('Feed the three dogs','start dog-new dog-cells dog-eagle via-showers-wardens-return','Finish by riding to Showers. Hold interact as you pass the Retriever.')
  run('Spoon & crane','digits citadel-pad crane','Read the three pillar numbers through the shield before descending into the Citadel.')
  run('Heated Blundergat',['fire',...barrels,'press'],'No fast travel. Refresh at all five barrels and finish at the press.')
  a.reverseNotes({
    'spawn-model':'Use the short stairs inside Model Industries to descend to the lab.',
    'new-transverse':'Leave the tunnel at the workshop end and go past the bench.',
    'power-west':'Take the outside stairs from the yard to the switch building.',
    'catwalk-yard':'Climb out of the burning yard onto the fenced catwalk.',
    'cells-upper-gondola':'Leave the gondola platform via the uppermost cell block gallery.',
    'landing-ritual':'Return through the broken wall at the top of the Warden’s stairs.',
    'second-cells':'Descend one tier from the walkway on the gondola level.',
    'soda-roof':'Head down the stairs toward Soda and the hospital ward.',
    'citadel-spiral':'Leave the winding stairs past the Trebuchet.',
    'spiral-pad':'Climb the spiral ramp from the keypad beside the elevator.',
    'pad-tunnel':'Go up past the Spitfire toward the elevator.',
    'michigan-citadel':'Go up toward the long prison aisle near Sally Port.',
    'china-b64':'Go out through the alley door of the generator building.',
    'china-dock-bridge':'Descend the outside stairs near Cola.',
    'b64-docks':'Take the dockside door facing the workbench into Building 64.',
    'docks-dock-bridge':'Descend the steps toward the water.',
    'dock-bridge-lower-gondola':'Leave the gondola landing for the bridge at the top of the steps.',
    'tunnel-china':'Take the lower stairs into the tunnel beneath the prison.',
  })
  a.set('Spectral Shield','essence-* door-* shield-*')
  a.set('Shield charge boxes','spark-*')
  a.set('Hell’s Retriever','dog-* retriever')
  a.set('Acid Gat','acid-case acid-motor acid-bottle')
  a.set('Blundergat skulls','skull-*')
  a.set('Magmagat barrels','barrel-* fire press')
  a.set('Spoon & Spork','digits citadel-pad crane tub tower red-tub')
  a.set('Spectral trials','trial-*')
  a.set('Bird perches','bird-*')
  a.cite('MMMrKennedy · Citadel keypad and song','https://mmmrkennedy.com/games/BO4/blood_of_the_dead/blood_of_the_dead_guide')
  a.set('Warden fight','lab-map boss-door lit-circles dark-mechanism mechanism-chair cryo-return')
  run('Warden arena','lab-map boss-door lit-circles dark-mechanism','Prepare before using the yellow circles. Only the scripted cryopod sequence brings Richtofen back to the lab.')
  return a.finish()
}
