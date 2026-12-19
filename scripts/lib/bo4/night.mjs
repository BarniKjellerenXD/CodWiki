import { atlas } from './atlas.mjs'
import { block, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, tree, wall } from './draw.mjs'

export default function night(guide) {
  const a=atlas(guide,{
    start:'bridge',width:1200,height:810,theme:'wood',
    orientation:'Forest ↑  ·  Cemetery west  ·  Gardens east',
    note:'Both spawn sides meet at the Grand Staircase. The two cellar stairs and the outdoor wings are expanded for clarity. Danu stays put. Ra, Odin and Zeus change places. Look for one statue in either the cellar or on Forest Terrace.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  const ref=a.cite('PvtLoganator · Mansion layout','https://www.reddit.com/r/CODZombies/comments/adh173/i_made_a_map_layout_for_dead_of_the_night/')
  a.cite('RayPoopertonIII · Room and item reference','https://www.reddit.com/r/CODZombies/comments/cxfzzg/detailed_maps_for_all_black_ops_4_zombies_maps/')
  a.cite('Zombified · Paths and portals','https://codzombified.blogspot.com/2019/03/dead-of-night-map-layout-black-ops-4.html')
  a.cite('Community weapon table','https://www.reddit.com/r/CODZombies/comments/cwzuuk/weapon_locations_table/')
  const rug=(x,y,w,h)=>path(rect(x,y,w,h,7),'#682e29','#deab79',2)+path(rect(x+5,y+5,w-10,h-10,5),'none','#ba704a',1)
  const pool=(x,y,w,h)=>path(rect(x,y,w,h),'#24635e','#251917',8)+path(rect(x+1,y+1,w-2,h-2),'none','#c39974',2)
  level('upper','Mansion · upper','Follow the western Tea Room route or the eastern Music Room route to the artifact. The two gallery stairs descend to Main Hall.')
  room('bridge','North Atrium Bridge',571,94,'M456 52H503L523 31H625L646 52H695V139H643L621 164H517L500 139H456Z','Two possible starting sides. Face Atlas for the telescope controls. Use the gallery on your side.',13,{tone:'gold',short:'Atrium Bridge',aliases:'split spawn atlas'})
  room('west-gallery','West Gallery',331,94,'M176 39H425V158H361V193H262V149H176Z','Take the stairs toward the hall when open, or follow the Essex to the Tea Room.',29)
  room('tea','Tea Room',225,228,'M169 176H233V214H299V274H168Z','The stained glass passage bends to a bookcase at the west balcony.',36,{tone:'rust'})
  room('west-balcony','West Balcony',336,355,'M281 298H396V386H360V437H278Z','The RK 7 is opposite the railings on this side.',41,{tone:'stone'})
  room('smoking','Smoking Room',309,526,rect(237,465,143,146,8),'The shield bench sits off the Grand Staircase at the turn into Billiards.',49)
  room('billiards','Billiards Room',119,526,rect(27,459,177,170,13),'Pass the red pool table between Smoking Room and the upper Study.',222,{tone:'rust'})
  room('study','Study',125,322,'M28 205H150V267H199V427H32Z','Take the stairs down to the Library. The outside door leads west to Cemetery Path.',211,{short:'Study',aliases:'upper library'})
  room('grand','Grand Staircase',575,515,'M413 453H474L523 405H619L672 453H771V580H637V616H517V580H413Z','Activate the Sentinel Artifact between the two curved staircases. Both lead down to the central hall.',62,{tone:'marble',aliases:'power'})
  room('entrance','Entrance Hall',577,707,rect(450,641,264,134,15),'Danu is straight ahead past the artifact. The portal here leads to the forest once it opens.',69,{tone:'slate'})
  room('music','Music Room',869,534,'M804 452H907V480H953V591H908V620H804Z','Follow the instruments to the Grand Staircase from the east balcony.',114,{tone:'rust'})
  room('east-balcony','East Balcony',844,339,'M803 229H920V307H886V421H802Z','Check the shelf at the turn and the wall beside Saug.',110,{tone:'stone'})
  room('east-gallery','East Gallery',817,110,'M727 47H903V201H788V150H727Z','The Strife marks the east staircase and the bedroom doors. Turn toward Music Room for the artifact.',101)
  room('bed-hall','Bedroom Hallway',1028,261,rect(949,213,191,103,6),'Cross the hall between the bedroom, gallery and the top of East Stairway.',435)
  room('bedrooms','Master Bedroom',993,111,rect(934,38,121,145,7),'Look at the foot of the bed before going around to Trophy Room.',426,{tone:'rust',aliases:'bedrooms escargot'})
  room('trophy','Trophy Room',1126,117,rect(1080,39,94,149,8),'Beyond the bed, check the trophies, fireplace and table.',423,{tone:'slate'})
  room('east-stairs','East Stairway',1090,390,rect(1001,347,168,90,6),'Descend from the bedroom corridor to the red Dining Room.',418,{tone:'stone'})
  way('bridge','west-gallery',[],'Start along the Essex side.',{source:24})
  way('west-gallery','tea',[204,95,204,217])
  way('tea','west-balcony',[272,238,335,249,335,314])
  way('west-balcony','smoking',[314,393,314,469])
  way('smoking','billiards')
  way('billiards','study',[105,455,105,381])
  way('smoking','grand',[410,526,504,526])
  way('grand','entrance',[577,641])
  way('bridge','east-gallery',[709,96],'Follow the Strife side toward Music Room.',{source:97})
  way('east-gallery','east-balcony',[848,202])
  way('east-balcony','music',[847,450])
  way('music','grand',[780,521])
  way('east-gallery','bed-hall',[878,182,901,259,949,259])
  way('bed-hall','bedrooms',[995,245])
  way('bedrooms','trophy')
  way('trophy','bed-hall',[1114,206,1114,260])
  way('bed-hall','east-stairs',[1092,269])
  detail(ghost(ellipse(573,270,103,88))+ghost('M404 183H733V373H404Z'),true)
  detail(rug(474,65,203,50)+posts([482,663],[126],6)+disc(571,453,22,'#1c5554')+disc(520,704,21))
  detail(block(179,241,72,17)+block(292,315,14,51)+block(816,355,16,49)+block(1040,241,71,22)+rug(949,60,90,110)+block(954,51,65,64)+block(1114,53,47,26))
  detail(pool(75,540,93,46)+disc(63,506,16)+block(254,572,72,21)+block(340,486,22,54)+block(61,283,62,38)+block(45,356,21,51)+block(876,490,50,51)+disc(861,512,17))

  level('main','Hall & cellar','Take either stairs behind the grand staircase down into the cellar loop. North Atrium leads to Forest Terrace.')
  room('atrium','North Atrium',582,91,'M423 32H745V135H638V176H524V135H423Z','The forest doorway is straight ahead past the statue, below the spawn bridge.',444,{tone:'steel'})
  room('hall','Main Hall',580,244,'M379 169H485V197H668V169H783V306H379Z','The clock and Mozu are on the forest side. Take either aisle around Atlas.',144,{tone:'marble',aliases:'main hall north clock'})
  room('hall-west','Main Hall · west aisle',421,399,rect(374,337,111,121,4),'Walk below West Balcony to reach the Library passage.',182,{short:'West aisle',tone:'marble'})
  room('hall-east','Main Hall · east aisle',731,399,rect(677,337,106,121,4),'Go under East Balcony toward the door to Dining Room.',327,{short:'East aisle',tone:'marble'})
  room('hall-south','Main Hall · grand stairs',579,520,'M368 488H782V582H371Z','The foot of the main staircase. A cellar entrance sits beyond each side.',136,{short:'Stair foot',tone:'marble'})
  room('west-hall','West Hallway',297,385,'M232 221H343V476H233Z','Pass the sofa to the Library and the trap.',186,{tone:'stone'})
  room('library','Library',124,367,'M30 174H204V539H82L30 488Z','Find the Folly case and the ammunition bench on this floor. The stairs lead to Study and Billiards.',192)
  room('east-hall','East Hallway',867,349,'M817 218H948V292H911V473H817Z','The hallway bends past a chair to the corner of Dining Room.',330,{tone:'stone'})
  room('dining','Dining Room',1063,381,'M977 194H1173V526H955V301H976Z','Exit by the red curtains to Greenhouse Terrace. The inner stairs lead to the bedrooms.',338,{tone:'rust'})
  room('cellar','Wine Cellar',556,680,'M312 615H843V766H638V735H503V767H312Z','Below the grand staircase, the cask rows run between the two stairs from Main Hall. The silver furnace is here.',159,{tone:'clay',aliases:'wine cellar basement'})
  way('atrium','hall')
  way('hall','hall-west',[423,243,423,324])
  way('hall','hall-east',[736,245,736,342])
  way('hall-west','hall-south',[422,530])
  way('hall-east','hall-south',[735,531])
  way('hall-west','west-hall',[341,397])
  way('west-hall','library',[296,279,200,279,132,279])
  way('hall-east','east-hall',[856,398])
  way('east-hall','dining',[864,251,1008,251,1061,266])
  for (const [i,x] of [421,738].entries()) {
    const side=i?'East':'West'
    way('hall-south','cellar',[x,537,x,670],`Take the ${side.toLowerCase()} cellar staircase.`,{id:`cellar-${i}`,kind:'stairs',source:i?155:170})
    detail(steps(x,597,31,63,0))
    link(i?'east-gallery':'west-gallery','hall','stairs',[i?761:397,127],[x,203],`Use the ${side} Gallery stairs on the side of Atlas.`,i?97:28,{title:side+' Gallery stairs'})
    link('grand','hall-south','stairs',[i?664:483,465],[i?631:521,500],'Take either curved staircase to the hall below the artifact.',129,{key:'grand-'+i,title:side+' grand stairs'})
  }
  link('library','study','stairs',[106,493],[161,396],'Take the stairs inside Library, beside the silver ammunition bench.',203,{title:'Library stairs'})
  link('dining','east-stairs','stairs',[1118,221],[1038,393],'Follow the stairs by Swordfish from Dining Room to Bedroom Hallway.',416,{title:'Bedroom stairs'})
  detail(ghost(ellipse(578,401,66,65)),true)
  detail(disc(577,91,26,'#295153')+posts([450,705],[235,526],8)+block(491,268,81,21)+block(267,324,19,67)+rug(1007,300,124,193)+block(1041,321,53,149))
  detail(block(91,303,19,81)+block(145,412,20,56)+block(42,188,81,26)+block(184,380,12,94)+block(997,490,77,20)+wall('M497 704H648')+repeat(5,i=>disc(473+i*48,640,13))+posts([348,801],[651,702,735],14))
  level('west','Cemetery','From the Study, go around the fountain. The longer upper lane and the Stake Knife path meet again before the Mausoleum. The Crypt is shown separately.')
  room('path','Cemetery Path',1025,341,'M895 238H1092L1170 303V398H934L895 354Z','The fountain in front of the mansion splits the approach. Face out from Study for left and right.',246,{tone:'lawn'})
  room('knife-path','Cemetery Path · bench',794,621,'M919 472L1013 488L972 610L876 719H614V560H832Z','Take the left fork past the birches for the Stake Knife bench.',254,{tone:'lawn',short:'Bench path'})
  room('high-path','Cemetery · high path',766,160,'M589 55H912L1037 155V201H931L850 170H741V258H590Z','Take the steps on the other side of the fountain toward the right stairs.',306,{tone:'moss',short:'High path'})
  room('cemetery','Cemetery',509,360,'M395 123H561V581H383V434H326V285H395Z','Search the graves beside the Mystery Box, then check the two approaches to the Mausoleum.',268,{tone:'ash',aliases:'coffin effigy'})
  room('graves','Cemetery · graves',756,397,'M600 318H841V462H732L689 501H591Z','The cross paths run between the headstones by the red coffin.',263,{tone:'moss',short:'Graves'})
  room('mausoleum','Mausoleum',178,348,'M40 187H214L315 272V410L231 506H40Z','The statue is inside the small building at the top of the steps. Interact at the tomb to reach the Crypt.',285,{tone:'slate'})
  room('crypt','Crypt',196,681,rect(48,608,316,141,21),'Below the Mausoleum. Bring everyone down before taking the Savage Impaler.','impaler-crypt',{tone:'ash',aliases:'savage impaler'})
  link('study','path','passage',[58,236],[1132,347],'Take the outside door of Study and follow the path to the fountain.',242,{title:'Cemetery door'})
  way('path','high-path',[984,210,874,124,785,124],'Take the high steps by the fountain.',{source:309})
  way('path','knife-path',[1030,416,960,552,869,627],'Turn toward the Stake Knife workbench.',{source:250})
  way('path','graves',[920,355,823,394])
  way('graves','knife-path',[676,453,673,624])
  way('high-path','cemetery',[660,140,482,144])
  way('graves','cemetery',[600,392])
  way('knife-path','cemetery',[486,632,486,548])
  for(const [i,y] of [220,461].entries()) {
    way('cemetery','mausoleum',[473,y,319,y,213,y],`Take the ${i?'left':'right'} steps up to the Mausoleum.`,{id:'grave-stairs-'+i,kind:'stairs',source:i?277:303})
    detail(steps(350,y,33,66,-90))
  }
  link('mausoleum','crypt','stairs',[144,426],[189,632],'Complete the ghost and jewelry challenge and open the tomb during the blue window.','impaler-crypt',{requires:'Mausoleum tomb opened',title:'Crypt entrance'})
  detail(disc(1026,320,49,'#356070')+disc(1026,320,21)+steps(997,220,30,67,-17)+wall('M243 276H125L89 321V383L130 424H238M220 278V310M221 396V420')+disc(176,354,27))
  detail(repeat(5,i=>block(413,279+i*37,36,13,14)+block(518,300+i*43,21,13,-25))+repeat(4,i=>block(623+i*50,354,21,48,16))+tree(694,600,27)+tree(826,663,28)+tree(953,321,20)+tree(475,528,31)+tree(642,206,33)+tree(105,238,31)+block(147,706,113,25))
  level('east','Greenhouse','Take the center door into the laboratory or turn off into Gardens. The upper telescope walkway is shown as a separate inset.')
  room('terrace','Greenhouse Terrace',241,296,'M42 184H160L201 137H329L403 210V362L331 449H190L143 378H42Z','From Dining Room, descend toward the greenhouse, passing the statue and Maddox wall.',345,{tone:'stone',short:'Greenhouse Terrace'})
  room('gardens','Gardens',348,644,'M125 485H406V568H591V745H164L75 643V548Z','The perk and stone clues surround the gazebo. The steps head to the back door of the laboratory.',395,{tone:'lawn'})
  room('gazebo','Gardens · gazebo',596,508,'M473 406H710V555H470Z','Follow the VAPR wall around to the gazebo. A side path joins the laboratory.',402,{tone:'moss',short:'Gazebo'})
  room('lab','Greenhouse Laboratory',652,213,'M470 132L549 56H800L872 141V314L811 365H526L468 307Z','Two separate weapon benches flank the stairs in the laboratory. The processor is on this level.',358,{tone:'steel',short:'Laboratory'})
  room('dome','Laboratory · upper walkway',1030,332,'M949 158H1141V540H930V416H1021V298H937Z','Look for the zodiac dial, the dome crank and the telescope eyepiece upstairs.',367,{tone:'slate',short:'Telescope',aliases:'greenhouse laboratory upstairs'})
  link('dining','terrace','passage',[1144,383],[84,287],'Use the outside door by the curtains to reach Greenhouse Terrace.',342,{title:'Terrace door'})
  way('terrace','lab',[413,262,504,262],'Cross the terrace and use the door beside Maddox.',{source:354})
  way('terrace','gardens',[260,457,260,586],'Turn off before entering the greenhouse.',{source:387})
  way('gardens','gazebo',[543,645,543,551],'Go around the outer edge of the garden.',{source:399})
  way('gardens','gazebo',[385,598,422,503,511,502],'Take the steps past the VAPR.',{id:'garden-inner',source:391})
  way('gazebo','lab',[671,504,671,371],'Pass the fire trap at the side door.',{source:375})
  link('lab','dome','stairs',[782,228],[1060,504],'Climb the central stairs between the benches for the telescope controls.',367,{title:'Laboratory stairs'})
  detail(steps(133,282,101,64,90)+disc(255,293,69,'#253f47')+disc(255,293,23)+posts([191,320],[217,371],8)+disc(572,485,52,'#493d2f')+posts([543,600],[452,522],7)+steps(441,504,29,52,90))
  detail(tree(150,552,32)+tree(364,703,31)+tree(217,648,24)+tree(345,538,19)+disc(529,654,25,'#255064')+posts([514,808],[140,293],9)+block(604,144,104,96)+block(708,70,79,30)+block(695,319,99,28)+grate(503,217,38,80)+disc(1051,228,49)+block(987,248,109,21,-22))

  level('woods','Forest','The gate needs three tuning forks. Go either way around the first clump of trees and pick one of three tracks from the Mystery Box to the machine.',{width:970,height:960})
  room('forest-terrace','Forest Terrace',476,843,'M274 762H371L400 705H565L603 762H698V884H561V931H396V884H274Z','Check both gateposts for glyphs. A statue can appear between the two stairs.',451,{tone:'moss',aliases:'gate fountain'})
  room('forest','Forest · entrance',474,604,'M308 590L394 524H579L640 561V640H552L523 669H408L376 640H298Z','The werewolf appears when the gate opens. Follow either trail around the trees.',457,{tone:'lawn',short:'Forest entrance',aliases:'forest gate'})
  room('koshka','Forest · Koshka path',653,469,'M592 362H746V514L690 557H604Z','Line up the marked trees beside the Koshka wall.',463,{tone:'lawn',short:'Koshka path'})
  room('titan','Forest · Titan path',332,449,'M244 351H383V525H240Z','The left path climbs to the box junction past Titan.',482,{tone:'lawn',short:'Titan path'})
  room('junction','Forest · box junction',500,326,'M320 266H679L756 331H569V403H440L412 358H322Z','Turn past the box. The left, middle and right paths meet again at Pack-a-Punch.',487,{tone:'moss',short:'Box junction'})
  room('clearing','Forest · Pack-a-Punch',487,107,'M205 60H343L384 22H573L620 61H785V176H210Z','Use the portal near the machine to return to North Atrium. The boss door is on the right as you approach.',498,{tone:'slate',short:'Clearing',aliases:'boss door pap wolves'})
  link('atrium','forest-terrace','passage',[582,57],[480,899],'Walk underneath the bridge through the North Atrium doors.',445,{title:'Forest doors'})
  way('forest-terrace','forest',[485,687],'Present the three tuning forks at the barrier.',{gate:[485,687,0,52],width:50,requires:'Three tuning forks',essential:true,source:'setup-3'})
  way('forest','titan',[365,602,312,520])
  way('forest','koshka',[561,602,640,510])
  way('titan','junction',[310,319,426,319])
  way('koshka','junction',[696,339,595,311])
  way('junction','clearing',[442,238,427,175],'Take the middle trail through the trees.',{id:'forest-middle',source:490})
  way('junction','clearing',[279,313,213,247,241,120],'The left path comes out on the portal side.',{id:'forest-left',source:492})
  way('junction','clearing',[658,307,773,227,745,129],'Follow the far right edge toward the boss door.',{id:'forest-right',source:488})
  detail(repeat(12,i=>tree(427+(i%4)*39+(i*17%23),432+Math.floor(i/4)*33+(i*23%13),18+(i%3)*4))+tree(335,205,50)+tree(584,204,64)+tree(676,224,34)+tree(841,249,42)+tree(166,412,55)+tree(723,591,45),true)
  detail(steps(384,763,39,42)+steps(585,763,39,42)+disc(482,791,31,'#3b7374')+tree(332,602,25)+tree(626,436,24)+tree(713,464,18)+tree(274,393,21)+tree(574,293,21)+tree(373,133,24)+tree(643,93,18)+block(445,43,68,31)+disc(295,96,24,'#734154'))
  for(const [r,p,q,t] of [['mausoleum',[65,348],[484,224],287],['lab',[849,223],[687,224],360],['clearing',[295,96],[584,101],502]]) {
    link(r,r==='clearing'?'atrium':'hall','portal',p,q,'Take this one-way portal back to the central hall. Check your arrival before choosing the next wing.',t,{title:'Return portal',oneWay:true})
  }
  link('entrance','forest','portal',[480,699],[477,617],'This portal goes to the forest after the three forks open it. The return portal is next to Pack-a-Punch.',125,{requires:'Forest gate open',title:'Forest portal',oneWay:true})
  pin('spawn-west','spawn-area','bridge',480,97,'West spawn','Walk west toward the Essex Model 07 and Tea Room.',23)
  pin('spawn-east','spawn-area','bridge',666,96,'East spawn','Walk east toward Strife and Music Room.',94)
  pin('sentinel','power-switch','grand',565,449,'Sentinel Artifact','Interact with the central artifact at the top of the stairs.',62)
  pin('shield','workbench','smoking',304,582,'Ballistic Shield bench','Build beside the Billiards Room entrance.',52)
  pin('silver-smelter','workbench','cellar',395,729,'Silver smelter','Melt the candlestick, trophy and plate in the cellar.','weapons-1')
  pin('silver-bullets','workbench','library',80,449,'Silver bullets','Bring the melted silver and all three gunpowder ingredients to this bench.',200)
  pin('folly','weapon-crate','library',51,260,'Alistair’s Folly case','Match the four dial colors to the glyphs in this match. Interact above the dials.','weapons-2')
  pin('stake-bench','workbench','knife-path',776,681,'Stake Knife bench','Craft the knife here after charging the branch at the Mausoleum.',254)
  pin('processing','workbench','lab',543,116,'Materia processor','Put in one Chaos Materia and collect its output before inserting another.','weapons-3')
  pin('theory','workbench','lab',738,334,'Chaos Theory bench','Face the stairs and use the bench to their left.','weapons-3')
  pin('annihilator','workbench','lab',768,86,'Alistair’s Annihilator bench','Use the bench near ICR-7 to the right of the stairs.','weapons-7')
  a.group('upgrade-benches','Laboratory upgrades','theory annihilator')
  pin('forest-gate','door-buy','forest-terrace',479,726,'Forest gate','Use all three tuning forks. Be ready to face a werewolf.','setup-3','conditional')
  pin('pap','pack-a-punch','clearing',476,65,'Forest Pack-a-Punch','Follow any path from the box to the far clearing.',499,'conditional')
  const wolf=a.cite('Fast Guides Glitch · Stone door and Ruins','https://www.youtube.com/watch?v=PCvxZyaeCkQ')
  a.cite('TrueAchievements · Three beams and hidden square','https://www.trueachievements.com/game/Call-of-Duty-Black-Ops-4/walkthrough/15')
  level('ruins','Ruins','Gather at the stone door to the right of Pack-a-Punch. Rotate all three statues toward the active square. The green glow is hidden in the last phase.',
    {width:930,height:745,encounter:true,orientation:'Entrance below · target shown as an example'})
  room('ruins','Ruins',465,430,'M125 199L182 164L223 168L237 87L379 82L435 46L505 59L561 99H734V141L829 212L843 344L796 416L815 508L758 599L580 606L561 693H360L332 611H201L104 553L117 465L73 382L89 247Z',
    'The stone circle opens into the werewolf arena. Find the three statues along the edge. Line up their beams on one square and lure the werewolf through it.',wolf+'&t=722s',
    {tone:'moss',aliases:'werewolf boss forest trap stone door'})
  detail(repeat(7,i=>tree(208+i*84,63+((i*31)%43),31+(i*6)%29))+
    repeat(2,i=>repeat(5,j=>tree(58+i*812,224+j*68,28+(j%2)*17))),true)
  detail(steps(458,636,101,55)+disc(465,347,161,'#525f54')+disc(465,347,87,'#58695c')+
    path('M215 255L465 347L716 255M465 347L462 559','none','#8bdfa0',4,'stroke-dasharray="11 7"')+
    path(rect(399,281,132,132,4),'#4a7055','#95d79b',4)+
    repeat(4,i=>group(465,347,i*90,path('M-37 -45H-3L-13 -30L-4 -19','none','#b7c5ac',5)))+
    block(229,536,80,34,12)+block(635,551,70,35,-17)+posts([291,644],[154],17))
  link('clearing','ruins','passage',[753,103],[461,634],'Use the stone door with the glowing symbols on the right in the Pack-a-Punch clearing. Enter together.',wolf+'&t=711s',
    {title:'Stone door',oneWay:true,noPin:true,requires:'All three stones and team ready',essential:true})
  for(const [i,[x,y,side]] of [[215,255,'left'],[716,255,'right'],[462,559,'entrance']].entries()) {
    detail(disc(x,y,39,'#394e44')+disc(x,y,23,'#62694c'))
    pin('statue-'+i,'quest-mechanism','ruins',x,y,'Beam statue · '+side,'Rotate until the white beam turns green. Move around the perimeter to the other two statues.',wolf+'&t=740s',
      {availability:'conditional',overview:true})
  }
  pin('trap-square','ritual-site','ruins',465,347,'Trap square · varies','Example placement. Find the glowing floor tile. In the last phase, turn a statue until the beam turns green to reveal the target.',wolf+'&t=751s',
    {overview:true,availability:'candidate'})
  pin('boss','boss-arena','clearing',753,103,'Werewolf arena entrance','Gather by the right door with all three quest stones. Enter together.','boss-1','conditional')
  a.perks([['Danu','entrance',582,743,73]])
  for(const [r,x,y,t] of [['mausoleum',179,355,284],['gardens',248,704,396],['forest-terrace',486,799,450],['cellar',730,732,515]]) {
    const variant=r==='cellar'||r==='forest-terrace'
    pin('perk-'+r,'perk-machine',r,x,y,'Ra, Odin or Zeus',variant?'The third statue appears in either Wine Cellar or Forest Terrace.':'The slot changes each game. Look above the door from Main Hall to identify the statue.',t,'candidate')
  }
  a.boxes([['grand',616,467,132],['library',139,231,190],['cemetery',417,369,269],['dining',994,433,335],['terrace',271,401,387],['junction',501,358,473]])
  a.wall([
    ['Essex Model 07','west-gallery',259,67,31],['RK 7 Garrison','west-balcony',365,343,42],['MOG 12','grand',471,546,58],
    ['Strife','east-gallery',877,78,101],['Saug 9mm','east-balcony',875,285,110],['Escargot','bedrooms',1035,128,426],
    ['Mozu','hall',711,196,144],['MX9','cellar',518,634,162],['M1897 Trebuchet','library',168,197,194],
    ['Spitfire','study',67,311,207],['KN-57','path',917,302,245],['Auger DMR','mausoleum',271,349,279],
    ['Swordfish','dining',1144,306,339],['Maddox RFB','terrace',355,331,352],['ICR-7','lab',807,124,364],
    ['VAPR-XKG','gardens',363,547,390],['Bowie Knife','forest-terrace',317,817,447],['GKS','forest-terrace',653,825,452],
    ['Koshka','koshka',704,406,463],['Titan','titan',271,470,482],
  ])
  const candidates=(key,title,source,rows,type='buildable-part')=>pack(type,rows.map(([r,x,y,h],i)=>[`${key}-${i}`,r,x,y,title+' · '+(i+1),h,source,'candidate']))
  const stones=[
    ...candidates('purple','Purple vision vase','setup-1',[['bed-hall',1041,264,'Hall table.'],['bedrooms',991,129,'Foot of the bed.'],['trophy',1126,156,'Beside the fireplace.']],'ritual-site'),
    ...candidates('green','Green vision vase','setup-1',[['library',100,252,'Beside the box site.'],['library',51,418,'Near the silver bullet bench.'],['study',114,301,'Central desk.']],'ritual-site'),
    ...candidates('blue','Blue vision vase','setup-1',[['cellar',347,683,'Beside the smelter.'],['cellar',554,653,'On the MX9 table.']],'ritual-site'),
  ]
  const shield=[
    ...candidates('base','Shield base','setup-shield',[['grand',681,519,'Pillar nearest the artifact.'],['east-balcony',862,254,'Beside Saug.'],['west-balcony',305,401,'Under stained glass.']]),
    ...candidates('window','Shield window','setup-shield',[['library',106,202,'Sofa by the Trebuchet.'],['library',50,212,'Floor beside broken shelving.'],['study',93,291,'Table above the Library.']]),
    ...candidates('gun','Shield gun assembly','setup-shield',[['east-hall',863,232,'On a chair.'],['dining',1124,286,'By Swordfish.'],['dining',1099,242,'Ledge near East Stairway.']]),
  ]
  const silver=[
    ...candidates('candlestick','Silver candlestick','weapons-1',[['entrance',520,690,'On the round table.'],['billiards',125,476,'Floor near the fireplace.'],['hall',686,220,'Near the clock and Mozu.']]),
    ...candidates('vase','Silver trophy','weapons-1',[['west-hall',284,352,'Next to the sofa.'],['dining',1014,468,'Side table opposite the clock.'],['dining',1044,330,'Dining table corner.']]),
    ...candidates('plate','Silver plate','weapons-1',[['cellar',487,642,'Wall by MX9.'],['cellar',468,739,'Shelf opposite the smelter.'],['cellar',621,698,'Near the noose.']]),
    ...candidates('guano','Gunpowder · guano','weapons-1',[['mausoleum',132,217,'Tree right of the building.'],['cemetery',425,473,'Bottom of the left steps.'],['graves',689,428,'Corner between the approaches.']]),
    ...candidates('charcoal','Gunpowder · charcoal','weapons-1',[['billiards',149,480,'Inside the fireplace.'],['hall',469,200,'Check the fireplaces.'],['bedrooms',967,64,'In the fireplace.']]),
    ...candidates('sulfur','Gunpowder · sulfur','weapons-1',[['lab',499,283,'Left of the entrance.'],['lab',503,202,'Right of the entrance.'],['lab',764,115,'Back table by ICR-7.']]),
  ]
  const glyphs=[
    ...candidates('blue-glyph','Folly · blue glyph','weapons-2',[['knife-path',688,635,'Grave behind the tree near the knife bench.'],['cemetery',432,200,'Grave to the right of the steps.'],['mausoleum',196,227,'Top of the small crypt to the right.'],['mausoleum',209,472,'Base of the lion.']],'code-symbol'),
    ...candidates('green-glyph','Folly · green glyph','weapons-2',[['terrace',312,383,'Gate left of the greenhouse.'],['gazebo',557,463,'Inside the gazebo.'],['gardens',195,715,'Building past the left gate by the statue.'],['gardens',295,719,'Wall past the right gate.']],'code-symbol'),
    ...candidates('yellow-glyph','Folly · yellow glyph','weapons-2',[['forest-terrace',300,862,'Wall left of Bowie.'],['forest-terrace',608,788,'Outside left gate near GKS.'],['forest-terrace',354,785,'Outside right gate near Bowie.'],['forest-terrace',657,864,'Wall right of GKS.']],'code-symbol'),
    ...candidates('red-glyph','Folly · red glyph','weapons-2',[['bedrooms',1010,63,'Right of the fireplace.'],['east-gallery',852,145,'Above the small table.'],['cellar',435,634,'Behind the barrier by MX9.'],['dining',1024,219,'Above the bar painting.']],'code-symbol'),
  ]
  const markers=(type,key,title,source,rows)=>pack(type,rows.map(([r,x,y,h],i)=>[key+'-'+i,r,x,y,title+' · '+(i+1),h,source,'conditional']))
  const clocks=markers('ritual-site','clock','Clock vision','setup-2',[['hall',580,211,'At the forest end of the hall.'],['billiards',178,573,'Beside the cabinet.'],['dining',1085,275,'Near the table end.']])
  const visions=markers('clue','vision','Ghost vision','setup-2',[
    ['study',75,323,'Will on the desk.'],['entrance',666,747,'Burned doll in the back left corner.'],['cellar',642,690,'Noose on a chair.'],['east-gallery',881,168,'Frightened woman.'],
    ['smoking',255,487,'Woman with an old man.'],['music',931,530,'Scratched hands.'],['tea',187,212,'Sad woman.'],
  ])
  const zodiac=candidates('zodiac','Zodiac sign','telescope-3',[
    ['entrance',630,713,'Below the table left of Danu.'],['billiards',64,504,'Under the chess table.'],['library',68,296,'Broken cabinet near the case.'],
    ['hall',444,222,'Behind a candle at the foot of the West Gallery stairs.'],['cellar',583,693,'Low rack opposite MX9.'],
    ['dining',1135,422,'On the frame toward the greenhouse.'],['trophy',1133,94,'By the skull display cabinet.'],
  ],'code-symbol')
  const fires=markers('quest-mechanism','fire','Blue fire','knights-1',[
    ['smoking',340,475,'Smoking Room.'],['library',192,221,'Right of the Library trap.'],['library',187,382,'Left of the Library trap.'],['billiards',130,476,'Billiards Room.'],
    ['hall',720,264,'To the right of Mozu.'],['east-gallery',811,72,'East Gallery.'],['hall',437,273,'To the left of Mozu.'],['west-gallery',341,68,'West Gallery.'],
    ['trophy',1103,76,'Trophy Room.'],['bedrooms',962,81,'Master Bedroom.'],['music',828,575,'Music Room.'],['dining',993,340,'Dining Room.'],
  ])
  const knights=markers('quest-mechanism','knight','Knight armor','knights-4',[['hall-east',765,380,'Beside East Hallway.'],['gardens',358,505,'Beside VAPR.'],['cemetery',445,171,'Near the right staircase.']])
  const birches=markers('quest-item','birch','Effigy birch','effigy-1',[['knife-path',927,554,'Left path from the fountain.'],['graves',728,374,'Right of the red coffin.'],['cemetery',485,197,'Near the suit of armor.'],['mausoleum',228,242,'Front right toward the stairs.'],['mausoleum',77,451,'Back left near the portal.']])
  const stonesGarden=markers('code-symbol','stone','Stake stone','stake-shoot',[['gazebo',607,493,'At the gazebo.'],['gardens',401,554,'Behind VAPR.'],['gardens',517,684,'Beyond the fountain.'],['gardens',139,589,'On the railing beside the barrier.']])
  const candles=markers('quest-item','candle','Impaler candle','impaler-candles',[['bedrooms',985,90],['east-gallery',839,174],['music',885,532],['east-hall',891,327],['cellar',642,652],['study',113,353]].map(row=>[...row,'Melee the base of the burning candle.']))
  const song=markers('music-item','coin','Mystery coin','night-music',[['hall',540,271,'Under the table near Mozu.'],['east-hall',917,248,'Behind the Dining Room door.'],['cellar',807,642,'In the broken barrel near the stairs.'],['library',172,310,'On the Ra statue. Shoot from the Study.']])
  pin('bookcase','buildable-part','library',50,373,'Hidden Folly part','Bash the bookcase beside the ammo bench with your shield.','weapons-3','conditional')
  pin('lamps','quest-mechanism','mausoleum',260,312,'Bat lamps','Find the orange lamp and shoot all four in the order they light.','weapons-4','conditional')
  pin('coffin','quest-mechanism','graves',624,392,'Red coffin','Bring vampire bile to the glowing coffin.','weapons-5','conditional')
  pin('rod','quest-mechanism','mausoleum',156,290,'Lightning rod','All players fire silver bullets at the rod on the roof.','telescope-2','conditional')
  pin('atlas','quest-mechanism','bridge',567,131,'Atlas wheels','Face Atlas. Adjust middle, left, then right. Repeat until the beam reaches the greenhouse.','telescope-2')
  pin('dial','code-symbol','dome',1078,395,'Zodiac dial','Submit the three signs from lowest to highest scratch total.','telescope-4')
  pin('crank','quest-mechanism','dome',988,245,'Dome crank','Hold interact with your shield up. Bash the crank when the dome opens.','telescope-5')
  pin('telescope','quest-mechanism','dome',1058,201,'Telescope','Strike the eyepiece with the electrified shield.','telescope-5')
  pin('electric','trap','lab',568,283,'Electric trap','Use this to charge the shield. The quest stone appears nearby.','telescope-5')
  pin('library-trap','trap','library',182,277,'Library fire trap','Insert a core. Turn the flames blue with the charged Annihilator and run through with your shield.','knights-1')
  pin('lab-trap','trap','lab',669,344,'Garden fire trap','Side door facing Gardens.',374)
  pin('effigy','ritual-site','cemetery',477,338,'Effigy site','Look for the pile of branches in front of the box site.','effigy-1','conditional')
  pin('grave','quest-mechanism','cemetery',518,429,'1912 grave','Find the character grave showing 1912. Search the graves here.','effigy-2','candidate')
  pin('trees','code-symbol','koshka',641,413,'Stake Knife trees','Stand near Koshka and line up the lantern tree. Record the four symbols in reading order.','stake-read')
  pin('branch','ritual-site','mausoleum',272,389,'Stake charging stone','Place the branch on the stone and kill vampires while it charges.','stake-craft')
  pin('tomb','ritual-site','clearing',556,89,'Impaler tombstone','Right of the machine. Start or refresh the vision after hitting all six candles.','impaler-candles','conditional')
  pin('impaler','weapon-crate','crypt',206,718,'Savage Impaler','Collect it in the Crypt. Prepare for the lockdown.','impaler-crypt','conditional')
  pin('pool','quest-mechanism','billiards',127,555,'Billiards table','Shoot each ball in order from 1 through 9.','night-pool')
  pin('barrels','quest-mechanism','cellar',701,645,'Leaking barrels','Melee them in order beginning with the fastest drip.','night-pool')
  bind('setup-1',['sentinel',...stones])
  bind('setup-2',[...clocks,...visions,'perk-mausoleum','perk-gardens','perk-cellar','perk-forest-terrace'])
  bind('setup-shield',[...shield,'shield'])
  bind('setup-3','forest-gate pap','sequence')
  bind('weapons-1',[...silver,'silver-smelter','silver-bullets'])
  bind('weapons-2',[...glyphs,'folly'])
  bind('weapons-3','processing bookcase theory')
  bind('weapons-4','lamps')
  bind('weapons-5','coffin')
  bind('weapons-6','area-forest area-koshka area-titan area-junction area-clearing')
  bind('weapons-7','processing annihilator','sequence')
  bind('telescope-1',stones)
  bind('telescope-2','rod atlas','sequence')
  bind('telescope-3',zodiac)
  bind('telescope-4','dial')
  bind('telescope-5','crank electric telescope','sequence')
  bind('telescope-6','electric')
  bind('knights-1','library-trap')
  bind('knights-2',fires.slice(0,4),'sequence')
  bind('knights-3',fires.slice(4),'sequence')
  bind('knights-4',[...knights,'area-junction'])
  bind('knights-5','area-clearing')
  bind('effigy-1',[...birches,'effigy'])
  bind('effigy-2','grave effigy','sequence')
  bind('effigy-3','area-entrance area-cellar area-bedrooms area-dining effigy')
  bind('effigy-4','effigy')
  bind('boss-1','boss')
  bind('boss-2 boss-3','statue-0 statue-1 statue-2 trap-square')
  bind('boss-wave','area-ruins')
  bind('stake-read','trees')
  bind('stake-shoot',stonesGarden)
  bind('stake-craft','wall-bowie-knife trees branch stake-bench','sequence')
  bind('impaler-candles',[...candles,'tomb'])
  bind('impaler-ghost','area-entrance area-bedrooms area-music area-billiards area-lab area-dining area-east-stairs area-mausoleum')
  bind('impaler-jewelry','area-mausoleum')
  bind('impaler-crypt','via-mausoleum-crypt impaler')
  bind('night-music',song)
  bind('night-pool','pool barrels')
  bind('night-books','area-east-balcony area-west-balcony')
  run('West spawn to power','spawn-west area-tea shield sentinel','Follow the west railing and remember the shield bench on the way to the artifact.')
  run('East spawn to power','spawn-east area-east-balcony area-music sentinel','Turn past the Saug toward the music room to meet the west team.')
  run('Three stones and the forest','sentinel area-bed-hall area-cellar area-library forest-gate pap','Search each wing for its glowing vase. Finish each vision before going to the forest.')
  run('Silver bullets','silver-smelter silver-bullets','After gathering the six ingredients, melt the silver underneath the stairs and craft the ammunition in the Library.')
  for(let i=0;i<3;i++) run('Blue fire · run '+(i+1),['library-trap',...fires.slice(i*4,i*4+4)],'Light the shield and bash the four fireplaces in this order. Start back at the trap for the next run.')
  run('Telescope finale','dial crank electric telescope electric','Submit the three signs, lock the roof, charge your shield downstairs, strike the telescope and return for the lockdown.')
  a.reverseNotes({
    'bridge-east-gallery':'Follow the Strife side to the bridge.',
    'grand-0 grand-1':'Take the curved staircase up to the artifact.',
    'dining-east-stairs':'Follow the stairs down past Swordfish to Dining Room.',
    'study-path':'From the fountain follow the path back to the door into Study.',
    'path-knife-path':'Leave the Stake Knife bench by the lower path.',
    'grave-stairs-0 grave-stairs-1':'Come down the side steps from the Mausoleum.',
    'mausoleum-crypt':'Return through the opening of the tomb.',
    'dining-terrace':'Leave the terrace through the door beside the curtains.',
    'terrace-gardens':'Take the path back to the greenhouse entrance.',
    'lab-dome':'Go down the center stairs from the telescope to the laboratory.',
    'forest-left forest-right':'Walk through the trees toward the barrier at the mansion end.',
  })
  a.set('Ballistic Shield','base-* window-* gun-* shield')
  a.set('Vision vases','purple-0 purple-1 purple-2 green-0 green-1 green-2 blue-0 blue-1')
  a.set('Clocks & ghost visions','vision-* clock-*')
  a.set('Silver bullets','candlestick-* vase-* plate-* guano-* charcoal-* sulfur-* silver-*')
  a.set('Alistair’s Folly','green-glyph-* blue-glyph-* red-glyph-* yellow-glyph-* folly bookcase')
  a.set('Zodiac signs & telescope','zodiac-* dial crank telescope')
  a.set('Blue fires & knights','fire-* knight-*')
  a.set('Effigy','birch-* effigy grave')
  a.set('Stake Knife','stone-* trees branch stake-bench')
  a.set('Savage Impaler','candle-* tomb impaler')
  a.set('Mystery coins','coin-*')
  a.set('Ruins & werewolf trap','boss statue-* trap-square')
  return a.finish()
}
