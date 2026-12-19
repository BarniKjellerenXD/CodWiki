import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, wall } from './draw.mjs'
import { tagRiddleLocations } from '../../../app/utils/bo4AlphaTag.mjs'

export default function tag(guide) {
  const a=atlas(guide,{
    start:'docks',width:1400,height:1070,theme:'ice',
    orientation:'Ship above Docks  ·  Bow left  ·  Facility uphill',
    note:'Start at Docks facing the ship. The tower and upper decks are separated by height. Follow the beam to the active machine. Getting up to the facility requires the Zipline Handle. Dashed orange barriers take dynamite.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  const doors=a.cite('PlayStationTrophies · Going Green and Lifeline','https://www.playstationtrophies.org/forum/topic/313050-call-of-duty-black-ops-4-tag-der-toten-trophy-guide-and-roadmap/')
  const manual=a.cite('MMMrKennedy · Tag der Toten','https://mmmrkennedy.com/games/BO4/tag_der_toten/tag_der_toten_guide')
  const guns=a.cite('ZFRR · Wall buys and Mystery Box','https://zfrr.me/hub/tag-der-toten-weapons/')
  a.cite('BO4 atwiki · Weapons and furnace shortcut','https://w.atwiki.jp/cod_bo4/pages/46.html')
  const explosion={requires:'Dynamite Bomb',source:doors}
  const gate={requires:'Door purchase'}
  const ice=(x,y,s,angle=0)=>group(x,y,angle,path(`M0 0l${s} ${s/3}l${-s/2} ${s/2}l${-s/2} -3Z`,'#9dc4d3','#bbdae3',2),.68)
  const boat=(x,y,angle=0)=>group(x,y,angle,path('M0 -47Q39 0 20 46H-20Q-39 0 0 -47Z','#3e3733','#e8ba87',3)+block(-22,4,44,8)+block(-20,24,40,7))
  level('shore','Coast & hull','Docks is at the bottom. Climb through Boathouse for the tower, or swim the channel between Lagoon and Lighthouse Cove. Cargo Hold and Artifact Storage are below the ship’s main deck.')
  room('docks','Docks',522,919,'M354 827H596V795H703V969H640V1032H384V969H315V892H354Z','Start on the high ledge. The power switch stands out on the pier. Open Boathouse for the dry route to the Lighthouse.',11,{tone:'wood',aliases:'spawn start pier'})
  room('boat','Boathouse',838,888,'M760 800H1002V970H760Z','Follow the MOG 12 wall past the barrels to the back doorway and the stairs to the Annex.',54,{tone:'wood',aliases:'boat house'})
  room('annex','Lighthouse Annex',816,695,'M726 610H912V769H768L726 735Z','The slide drops to Ice Grotto. Walk straight ahead to the foot of the spiral stairs.',65,{short:'Annex',tone:'ash'})
  room('crevasse','Frozen Crevasse',183,742,'M56 676L120 622L240 640L276 718L267 763L305 846L222 886L125 837L75 758Z','Go between the ice walls beside Docks. Climb toward Lagoon for Brew.',189,{short:'Crevasse'})
  room('grotto','Ice Grotto',438,684,'M325 625L431 582L553 588L625 637L650 719L538 770L401 763L323 709Z','The slide from the Annex ends here. Leave through shallow water to Lagoon or through the barrier to Docks.',170,{tone:'water',aliases:'cave slide'})
  room('lagoon','Lagoon',209,476,'M45 388L150 331L196 366L336 357L400 426L367 513L282 568L235 597L100 579L33 491Z','Look for Brew by the ice. Dive through the submerged arch to the Cove. The red X on the other side opens toward Sunken Path.',177,{tone:'water'})
  room('tunnel','Underwater passage',454,422,'M391 373L456 319L534 340L573 416L525 482L431 462Z','Swim under the ice between Lagoon and Lighthouse Cove. Surface at the far end before you freeze.',417,{short:'Swim',tone:'water',aliases:'where lungs close tunnel'})
  room('cove','Lighthouse Cove',685,390,'M591 313L713 269L817 302L908 336V419L849 436L784 411L701 505L611 462L589 416Z','Cross the water toward the split hull for Cargo Hold. Climb the steps to the lighthouse or go through the lower station door.',296,{tone:'water',short:'Cove'})
  room('one','Lighthouse Level 1',820,512,ellipse(820,512,87,85),'The spiral starts beside the possible Mystery Box. Use the outside door for the Cove or go through the Annex to Boathouse.',78,{short:'Level 1',tone:'ash',aliases:'lighthouse base ground floor tower'})
  room('station','Lighthouse Station',1029,550,'M942 456H1122V626H1042V697H941Z','Workbench and fuse box level. The door toward the water leads to Lighthouse Cove. Use the stairs up to the balcony for the Approach.',280,{tone:'wood',short:'Station',aliases:'base ground floor shard door'})
  room('approach','Lighthouse Approach',1249,589,'M1174 492L1285 486L1361 543L1343 660L1264 709L1155 649Z','The glowing blue rock is inside the ice cave with the MX9. The Beach exit is at the far end.',315,{short:'Approach',aliases:'blue cave tunnel'})
  room('beach','Beach',1222,297,'M1053 237L1122 161L1286 174L1371 279L1335 420L1202 451L1115 404L1082 337H977V281Z','At the water turn toward the ship’s stairs for Gangway. Follow the shore around to Hidden Path or enter the blue cave for Lighthouse Approach.',348,{tone:'sand'})
  room('hidden','Hidden Path',964,132,'M825 126L874 75L988 72L1096 99L1060 189L955 214L874 189Z','Go past the fire and the Maddox outline. This narrow shore links the Beach water to Cargo Hold.',451,{tone:'ash'})
  room('cargo','Cargo Hold',635,154,'M454 52L738 53L795 91V229L706 222L624 266L458 230Z','Between the two catwalks is flooded flooring. Go up to Main Deck or through the side door to the red orb in Artifact Storage.',477,{tone:'steel',aliases:'hull hold'})
  room('artifact','Artifact Storage',285,137,'M160 110L219 46H413V229H237L160 189Z','Install the four dials by the Apothicon Blood. The narrow upstairs exit is by Cola. Shoot the pipe over the fire to reach Sunken Path.',518,{tone:'rust',aliases:'artefact apothicon blood room'})
  room('sunken','Sunken Path',125,277,'M37 150L122 121V219L240 262L207 330L119 311L61 342L36 278Z','The campfire and one roaming Pack-a-Punch site sit between the ship and Lagoon. Shooting the pipe from Artifact Storage opens the way without explosives.',[11,152],{tone:'water',short:'Sunken Path'})
  way('docks','boat',[652,894,794,894],'Open the Boathouse door beside the wall weapon.')
  way('docks','crevasse',[384,905,275,830],'Clear the debris on the Crevasse side.')
  way('docks','grotto',[494,853,490,743],'Open the direct path to the ice slide exit.',{source:doors})
  way('boat','annex',[870,836,856,757],'Follow the stairs by the barrels.')
  way('annex','one',[824,649,824,565])
  link('annex','grotto','drop',[747,674],[608,670],'Slide down to the water. Return via Docks and Boathouse.',166,{oneWay:true,title:'Ice slide'})
  way('crevasse','lagoon',[171,645,176,556],'Cross the icy ledges at the edge of Lagoon.')
  way('grotto','lagoon',[409,622,341,508],'Wade between the slide and Brew.')
  way('lagoon','tunnel',[341,422,430,412],'Dive beneath the rocks.')
  way('tunnel','cove',[520,405,637,392],'Swim under the ice to the other side.',{source:419})
  way('cove','one',[729,421,783,493],'Use the steps beside the lighthouse wall.')
  way('cove','station',[864,379,996,487],'Open the ground-floor station door.')
  way('cove','beach',[819,361,938,307,1104,307],'Blast the red X on the coast with dynamite.',{...explosion,gate:[948,307,90]})
  way('approach','beach',[1245,514,1242,396],'Open the end of the blue cave.')
  way('beach','hidden',[1116,250,1033,156],'Skirt the edge of the water toward the fire.',{source:453})
  way('hidden','cargo',[858,138,747,138],'Open the door by the burning generator.')
  way('cargo','cove',[697,206,696,339],'Take the flooded opening below Main Deck.',{source:438})
  way('cargo','artifact',[493,145,352,145],'Open the hatches next to the flooded walkway.',{source:512})
  way('artifact','sunken',[213,167,117,184,99,222],'Shoot the pipe above the fire to extinguish it.',{source:[11,146],requires:'Shoot the water pipe'})
  way('sunken','lagoon',[137,293,132,395],'Open the red X by the water with dynamite.',{...explosion,gate:[135,339,0]})
  detail(ghost('M130 105L234 20H752L815 52V243H243L130 202Z')+ghost('M692 1014L692 758L1017 748V995H742Z'),true)
  detail(boat(567,884,21)+boat(376,907,190)+grate(427,977,116,30)+posts([362,676],[853,951],8)+crate(593,970,27)+crate(632,825,26))
  detail(block(788,821,42,29)+disc(944,846,15)+disc(945,880,15)+wall('M899 965V911H864')+steps(865,806,36,58)+steps(822,545,36,39,55)+disc(819,512,18))
  detail(grate(956,602,40,56)+block(993,477,103,22)+crate(943,518,31)+block(747,719,35,17))
  detail(wall('M492 108H694M509 186H699')+posts([479,702],[106,186],6)+grate(535,115,85,59)+crate(753,171,24)+disc(260,90,30,'#7d3734')+posts([356,385],[201],9)+block(241,197,74,16))
  detail(boat(1311,327,-35)+crate(1248,197,34)+crate(1201,205,29,5)+disc(1092,303,16)+grate(882,100,49,28)+disc(91,265,17,'#b87539'))
  detail([[64,424,52],[174,528,48,30],[335,437,46],[366,652,68],[502,712,43],[94,700,35],[212,781,56],[295,445,41],[671,438,36],[610,341,48],[1274,526,74,27],[1168,592,45],[1258,650,34],[510,367,44,45]].map(p=>ice(...p)).join(''))

  const secret=a.cite('MysteryHQ · The Secret','https://www.youtube.com/watch?v=Nury6M_KDrg')
  a.cite('Cod Zombie Guides · Island boat','https://www.codzombieguides.com/tag-der-toten')
  const returnRide=a.cite('RelaxingSky · Secret boat to Lighthouse Station','https://www.youtube.com/watch?v=oURWY9-qAsA')
  room('floe','Secret iceberg',1133,820,'M1049 808L1111 741L1212 767L1217 834L1152 880L1066 859Z','The special launch from Outer Walkway ends here. Enter the ice tunnel and keep swimming.',secret+'&t=39s',{aliases:'secret island launch',short:'Secret ice'})
  room('secret','The Secret',1242,972,'M1092 962L1167 923L1224 925L1264 869L1361 886V1018L1250 1046L1115 1027Z','Surface to see the red planet. Use the boat at the pier to return to the outdoor platform at Lighthouse Station.',secret+'&t=52s',{tone:'sand',aliases:'mars phobos island pier'})
  way('floe','secret',[1184,818,1253,843,1282,921],'Swim through the long underwater tunnel. Bring a way to recover health or use Specialist armor.',{source:secret+'&t=42s',oneWay:true})
  detail(boat(1326,954,5)+ice(1097,787,60)+block(1269,938,27,78))
  pin('boat-return','fast-travel','secret',1317,961,'Return boat','Interact beside the boat on the pier. After the white flash you land on the platform at Lighthouse Station between the stairs and the blue cave.',returnRide+'&t=224s',{linkId:'secret-balcony'})

  level('tower','Lighthouse','Read the three landings from bottom to top. Level 1 and the ground floor of Lighthouse Station are on Coast & hull.',{width:930,height:1050})
  room('two','Lighthouse Level 2',266,842,ellipse(266,842,174,154),'At the painted 2 turn out through the door into Lighthouse Station. Continue around the central pole to reach Level 3.',91,{tone:'wood',aliases:'second floor tower',short:'Level 2'})
  room('three','Lighthouse Level 3',266,503,ellipse(266,503,165,146),'The upper landing has a metal walkway to the station. Check the railing below the final spiral and the central pole.',101,{tone:'wood',aliases:'third floor tower',short:'Level 3'})
  room('four','Lighthouse Level 4',267,181,ellipse(267,181,168,141),'Wait for the Hermit to lower his platform. The reward crates and jars are here. Check the cable destinations on the balcony before leaving.',115,{tone:'gold',aliases:'top fourth floor tower hermit',short:'Level 4'})
  room('balcony','Lighthouse Station · balcony',677,821,'M495 694H834V976H672V934H495Z','Use the exterior stairs between the two tower doors. The stairs on the shore side lead toward the ice cave.',244,{short:'Station balcony',tone:'steel',aliases:'lighthouse station upper railing generator'})
  room('landing','Lighthouse Station · high landing',685,503,'M497 454H603V364H767V438H856V617H497Z','The metal stairs beyond the Level 3 door run down to the Level 2 balcony. Keep to the railing when carrying jars.',140,{short:'High landing',tone:'steel',aliases:'upper lighthouse station'})
  link('one','two','stairs',[782,540],[182,927],'Use the lower spiral staircase beside the box.',90)
  link('two','three','stairs',[272,742],[272,605],'Follow the spiral between the painted 2 and 3.',98)
  link('three','four','stairs',[274,400],[274,280],'Open the way to the top floor and the Hermit.',110,gate)
  way('two','balcony',[390,833,544,833],'Use the door by the painted 2.',{source:238})
  way('three','landing',[384,505,554,505],'Use the metal door on Level 3.',{source:136})
  link('landing','balcony','stairs',[720,578],[720,734],'Take the exterior metal stairs between the two landings.',262)
  link('station','balcony','stairs',[1082,579],[577,898],'Follow the stairs by the lower station room.',308)
  link('balcony','station','drop',[655,775],[991,568],'Drop through the opening in the floor to the workshop.',242,{oneWay:true})
  link('balcony','approach','stairs',[792,885],[1191,598],'Take the outside steps beside the blue cave.',255)
  for(const y of [181,503,842]) detail(disc(267,y,32)+repeat(10,i=>group(267,y,-120+i*15,path('M0 -47V-99','none','#f7eac9',3))))
  detail(block(167,108,64,37)+crate(339,143,40)+crate(360,197,35)+block(145,448,64,33)+block(134,804,31,85)+grate(581,727,93,77))
  detail(wall('M542 717H670M616 392V454H712M833 556H798V462')+posts([526,784],[589,916],9)+crate(780,752,36)+crate(639,402,41))
  level('ship','Ship decks','The lower row runs from Forecastle to Stern. The two upper insets show Navigation and the roof with the Bridge. Cargo Hold and Artifact Storage are on Coast & hull.',{height:950})
  room('fore','Forecastle',207,709,'M34 686L101 605L297 549L376 564V868L287 891L102 817Z','Loop around the containers at the bow. Look for the soup pot and crank. The low door leads back downstairs to Cola.',580,{tone:'steel',aliases:'bow forecastle fo’c’sle'})
  room('main','Main Deck',514,727,'M407 564L570 555L660 584L683 687L633 722L681 816L627 874H402Z','Find the hand crank box between Forecastle and the broken end of the ship. Go down the stairs to Cargo Hold or use the narrow bridge to Gangway.',573,{tone:'steel'})
  room('gangway','Gangway',891,799,'M735 580H1068V881H758V820L704 795L728 723L700 664H735ZM805 652V756H1010V652Z','The two outer rails lead past the kitchen toward Stern. Use the ship-side staircase to reach Beach or the inner stairs to Navigation.',623,{tone:'ash'})
  room('kitchen','Gangway · kitchen',903,704,rect(805,652,205,104),'Cut through the center below the Bridge. Look along the counters for broth and the offering.',632,{tone:'wood',short:'Kitchen',aliases:'mess cafeteria'})
  room('stern','Stern',1220,713,'M1101 581H1267L1352 640V813L1260 877H1101Z','Pass the small enclosure and crane to reach Soda. Check the outer rail and the sheltered area for the crank.',668,{tone:'steel',aliases:'aft rear'})
  room('navigation','Navigation',636,262,'M427 100H739L804 149V382L731 418H404V322H374V159Z','Circle the cabin via the outside rails. The flinger here uses a gearbox repaired at the top of the Lighthouse.',702,{tone:'steel',short:'Navigation'})
  room('sun','Sun Deck',1107,397,'M858 121H1244L1340 196V411H858ZM998 177V312H1236V177Z','Stand on the flinger with the whole team when the light points to the Iceberg. Look along the rail for the winch toward Beach.',750,{tone:'steel',short:'Sun Deck'})
  room('bridge','Bridge',1114,240,rect(998,177,238,135,5),'Open the wheelhouse at the top of the ship and flip the power switch by the windows.',734,{tone:'wood',aliases:'ship power wheelhouse'})
  room('iceberg','Iceberg',162,265,'M43 185L111 96L229 119L321 226L295 338L161 425L61 366Z','This isolated floe holds Golden Pack-a-Punch. The return is automatic. In the finale, stay in the bubble as it moves back onto the ship.',[12,1453],{aliases:'golden pack a punch island'})
  way('fore','main',[323,718,451,718],'Open the way around the shipping containers.',{source:576})
  way('main','gangway',[592,644,763,642,776,792],'Cross the narrow span between the broken halves of the ship.',{source:606})
  way('gangway','kitchen',[892,742],'Pass through the inner door under the Bridge.')
  way('gangway','stern',[1037,803,1153,803],'Take the outer rail past the kitchen.')
  way('sun','bridge',[1098,349,1098,275],'Use the door onto the Bridge.',{source:733})
  link('cargo','main','stairs',[502,77],[486,619],'Take the stairs up from the walkway above the flooded deck.',533)
  link('main','cargo','drop',[571,740],[583,166],'Drop over the rail to the hold. Use the hold stairs to return.',540,{oneWay:true})
  link('artifact','fore','stairs',[321,72],[339,794],'Open the hatch and follow the stairs by Cola.',555,gate)
  link('beach','gangway','stairs',[1186,219],[806,847],'Open the staircase between the water and the outside rail.',349,gate)
  link('gangway','navigation','stairs',[1029,595],[716,379],'Take the stairs outside the kitchen toward the upper cabin.',691,gate)
  link('navigation','sun','stairs',[731,144],[909,367],'Take the short stairs to the upper rail outside the Bridge.',724)
  detail(ghost('M17 681L82 586L303 527L645 539L680 562L709 546H1281L1382 628V833L1285 916H733L699 885L313 915L94 848L17 746Z'),true)
  detail(block(124,621,105,47,-12)+block(166,776,117,42,14)+crate(287,598,45)+disc(119,717,21)+disc(267,729,18)+grate(493,674,83,119)+wall('M475 671H599V765M778 617H991'))
  detail(block(881,689,68,23)+block(973,665,18,50)+crate(969,835,36)+wall('M1143 737V657H1217V685M1226 778H1161V756')+disc(1300,750,34)+block(1272,604,23,114,38))
  detail(wall('M492 292V178H641M679 178H715V309H592M495 311H542')+block(510,194,75,28)+block(679,218,21,54)+grate(413,212,58,118)+block(1031,195,92,21)+disc(1197,221,17)+grate(1262,213,56,108)+posts([987,1266],[145,371],8))
  detail(ice(93,174,60,15)+ice(235,206,69)+ice(121,310,67)+disc(174,230,30,'#9a6924'))

  level('facility','Facility','From Security Lobby, the route on the left runs past the conveyor. The route on the right runs past Tonic. Both open onto the catwalk above Human Infusion.',{width:1160,height:1010})
  room('entrance','Facility Entrance',300,836,'M81 742H236V716H423V758H538V922L472 970H106L53 915V791Z','Arrive on the cable from the Lighthouse. Go up the steps to the red doorway or clear the outside barrier for the flinger.',[11,327],{tone:'steel',short:'Entrance',aliases:'mountain research upper base'})
  room('lobby','Security Lobby',351,588,rect(189,498,353,193),'Process keycards beside the reception desk. Facing inward, take the left door for Geological Processing and the right door for Decontamination.',[11,332],{tone:'ash',short:'Lobby'})
  room('geo','Geological Processing',158,348,'M41 188H264V460H93L41 399Z','Check the conveyor for the offering and bulletin board for the safe. The back door opens to Upper Catwalk.',[11,338],{tone:'slate',short:'Geology'})
  room('decon','Decontamination',687,595,'M585 481H809V706H585Z','Tonic and the freezing trap are at the foot of the stairs. The far doorway looks across the rail into Human Infusion.',[12,224],{tone:'moss',short:'Decon',aliases:'tonic showers decontamination room'})
  room('catwalk','Upper Catwalk',535,379,'M288 226H385V100H757V282H823V438H288ZM398 158V310H691V158Z','Follow the metal paths overlooking the machine. One flight leads down into the chamber. Another leads up to Specimen Storage.',[12,881],{tone:'rust',short:'Catwalk'})
  room('infusion','Human Infusion',548,234,rect(398,158,293,152),'Below the catwalk, go to the power switch, the twin soapstone sockets and the vault doors.',[12,872],{tone:'steel',aliases:'laboratory power generator machine'})
  room('vault','Human Infusion · vault',540,68,rect(438,23,211,66),'Install the two processed keycards and survive the defense. Enter to collect Samantha’s Music Box.','equipment-music',{tone:'gold',short:'Vault',aliases:'samantha defense music box'})
  room('specimen','Specimen Storage',977,235,'M842 71H1081L1114 112V386H862V286H810V133H842Z','Climb the catwalk stairs into the room with blue canisters, cells, a bulletin board and a workbench. Leave through the exterior door to Loading Platform.',[12,234],{tone:'slate',short:'Specimens',aliases:'cells specimens storage'})
  room('platform','Loading Platform',992,554,'M877 430H1112V636L1036 719L854 676V543Z','The puppet targets and tower battery are outside Specimen Storage. A downhill zipline heads to Docks.',[12,1195],{tone:'steel',short:'Platform'})
  room('outer','Outer Walkway',812,858,'M589 774H872V736H1065V912L1025 956H615Z','Clear the red X by Facility Entrance. Use the repaired flinger to break open the three Heat Pack crates.',[11,126],{tone:'steel',aliases:'outside facility flinger'})
  way('entrance','lobby',[335,775,335,650],'Take the short stairs through the red-framed entrance.')
  way('lobby','geo',[250,546,168,450],'Open the door on the conveyor side of the desk.')
  way('lobby','decon',[510,589,625,589],'Use the door and short stairs on the Tonic side.')
  way('geo','catwalk',[214,287,350,287,350,380],'Exit the conveyor room onto the rail.',{source:[11,340]})
  way('decon','catwalk',[684,515,684,379],'Use the passage through the freezing trap.',{source:[12,225]})
  link('catwalk','infusion','stairs',[544,340],[544,275],'Open the central stairway to the lower chamber.',[12,875],gate)
  link('catwalk','specimen','stairs',[780,325],[884,322],'Take the stairs near the Titan wall outline.',[11,349],gate)
  link('infusion','vault','passage',[539,176],[539,71],'Insert both processed cards beside the vault and finish the defense.','equipment-music',{requires:'Two keycards and a completed defense',title:'Vault door'})
  way('specimen','platform',[982,330,982,478],'Walk out of the canister room to the exterior platform.',{source:[12,230]})
  way('entrance','outer',[487,855,661,855],'Use dynamite on the red X to reach the outside launch pad.',{...explosion,gate:[563,855,90],essential:true})
  way('outer','platform',[941,838,962,635],'Follow the outside rail past the flinger once the mountain barricade is clear.',{source:doors,requires:'Mountain barricade cleared'})
  detail(wall('M218 542H350V571M404 542H512')+block(278,568,86,24)+grate(81,245,76,132)+disc(116,398,22)+steps(336,739,46,52)+steps(586,589,27,36,90))
  detail(wall('M641 497V567M676 499V554M716 500V567')+block(630,647,129,29)+posts([668,747],[585],9))
  detail(posts([455,635],[201,270],16)+disc(551,235,32,'#344f50')+block(500,221,102,24)+grate(403,113,106,21)+grate(571,113,120,21))
  detail(wall('M902 135V230H860M1013 98V181H1098M938 307H1082V347')+posts([998,1034,1070],[253,286],12)+block(925,115,49,29)+grate(741,803,128,90)+disc(1044,549,36)+disc(144,862,31)+crate(885,575,45)+crate(969,607,43,14))
  // Lifeline counts the two Docks directions separately. A return cable
  // from the mountain is necessary even when optional shortcuts are off.
  const cable={oneWay:true,requires:'Zipline Handle'}
  link('docks','four','zipline',[652,843],[161,239],'Use the cable by the pier. Climbing from Docks requires the handle.',doors,{...cable,key:'docks-up'})
  link('four','docks','zipline',[161,239],[652,843],'Ride down from the balcony to the starting pier.',[9,591],{oneWay:true,key:'docks-down'})
  link('four','cargo','zipline',[347,108],[731,189],'Turn the Forecastle crank at Main Deck first. The line ends in the hold.',[12,479],{oneWay:true,requires:'Main Deck winch'})
  link('fore','four','zipline',[162,617],[307,85],'Take the uphill line near the containers.',doors,cable)
  link('four','entrance','zipline',[218,67],[194,892],'Turn both winches and take the handle from the Hermit. Ride uphill to the mountain facility.',[10,81],{...cable,essential:true})
  link('platform','docks','zipline',[1044,661],[489,865],'Use the descending line outside Specimen Storage.',doors,{oneWay:true,essential:true})
  link('entrance','stern','zipline',[488,906],[1291,786],'Take the downhill line outside the red doors to the back of the ship.',doors,{oneWay:true,essential:true})
  link('cove','sun','zipline',[864,392],[980,352],'Look by the station steps on the Cove side for the line to the ship.',doors,cable)
  link('sun','beach','zipline',[1193,359],[1233,371],'Turn the Stern crank at the Sun Deck winch to line up the cable.',[10,57],{oneWay:true,requires:'Sun Deck winch'})
  link('navigation','balcony','launch',[435,272],[686,811],'Return the repaired gearbox. Stand on the pad for a launch toward the station stairs.',[12,586],{oneWay:true,requires:'Repaired gearbox',title:'Flinger'})
  for(const [i,r,spot,color,side] of [
    [0,'crevasse',[158,827],'Red','Left'],[1,'lagoon',[274,470],'Green','Center'],[2,'cove',[652,342],'Blue','Right'],
  ]) link('outer',r,'launch',[754+50*i,857],spot,`${side} position, ${color.toLowerCase()} light. Land on the crate to expose the Heat Pack part.`,'optional-heat',{oneWay:true,requires:'Repaired gearbox',title:side+' flinger'})
  link('secret','balcony','ride',[1317,961],[747,863],'Interact at the pier to return to the Lighthouse Station platform below the high landing. Look for the blue cave beside the stairs.',returnRide+'&t=224s',{oneWay:true,essential:true,noPin:true,title:'Return boat'})
  link('outer','floe','launch',[852,809],[1111,795],'Use the repaired flinger. Crouch at the rear corner and spin as you launch. This special attempt can miss.',secret+'&t=25s',{oneWay:true,essential:true,destinationOnly:['floe','secret'],requires:'Special launch',title:'Secret launch'})
  link('sun','iceberg','launch',[1291,274],[244,296],'Wait for the beam on the Iceberg and get everyone onto the pad together.',[12,1442],{oneWay:true,essential:true,destinationOnly:true,requires:'All three power switches and the beam',title:'Golden flinger'})
  link('iceberg','fore','launch',[106,289],[249,658],'Wait for the automatic return. During the finale, move with the bubble.',[12,1497],{oneWay:true,essential:true,title:'Automatic return'})

  pin('spawn','spawn-area','docks',486,998,'Starting ledge','Drop toward the piers to reach the first power switch.',11)
  pack('power-switch',[
    ['power-docks','docks',553,863,'Docks power','On the pier just ahead of spawn, beside the small A bell.',28],
    ['power-ship','bridge',1173,265,'Ship power','Inside the Bridge, above Navigation.',735],
    ['power-mountain','infusion',661,211,'Facility power','Go down from Upper Catwalk and flip the switch in the machine room.','setup-cranks'],
  ])
  const pap=['beach','lagoon','sunken','boat'].map((r,i)=>pin('pap-'+r,'pack-a-punch',r,...[[1298,393],[97,467],[70,198],[967,924]][i],'Pack-a-Punch · '+['Beach','Lagoon','Sunken Path','Boathouse'][i],'Give the blue rock to the Hermit. Follow the beam to see which of the four sites is active.','finale-2','candidate'))
  pin('pap-gold','pack-a-punch','iceberg',164,221,'Golden Pack-a-Punch','Ride the Sun Deck flinger together when the beam lights the offshore ice.',[12,1454],'conditional')
  a.perks([['Brew','lagoon',282,529,178],['Cola','artifact',360,183,[9,952]],['Soda','stern',1322,706],['Tonic','decon',757,657]],doors)
  a.boxes([['one',860,484,84],['cargo',530,204],['crevasse',107,685],['fore',267,832,582],['navigation',594,217,702],['beach',1128,349],['station',1019,483],['infusion',442,268]],guns)
  a.wall([
    ['Strife','docks',355,932,[9,376]],['Essex Model 07','docks',641,932,[9,366]],['RK 7 Garrison','annex',882,659,[9,426]],['Saug 9mm','lagoon',307,387,[9,452]],
    ['Escargot','cove',610,388,[9,474]],['MOG 12','boat',793,936,53],['Spitfire','cargo',461,146,[9,864]],['Swordfish','two',130,832,[9,502]],
    ['Mozu','station',959,596],['MX9','approach',1320,566,[9,636]],['GKS','sunken',94,162],['M1897 Trebuchet','main',605,831],['Maddox RFB','hidden',1013,113,450],
    ['KN-57','gangway',956,609,[9,722]],['M1927','beach',1131,236,[9,664]],['ICR-7','beach',1297,253,[9,680]],['VAPR-XKG','four',364,210,[9,572]],
    ['Auger DMR','fore',141,772,[9,824]],['Bowie Knife','stern',1166,625],['Titan','catwalk',735,407,[11,348]],['Koshka','lobby',226,561,[11,331]],
  ],guns)
  pack('workbench',[
    ['bench-station','station',973,659,'Station workbench','Combine the three Riot Shield parts or the three Heat Pack parts here.',[9,518]],
    ['bench-specimen','specimen',1041,122,'Specimen Storage workbench','Build the Riot Shield or Heat Pack by the outside exit.',[12,228]],
    ['bench-bomb','gangway',770,701,'Dynamite workbench','Use three distinct parts dropped by fire zombies killed with snowballs. Each bomb opens one barrier.','equipment-dynamite'],
  ])
  const totems=['beach','station','crevasse','fore','specimen'].map((r,i)=>pin('totem-'+r,'challenge-starter',r,...[[1266,206],[1092,499],[222,695],[85,708],[898,204]][i],['Beach','Lighthouse Station','Frozen Crevasse','Forecastle','Specimen Storage'][i]+' totem','Meet the Hermit, activate this totem and finish three tasks. Claim each reward before starting the next.','totems-intro','conditional'))
  const paid=[
    ['docks',687,895,'Boathouse'],['docks',365,887,'Frozen Crevasse'],['docks',481,844,'Ice Grotto'],['cove',738,438,'Lighthouse Level 1'],
    ['two',410,837,'Lighthouse Station'],['three',257,378,'Lighthouse Level 4'],['station',982,479,'Lighthouse Cove'],['three',401,510,'Lighthouse Station'],
    ['approach',1243,512,'Beach'],['beach',1164,203,'Gangway'],['gangway',1055,809,'Stern'],['gangway',1023,625,'Navigation'],['sun',1110,330,'Bridge'],
    ['gangway',748,627,'Main Deck'],['main',431,718,'Forecastle'],['fore',311,768,'Artifact Storage'],['artifact',394,145,'Cargo Hold'],['cargo',689,213,'Lighthouse Cove'],
    ['cargo',773,141,'Hidden Path'],['lobby',209,506,'Geological Processing'],['lobby',517,590,'Decontamination'],['catwalk',508,353,'Human Infusion'],['catwalk',792,370,'Specimen Storage'],
  ]
  paid.forEach(([r,x,y,target],i)=>pin('door-'+(i+1),'door-buy',r,x,y,'Open to '+target,`Point barrier ${i+1} of 23 for Going Green. Leave power off for this challenge.`,doors))
  pack('door-buy',[
    ['blast-lagoon','lagoon',139,367,'Dynamite · Sunken Path','The red X on the Lagoon side. From Artifact Storage you can instead shoot the pipe above the fire.',[11,89],'conditional'],
    ['blast-cove','cove',885,348,'Dynamite · Beach','Break the ice wall on the coast between the Cove and Beach.',[11,54],'conditional'],
    ['blast-facility','entrance',517,848,'Dynamite · Outer Walkway','From the mountain cable, turn toward the barricade instead of entering the lab.',[11,122],'conditional'],
  ])
  const possibilities=(key,label,type,ref,rows)=>rows.map(([r,x,y,hint],i)=>
    pin(`${key}-${i+1}`,type,r,x,y,`${label} · ${i+1}`,hint,ref,'candidate'))
  const shield=[
    ...possibilities('rim','Shield · Docks','buildable-part','setup-shield',[
      ['docks',399,857,'Check beside the pump.'],['docks',581,914,'Inspect the boat on the pier.'],['docks',604,971,'Search the stack of pallets.']]),
    ...possibilities('plate','Shield · ice','buildable-part','setup-shield',[
      ['crevasse',138,697,'Check against the rock on the icy path.'],['crevasse',239,797,'Check the crate between the cliffs.'],['lagoon',110,414,'Look to the right of the Pack-a-Punch ice.']]),
    ...possibilities('visor','Shield · tower','buildable-part','setup-shield',[
      ['one',783,459,'Look by the barricade beside the Cove door.'],['two',339,915,'Between the painted number 2 and the zombie window.'],['three',350,418,'Leaning on the railing below the final stairs.']]),
  ]
  const crankA=possibilities('stern-crank','Stern crank','buildable-part',[10,15],[
    ['stern',1194,698,'Check by the yellow barrel inside the enclosure.'],['stern',1267,691,'Look beside the sandbags near Soda.'],['stern',1219,604,'Check the snow beside the Bowie Knife wall.']])
  const crankB=possibilities('fore-crank','Forecastle crank','buildable-part',[10,28],[
    ['fore',205,831,'Look by the red crate left of the box site.'],['fore',119,742,'Check by the Auger wall outline.'],['fore',208,615,'Check the generator close to the zipline.']])
  const cards=[
    ...possibilities('key-decon','Keycard · Decontamination','key',[12,201],[
      ['decon',622,550,'Inspect the dryer at the foot of the staircase.'],['decon',715,612,'Search the eye wash in front of Tonic.'],['decon',679,665,'Look in the sink to the left of Tonic.']]),
    ...possibilities('key-specimen','Keycard · Specimen Storage','key',[12,235],[
      ['specimen',1030,269,'Inspect the canister rack.'],['specimen',876,122,'Look in the post boxes.'],['specimen',1055,342,'Check the toilet in the cell.']]),
  ]
  const icicles=possibilities('icicle','Special icicle','quest-item','equipment-waffe',[
    ['beach',1267,418,'Look up over the cave entrance.'],['landing',660,440,'Look at the broken railing high on the lighthouse.'],['cove',783,394,'Aim above the stairs beside the lighthouse.']])
  const soup=[
    ...possibilities('meat','Soup meat','quest-item','totems-forecastle',[
      ['boat',817,936,'Crab trap near the MOG 12.'],['boat',895,824,'Radiator by the stairs to the Annex.'],['boat',923,898,'Stove beside the zombie window.']]),
    ...possibilities('veg','Soup vegetable','quest-item','totems-forecastle',[
      ['beach',1241,219,'Look on the barrel near the challenge totem.'],['beach',1138,389,'Check the bush next to the water.'],['beach',1103,257,'Inspect the wheelbarrow left of the M1927.']]),
    ...possibilities('stock','Soup broth','quest-item','totems-forecastle',[
      ['kitchen',829,693,'Inspect the red booth seat.'],['kitchen',917,695,'Check the center island.'],['kitchen',973,735,'Look along the bar.']]),
  ]
  const riddles=[
    ['one',869,505],['main',476,834],['fore',122,695],['fore',181,630],['kitchen',887,685],
    ['geo',95,275],['cargo',557,144],['grotto',593,632],['decon',780,524],['sunken',92,291],
    ['four',352,248],['lobby',395,539],['docks',660,871],['tunnel',488,383],['specimen',985,340],
    ['outer',867,906],['bridge',1066,215],['infusion',673,247],['hidden',912,111],['stern',1285,740],
    ['specimen',985,108],['grotto',439,605],['geo',61,321],['boat',945,818],
  ].map(([r,x,y],i)=>{
    const {kind,clue,location,action,aliases}=tagRiddleLocations[i]
    return pin('riddle-'+(i+1),'clue',r,x,y,kind+' · '+clue,location+'. '+action,i<20?'offerings-1':'offerings-2',{aliases,availability:'candidate'})
  })
  pin('rock','quest-item','approach',1284,634,'Glowing blue rock','Check the cave walls. Shoot or melee the glowing rock off the ice and take it to the Hermit.',[11,312],'candidate')
  pin('hermit','npc','four',209,129,'Hermit · dumbwaiter','Put the blue rock on the lowered platform. Return here for the handle, gearbox repairs, dials and other handoffs.',[12,96],{overview:true})
  pin('blood','orb','artifact',250,100,'Apothicon Blood','Listen here for riddles, then bring the Seal under the red orb for each ritual.','offerings-3')
  pin('campfire','ritual-site','sunken',97,254,'Seal campfire','Place the Seal and throw Samantha’s Music Box here after each orb ritual.',[12,1083])
  pin('music','weapon-crate','vault',568,59,'Samantha’s Music Box','Collect the music box after the two-keycard vault defense.',[12,298],'conditional')
  pin('shard','quest-item','station',977,537,'Elemental Shard','Behind the locked door by the fuse box. Charge the three generators first.','shard-generators','conditional')
  pin('device','quest-item','fore',241,710,'Agarthan Device','Watch the final Lighthouse event from the ship, then collect the device on the bow.',[12,1707],'conditional')
  pin('thunder','weapon-crate','four',358,164,'Thundergun crate','Earn all five totem rewards, then take the key from the Hermit.','optional-thunder','conditional')
  pin('waffe','weapon-crate','four',327,122,'Wunderwaffe DG-Scharfschütze','Return the charged item from Specimen Storage for the crate key.','equipment-waffe','conditional')
  pin('tundra','weapon-crate','cargo',734,96,'Tundra Gun','The fifth target unlocks this crate when the sequence is done in time.','optional-tundra','conditional')
  pack('quest-mechanism',[
    ['winch-sun','sun',1148,381,'Sun Deck winch','Install the crank from Stern. Rotate until the cable stops moving.',[10,57]],
    ['winch-main','main',613,604,'Main Deck winch','Install and fully turn the crank from Forecastle.',[10,46]],
    ['dials','artifact',326,206,'Four dial panels','Get the dials after two totems. Adjust each separately until a tone confirms it.',[12,493]],
    ['pipe','artifact',186,151,'Water pipe','Shoot above the flames to open Sunken Path.',[11,146]],
    ['reader','lobby',299,572,'Keycard reader','Use the machine beside the desk and retrieve both cards after processing.',[12,258]],
    ['panel','infusion',530,228,'Hot and cold sockets','Insert a hot and a frozen soapstone in the machine. Take the released fuse.',[12,1128]],
    ['fuse','station',1026,599,'Fuse box','Install the facility fuse beside the locked door.',[12,1160]],
    ['tower-in','entrance',149,787,'Entrance battery','Shoot the red battery above the tower with the Wunderwaffe.',[12,1186]],
    ['tower-out','platform',1074,498,'Platform battery','From outside Specimen Storage, shoot the red battery on the second tower.',[12,1195]],
    ['souppot','fore',326,651,'Soup pot','Add meat, a vegetable, broth and a snowball. Melt the special icicle here for a key.',586],
    ['safe','specimen',952,180,'Wunderwaffe safe','Use the melted icicle key. Charge the device with nearby kills.','equipment-waffe'],
    ['puppets','platform',925,474,'Puppet game','Near the doorway, start the game with a snowball. Complete three rounds.','totems-facility'],
    ['gear-ship','navigation',455,321,'Navigation gearbox','Bring the broken gearbox to the Hermit and fit his repaired part on the flinger.',[12,118]],
    ['gear-lab','outer',695,831,'Facility gearbox','Carry the broken gearbox to the Hermit. Return here to repair the flinger.','optional-heat'],
  ])
  const generators=pack('generator',[
    ['gen-station','balcony',611,733,'Shard generator · upper rail','Kill an electrified zombie beside the upper station railing.',[12,1234]],
    ['gen-approach','approach',1329,604,'Shard generator · cave','Kill an electrified zombie near the MX9 wall.',[12,1209]],
    ['gen-boat','boat',787,864,'Shard generator · Boathouse','Kill an electrified zombie beside the trap switch.',[12,1243]],
  ])
  pack('trap',[
    ['heat','boat',878,898,'Lighthouse trap · heat','Place both stones on the scorch marks. Run the trap and stay out of water while carrying the heated pair.',[12,1116]],
    ['freeze','decon',668,526,'Freezing trap','Set one heated soapstone on the marked floor. Trigger the trap for the cold stone.',[12,1138]],
  ])
  const bells=pack('music-item',[
    ['bell-g','docks',418,995,'G bell','On the high ledge near spawn.','totems-frozen'],
    ['bell-a','docks',525,834,'A bell','Beside the power switch on the middle pier.','totems-frozen'],
    ['bell-e','docks',378,951,'E bell','On the small boat pole toward Strife.','totems-frozen'],
    ['bell-c','docks',676,963,'C bell','Look up at the side of Boathouse near the Essex outline.','totems-frozen'],
  ])
  const sos=pack('code-symbol',[
    ['sos-boat','beach',1203,252,'SOS · Stern hull','From Beach, aim at the missing letters on the hull.','totems-beach'],
    ['sos-light','cove',797,364,'SOS · Lighthouse','Look over the Level 1 door from the water.','totems-beach'],
    ['sos-cargo','sunken',175,275,'SOS · Cargo Hold','Look at the broken hull from beside the fire.','totems-beach'],
  ])
  const targetPins=[
    ['platform',980,455,'Above the lab doorway.'],['lagoon',329,482,'At the slide exit.'],['sun',1041,327,'Outside the Bridge.'],['three',280,472,'On the central spiral pole.'],['cargo',704,114,'On the support beside the reward chest.'],
  ].map(([r,x,y,hint],i)=>pin('target-'+(i+1),'code-symbol',r,x,y,'Tundra target '+(i+1),hint+' Hit with a snowball and listen for the tone.','optional-tundra','conditional'))
  const parts=[['crevasse',158,827,'left'],['lagoon',274,470,'middle'],['cove',652,342,'right']].map(([r,x,y,side])=>pin('heat-'+r,'buildable-part',r,x,y,`Heat Pack · ${side} launch`,`Ride the ${side} of the repaired facility flinger. Check the smashed box on landing.`,'optional-heat','conditional'))
  pin('jars','quest-item','four',320,241,'Challenge jars','Carry one at a time on foot to the Beach water. Use the stairs and keep both feet on the ground.',[12,304],'conditional')
  pin('empty','quest-mechanism','beach',1186,390,'Empty a jar','Walk into the water with an intact jar. Repeat for all three.',[12,331],'conditional')
  bind('setup-1','power-docks power-ship rock hermit')
  bind('setup-cranks',[...crankA,'winch-sun',...crankB,'winch-main','hermit','via-four-entrance','power-mountain'])
  bind('setup-shield',[...shield,'bench-station','bench-specimen'])
  bind('setup-2',['hermit',...totems])
  bind('offerings-1',['dials','blood',...riddles.slice(0,20)])
  bind('offerings-2',[...riddles.slice(20),'bench-bomb'])
  bind('offerings-3 orbs-1','blood')
  bind('orbs-return merge-orbs charges-orbs','blood campfire')
  bind('orbs-2','hermit heat via-four-entrance panel freeze')
  bind('orbs-3','panel fuse tower-in tower-out')
  bind('shard-generators',[...generators,'fuse','shard'])
  bind('finale-1','hermit')
  bind('finale-2',pap)
  bind('golden-charge','via-sun-iceberg pap-gold')
  bind('finale-3','pap-gold area-fore area-main area-artifact area-sunken area-lagoon area-cove area-station area-entrance area-infusion')
  bind('ending','area-infusion hermit area-sun device')
  bind('equipment-dynamite','bench-bomb blast-cove blast-lagoon blast-facility')
  bind('equipment-music',[...cards,'reader','power-mountain','music'])
  bind('equipment-waffe',[...icicles,'souppot','safe','hermit','waffe'])
  bind('totems-intro',[...totems,'hermit','thunder'])
  bind('totems-beach',['totem-beach',...sos])
  bind('totems-lighthouse','totem-station jars empty')
  bind('totems-frozen',['totem-crevasse',...bells])
  bind('totems-forecastle',['totem-fore',...soup,'souppot'])
  bind('totems-facility','totem-specimen puppets')
  bind('optional-thunder',['thunder',...totems,...pap])
  bind('optional-tundra',['gear-ship','hermit',...targetPins,'tundra'])
  bind('optional-heat',['blast-facility','gear-lab','hermit',...parts,'bench-station','bench-specimen'])
  run('Start to Pack-a-Punch','power-docks power-ship rock hermit','Grab the blue rock in the ice cave, then follow the beam to the active machine.')
  run('Cranks to facility','area-stern winch-sun area-fore winch-main hermit power-mountain','Search each end of the ship for its crank. Fully turn both winches before you visit the Hermit.')
  run('Walk a jar to Beach','jars area-three area-two area-balcony area-approach empty','Walk down the spiral to the second level. Stay on the stairs and leave the zipline alone.')
  run('Keycards to Music Box','power-mountain area-specimen area-decon reader music','Find a card in each room, run both at the lobby and use the vault readers.')
  run('Hot and cold stones','heat area-annex area-one via-four-entrance panel freeze panel','Avoid the water. Deliver one hot stone and freeze the other before inserting it.')
  run('Ritual to campfire','blood pipe campfire','Shoot the pipe above the fire to open the short route through the hull.')
  run('Golden Pack-a-Punch','area-gangway area-navigation via-sun-iceberg pap-gold','Power all three switches and wait for the Iceberg beam before launching.')
  run('Tundra Gun targets',[...targetPins,'tundra'],'Open the ziplines and repair the Navigation flinger before starting. Hit these targets in sequence.',{fast:true})
  run('The Secret','area-entrance blast-facility gear-lab via-outer-floe area-secret boat-return area-balcony','Repair the pad with the Hermit first. This special flinger launch can take several attempts. Prepare for a long swim.')
  a.reverseNotes({
    'docks-grotto':'Go through the barrier on the Docks side of the slide.',
    'beach-hidden':'Follow the path away from the fire beside the open water.',
    'three-four':'Leave the Hermit by the spiral staircase.',
    'sun-bridge':'Go through the wheelhouse door to the open deck.',
    'cargo-main':'Descend from Main Deck to the walkway above the flooded hold.',
    'gangway-navigation':'Use the steps down from the cabin toward the kitchen.',
    'navigation-sun':'Go down the short flight outside the Bridge.',
    'lobby-geo':'Return past the conveyor to the front desk.',
    'geo-catwalk':'Leave the railing by the entrance to the conveyor room.',
    'catwalk-infusion':'Climb from the machine at the bottom to the metal rail above.',
    'infusion-vault':'Leave through the open vault doors and return to the power switch.',
    'specimen-platform':'Take the door beside the puppet targets into the canister room.',
    'entrance-outer':'Follow the rail from the pad to the red-framed facility entrance.',
  })
  a.set('Riot Shield','rim-* plate-* visor-* bench-station bench-specimen')
  a.set('Zipline handle','fore-crank-* stern-crank-* winch-* rock hermit')
  a.set('Challenge totems','totem-*')
  a.set('Offering riddles','riddle-* blood')
  a.set('Keycards & Music Box','key-* reader music power-mountain')
  a.set('Heat Pack','heat-*')
  a.set('Wunderwaffe quest','icicle-* souppot hermit safe waffe')
  a.set('Soup ingredients','meat-* veg-* stock-* souppot')
  a.set('SOS messages','sos-*')
  a.set('Tundra Gun targets','target-* tundra')
  a.set('Frozen Crevasse bells','bell-*')
  const song=a.cite('COD Zombies Guides · A Light from the Shore','https://www.codzombiesguides.com/side-quests/black-ops-4/tag-der-toten/a-light-from-the-shore/')
  for(const [id,r,x,y,label,description] of [
    ['sickle','grotto',599,670,'Sickle','Look where the ice slide ends.'],
    ['machete','hidden',1046,131,'Machete','Inspect the fence to the right of the Maddox.'],
    ['pitchfork','platform',990,582,'Pitchfork','Search the middle snowbank near the cable.'],
  ]) pin('song-'+id,'music-item',r,x,y,'A Light from the Shore · '+label,description+' Interact with all three tools for the song.',song,{activityIds:['side-quests']})
  pin('song-reflections','music-item','station',980,565,'Reflections · metal door','Knock on the metal door on the lower station floor three times. Wait for a knock after each interaction.',manual,{activityIds:['side-quests']})
  a.set('Hidden songs','song-*')
  return a.finish()
}
