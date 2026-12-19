import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, wall } from './draw.mjs'

export default function classified(guide) {
  const a=atlas(guide,{
    start:'conference',width:1000,height:770,theme:'ash',
    orientation:'Offices → War Room → Laboratories',
    note:'The balcony and lower War Room have their own plans. Ordinary pad symbols cycle, so the planner uses elevators and confirmed DEFCON destinations. The Groom Lake perimeter changes as debris clears. Positions are approximate.',
  })
  const {level,room,way,link,detail,pack,pin,bind,run}=a
  const ref=a.cite('PvtLoganator · Classified layout','https://www.reddit.com/r/CODZombies/comments/afmoyd/and_as_promised_here_is_my_map_layout_for/')
  a.cite('ZFRR · Elevator and teleporter access','https://zfrr.me/hub/classified-pack-a-punch/')
  a.cite('MMMrKennedy · Classified walkthrough','https://mmmrkennedy.com/games/BO4/classified/classified_guide')
  a.cite('Community weapon table','https://www.reddit.com/r/CODZombies/comments/cwzuuk/weapon_locations_table/')
  const pad=(x,y)=>disc(x,y,26,'#254d66')+disc(x,y,15,'#5088a3')
  level('offices','Offices','Circle the conference table to either side. The Deserted Hallway elevator is the first way down.')
  room('conference','Conference Room',482,471,'M260 307H689V638H573V708H403V638H260Z','Spawn behind the long table. Choose Side Passage for the bench or Deserted Hallway for the elevator.',11,{tone:'wood',aliases:'spawn pentagon'})
  room('passage','Side Passage',155,475,rect(77,287,147,400,10),'The teller window, Strife and one metal detector mark the filing side.',44,{tone:'steel'})
  room('filing','Central Filing',243,163,'M68 79H408V240H224V264H68Z','Look between the shelves for the workbench and shield gun. The other door leads to Main Offices.',84)
  room('offices','Main Offices',669,156,'M438 76H524V25H655V76H903V266H712V241H438Z','Brew sits along the outside wall. The central desk holds the Der Riese clue.',68,{tone:'steel'})
  room('deserted','Deserted Hallway',804,459,'M732 293H873V639H848V728H762V639H732Z','The portraits and trap stand on the hallway leading to the upper elevator.',53,{tone:'stone',short:'Deserted Hall'})
  way('conference','passage',[292,370,158,370],'Go around the table to the Strife side.')
  way('passage','filing',[156,237,160,167])
  way('filing','offices',[402,158,457,158])
  way('offices','deserted',[804,175,804,258])
  way('deserted','conference',[805,380,660,380],'Open the hallway beside the portraits.')
  way('deserted','conference',[800,555,656,555],'The second opening leads behind the table.',{id:'hall-back',source:52})
  detail(block(346,425,265,85)+block(313,555,54,28,27)+block(616,571,51,32,-29)+path('M344 365Q483 312 612 365','none','#bea888',11)+pad(487,666))
  detail(block(123,98,94,27)+block(262,109,89,34)+block(222,190,110,30)+block(150,215,49,20)+wall('M447 189H560V150')+block(605,142,76,49))
  detail(repeat(3,i=>block(710+i*67,106,30,112))+pad(588,62)+grate(114,516,70,30)+grate(769,446,72,33)+repeat(4,i=>block(852,332+i*37,12,25)))
  level('balcony','War · upper','Two DEFCON switches are on this balcony. Descend by either side of the elevator to reach the lower level.')
  room('upper','War Room · Upper Level',500,135,'M500 35L931 329L770 694H230L69 329ZM500 212L246 386L319 560H681L754 386Z','The high walkway encircles the War Room. Look for the Spitfire and the switch on the far side.',114,{tone:'steel',short:'Upper balcony',aliases:'war room upper level railing'})
  room('lift-top','War Room · Offices lift',505,639,rect(418,579,174,155,8),'The wood-paneled elevator arrives on this side of the balcony. Descend on either side.',110,{tone:'steel',short:'Offices lift'})
  detail(ghost('M500 208L754 386L681 560H319L246 386Z')+ghost(ellipse(500,426,92)),true)
  way('upper','lift-top',[166,356,282,617,492,617],'Follow the balcony past Spitfire to the Offices elevator.',{source:122})
  way('upper','lift-top',[846,349,728,621,507,621],'The other side passes the MX9 and the possible box.',{id:'upper-mx9',source:112})
  detail(path('M183 386L495 156L804 365M306 635H681','none','#a7c3ce',4)+block(298,254,99,23,-34)+block(651,190,98,22,34)+grate(437,656,134,29))
  link('deserted','lift-top','lift',[805,682],[495,703],'The first elevator runs between the hallway and the high balcony. Each ride costs 500 points.',98,{title:'Offices elevator',cost:500})

  level('operations','War · lower','The large central pad changes destination after installation. Server Room contains the fourth switch and a second pad.')
  room('war','War Room · Lower Level',450,401,'M425 87L752 311L629 602H217L101 310H42V224H175Z','The central teleporter sits inside the command floor. The second elevator is at the side, with the Panic Room door near Cola.',131,{tone:'steel',short:'Lower War Room',aliases:'defcon'})
  room('server','Server Room',794,166,'M563 110L681 23L823 70L854 38L939 96L907 126L964 175L822 352L755 306L773 282Z','Go between the consoles for the remaining DEFCON switch and the separate Panic Room pad.',166,{tone:'moss'})
  room('panic','Panic Room',585,689,rect(404,631,351,97,10),'Use the DEFCON pad first. The exit opens into the War Room near Cola when the lockdown ends.',374,{tone:'wood'})
  way('war','server',[607,312,689,228,790,173],'Open the doors by the control stations.',{source:165,width:48})
  way('panic','war',[666,686,676,560,610,469],'Use the timed exit near Cola after the lockdown. Entry requires a DEFCON teleport.',{oneWay:true,requires:'Lockdown ended',source:381})
  for(const [i,x] of [319,687].entries()) link('lift-top','war','stairs',[i?565:442,603],[i?559:324,525],'Use the balcony stairs to reach the command floor.',129,{key:'balcony-'+i,title:i?'Right stairs':'Left stairs'})
  detail(disc(431,385,125,'#30414f')+disc(431,385,99,'#665338')+pad(431,385)+grate(275,514,292,24)+block(238,272,112,24,-35)+block(553,224,119,24,32))
  detail(repeat(3,i=>block(683+i*68,99+i*38,98,31,33))+block(730,210,72,25,30)+pad(867,93)+block(440,653,101,31)+block(594,698,99,18)+pad(711,682))
  level('labs','Laboratories','South Labs has power behind Soda. North Labs loops around the Morgue to Porcine Research.')
  room('labs','South Laboratories',482,553,'M409 717V625H106V463H222V475H447V416H580V481H870V590H556V717Z','The elevator opens onto the south junction. Follow the hall toward Soda and the side room behind it.',196,{tone:'steel',short:'South Labs'})
  room('testing','Weapon Testing',298,640,rect(176,625,208,101,7),'Two doors connect back to South Labs. The shield bench faces the test area.',212,{tone:'rust'})
  room('power-room','South Labs · Power Room',327,379,rect(208,320,209,123,7),'The red switch and a blue pad are in the side room behind Soda.',237,{tone:'gold',short:'Power room'})
  room('west-labs','South Labs · outer hall',137,334,rect(84,220,95,239,4),'The outer passage links Weapon Testing to the west end of North Laboratories.',225,{tone:'steel',short:'Outer hall'})
  room('north','North Laboratories',509,177,'M85 54H866V170H577V380H446V168H168V211H85Z','The northern corridor links both ends of the Morgue with the main intersection and Porcine Research.',250,{short:'North Labs'})
  room('morgue','Morgue',304,234,rect(208,190,206,108,8),'Open either entrance. Check the body chambers and counters for the amplifier wires.',273,{tone:'moss'})
  room('porcine','Porcine Research',744,326,'M609 236H695V193H871V448H787V395H609Z','Find Tonic and the KN-57 wall past the test cages. Look for a trap component.',258,{tone:'rust',short:'Porcine Research'})
  way('labs','testing',[471,594,388,607,338,647],'Turn off the cross hall into the test area.',{source:210})
  way('testing','labs',[214,654,156,614,151,532],'The turn behind the knife wall leads back to the outer corridor.',{id:'test-back',source:222})
  way('labs','power-room',[330,523,330,428],'Walk past Soda and into the small power room.',{source:235})
  way('labs','west-labs',[146,532,135,443],'Follow the outer wall around the power room.',{source:225})
  way('west-labs','north',[130,123,492,123],'Take the long passage outside the Morgue.',{source:282})
  way('north','labs',[514,397,512,478],'Follow the main cross corridor.',{source:290})
  way('north','porcine',[517,294,705,294])
  way('north','morgue',[506,239,401,239],'Take the side door off the center hall.',{source:271})
  way('morgue','north',[329,131,480,131],'The other doorway opens onto the long corridor.',{id:'morgue-back',source:280})
  link('war','labs','lift',[91,266],[482,672],'The second elevator links the lower War Room and South Labs. Each ride costs 500 points.',187,{title:'Labs elevator',cost:500})
  detail(grate(430,664,99,22)+block(283,673,77,26)+block(194,634,39,14)+pad(149,582)+pad(819,537)+pad(255,388)+pad(821,107))
  detail(repeat(3,i=>block(221+i*44,201,26,40))+block(359,261,35,20)+grate(648,269,55,77)+grate(739,269,54,76)+wall('M818 194V246H862')+block(334,356,35,38))
  level('lake','Groom Lake','An amplified DEFCON teleport is the only way here. The raised return pad leads back to the lower War Room.')
  room('groom','Groom Lake',498,453,'M131 260H866V701H668L578 588H365L282 701H131Z','The machine is behind the first obstruction. Stay for three complete rounds to move more debris.',328,{tone:'sand',aliases:'area 51 pack a punch'})
  room('return','Groom Lake · return pad',495,132,rect(309,36,380,179,20),'The return pad becomes usable after it rises. It always sends you back to the central War Room.',348,{tone:'steel',short:'Return pad'})
  way('groom','return',[498,234],'Use the short stairs to the raised pad.',{width:113,source:341})
  detail(pad(496,112)+steps(500,238,110,64)+block(262,395,107,44,-25)+block(635,314,139,41,32)+crate(766,440,41,21)+crate(196,529,48,-16)+wall('M336 547V422H405M600 423H678V543M366 582H640')+disc(497,530,35))
  const jump=(from,to,p,q,title,note,source,when)=>link(from,to,'teleporter',p,q,note,source,{title,when,requires:when?`DEFCON 5 · ${when==='before'?'before installation':'amplifier installed'}`:undefined,essential:true,oneWay:true})
  jump('war','panic',[412,389],[711,681],'Main pad','Use the central teleporter at DEFCON 5 before installing the amplifier.','classified-pad','before')
  jump('war','groom',[451,389],[495,438],'Amplified pad','Install the amplifier and raise DEFCON to 5 again.','setup-2','after')
  jump('server','panic',[865,90],[710,684],'Server pad','After installation, use the Server Room at DEFCON 5 for Panic Room.',363,'after')
  jump('return','war',[497,114],[431,385],'Return warp','Wait for the pad to rise and travel back to the center.',347)
  pin('spawn','spawn-area','conference',478,550,'Conference spawn','Start behind the conference table. Turn toward the portraits for the first elevator.',12)
  pin('power','power-switch','power-room',344,340,'South Labs power switch','Behind Soda. Turns on teleporters and enables the DEFCON switches.',237)
  pin('shield','workbench','testing',214,658,'Weapon Testing bench','Use this bench for the Riot Shield if defending this corner.','classified-bench')
  pin('filing-bench','workbench','filing',361,204,'Central Filing bench','A second build location among the cabinets.',83)
  pin('pap','pack-a-punch','groom',496,533,'Groom Lake Pack-a-Punch','Let the first obstruction move before approaching. Stay near the machine while the pad rises.',332,'conditional')
  pin('teleporter','teleporter','war',430,384,'War Room teleporter','Fit the amplifier on the small base. The central pad takes you to Groom Lake at DEFCON 5 once installed. Before installation it reaches Panic Room.','setup-2','conditional')
  pin('howl','weapon-crate','groom',342,522,'Winter’s Howl case','After submitting Skadi codes, stay for three complete rounds. Check left of the machine behind the moving debris.','codes-3','conditional')
  a.perks([['Brew','offices',869,177,71],['Cola','war',604,568,138],['Soda','labs',323,491,230],['Tonic','porcine',839,308,258]])
  a.boxes([
    ['passage',186,444,43],['deserted',765,355,56],['offices',582,119,75],['upper',717,651,110],
    ['war',585,383,146],['server',867,237,171],['morgue',263,262,275],['porcine',658,249,263],['testing',287,693,302],
  ])
  a.wall([
    ['Essex Model 07','conference',661,546,34],['Strife','passage',108,445,41],['MOG 12','deserted',832,343,53],
    ['Saug 9mm','offices',759,94,66],['Escargot','offices',880,218,72],['RK 7 Garrison','filing',161,96,87],
    ['MX9','upper',782,494,114],['Spitfire','upper',151,340,122],['ICR-7','war',636,472,135],
    ['M1897 Trebuchet','war',146,283,157],['VAPR-XKG','server',790,248,168],['Bowie Knife','testing',217,705,212],
    ['Koshka','testing',358,648,217],['KN-57','porcine',847,252,261],['Titan','morgue',392,263,271],
    ['Auger DMR','west-labs',111,311,283],['Maddox RFB','north',506,78,296],
  ])
  for(const [r,x,y,t,id=r] of [['conference',486,664,20],['offices',589,62,79],['labs',819,537,247],['labs',149,582,221,'west-labs'],['power-room',255,388,239],['north',821,107,281]]) {
    pin('pad-'+id,'teleporter',r,x,y,'Cycling teleporter','Power required. Check the lit destination icon before stepping onto this pad. The computer screens indicate War Room.',t,'conditional')
  }
  const switches=pack('quest-mechanism',[
    ['defcon-far','upper',499,75,'1 · Far balcony','Upper level by Spitfire, farthest from the first elevator.'],
    ['defcon-server','server',689,124,'2 · Server Room','Look among the main consoles.'],
    ['defcon-near','upper',284,649,'3 · Near balcony','Upper level by the first elevator.'],
    ['defcon-lower','war',275,539,'4 · Lower floor','Lower level near the laboratory elevator.'],
  ].map(([id,r,x,y,l,h])=>[id,r,x,y,'DEFCON '+l,h+' This order is only required for the Kino clue.','classified-kino']))
  a.group('defcon','Four DEFCON switches',switches,'sequence')
  const shield=pack('buildable-part',[
    ['filing',213,146,'Near the filing cabinets.'],['passage',99,311,'At the teller window.'],['filing',378,101,'Left of the Main Offices entrance.'],
    ['war',669,340,'By the machines near Server Room.'],['war',384,555,'Under the steps.'],['war',591,407,'Behind the box site.'],
    ['power-room',303,422,'Left of the power switch.'],['labs',127,541,'Left of the teleporter by Weapon Testing.'],['north',635,91,'Beside the barrier near the Auger.'],
  ].map(([r,x,y,h],i)=>['shield-'+(i+1),r,x,y,'Shield · '+['gun assembly','base','window'][Math.floor(i/3)],h+' Check all three possible spawns for this part.','setup-1','candidate']))
  for(const [k,r,label,rows] of [
    ['pad','offices','Amplifier pad',[[551,92,'Under the desk by the teleporter.'],[604,148,'On the fallen desk by the box site.'],[836,172,'Beside Brew.']]],
    ['wires','morgue','Amplifier wires',[[234,257,'On the chair near the box site.'],[301,275,'On the corner of the counter.'],[371,212,'In an open body chamber.']]],
  ]) {
    const ids=pack('buildable-part',rows.map(([x,y,h],i)=>[k+'-'+i,r,x,y,label+' · '+(i+1),h,'classified-pad','candidate']))
    a.group('amplifier-'+k,label,ids,'candidates')
  }
  pin('amplifier-part','buildable-part','panic',550,691,'Signal amplifier','Collect the last component before the lockdown ends.','classified-pad','conditional')
  const parts=pack('buildable-part',[
    ['server',657,112,'By the DEFCON switch.'],['server',833,109,'Near the teleporter.'],['server',780,297,'To the left of the exit.'],
    ['porcine',796,212,'Barrier left of the KN-57.'],['porcine',849,297,'Right of the weapon.'],['porcine',636,358,'Left of the exit.'],
  ].map(([r,x,y,h],i)=>['trap-part-'+i,r,x,y,'Electric trap part',h+' One component per room.','classified-trap-parts','candidate']))
  const traps=pack('trap',[['trap-west','passage',151,524],['trap-east','deserted',808,458]]
    .map(row=>[...row,'Electric trap','Install the missing part in the metal detector.','classified-trap-parts','conditional']))
  pack('code-symbol',[
    ['shi','deserted',838,405,'Shi No Numa · portraits','Shoot the nameplates with an upgraded weapon in positions 1, 3, 2, 4.','classified-shi'],
    ['riese','offices',622,155,'Der Riese · desk','Use the key from opposite Cola on the center desk.','classified-der-riese'],
    ['shang','labs',411,573,'Shangri-La · barrier','Use an explosive through the barrier by Weapon Testing. Look behind the machine.','classified-shang'],
    ['kino','panic',450,679,'Kino · television','Use the correct DEFCON order. Interact with the front-left static TV.','classified-kino'],
    ['code-machine','war',559,261,'Skadi code machine','Shoot each digit and press the right button. Submit Shi No Numa, Der Riese, Shangri-La, then Kino.','codes-2'],
  ])
  pin('key','key','war',563,553,'Der Riese key','Wall lockbox opposite Cola, near the Panic Room door.','classified-der-riese')
  pin('nova','challenge-starter','offices',845,121,'McNamara door','Interact repeatedly after each line finishes to trigger a Nova Crawler wave.','classified-nova')
  const song=pack('music-item',[
    ['filing',125,113,'On the cabinet near the barrier.'],['war',509,276,'Below the console near the code machine.'],['porcine',833,222,'In the cabinet beside KN-57.'],
  ].map(([r,x,y,h])=>['song-'+r,r,x,y,'Shockwave bottle',h,'classified-song']))
  const jazz=pack('music-item',[
    ['war',548,211,'Left of the Server Room door.'],['war',195,287,'Console by the Labs elevator.'],['server',726,134,'Opposite the console by DEFCON.'],
    ['war',621,440,'Left of the ICR-7.'],['server',787,171,'Middle terminal facing the pad.'],
  ].map(([r,x,y,h],i)=>['jazz-'+i,r,x,y,'Intro terminal '+(i+1),h,'classified-jazz']))
  pin('reader','quest-mechanism','server',799,223,'Punch card reader','Install the Weapon Testing battery and shoot with Kill-O-Watt.','classified-audio')
  pin('battery','quest-item','testing',287,649,'Card reader battery','Bring the battery from Weapon Testing to Server Room.','classified-audio')
  bind('setup-1',['power',...shield,'shield'])
  bind('classified-pad',['pad-0','pad-1','pad-2','wires-0','wires-1','wires-2',...switches,'amplifier-part'])
  bind('setup-2','filing-bench shield teleporter pap via-server-panic')
  bind('classified-gear','wall-m1897-trebuchet pap')
  bind('codes-1','shi riese shang kino')
  bind('classified-der-riese','key riese')
  bind('classified-shang','shang')
  bind('classified-kino',[...switches,'via-server-panic','kino'],'sequence')
  bind('classified-shi','shi')
  bind('codes-2','code-machine')
  bind('codes-3','howl pap')
  bind('ending-1 classified-bench ending-2','shield')
  bind('classified-trap-parts',[...parts,...traps])
  bind('classified-debris','area-groom area-return')
  bind('classified-song',song)
  bind('classified-jazz',jazz,'sequence')
  bind('classified-nova','nova')
  bind('classified-audio','battery reader area-filing area-panic area-upper area-offices area-groom')
  run('Turn on power','spawn area-deserted area-lift-top area-war area-labs power','Take the two elevators. Keep 500 points for each ride, plus points for doors and debris.')
  run('First visit to Panic Room','power defcon-lower defcon-server defcon-far defcon-near teleporter amplifier-part','Before installation, raise DEFCON to 5, use the central teleporter and take the amplifier part.')
  run('Amplified trip to Groom Lake','shield teleporter defcon-lower defcon-server defcon-far defcon-near teleporter pap','Craft the amplifier at the bench, install it on the small base and activate all four switches again.',{amplified:true})
  run('Kino switch order',[...switches,'via-server-panic','kino'],'After installation, use the switches in the numbered sequence. Return to the Server Room pad, then check the static TV.',{amplified:true})
  a.reverseNotes({
    'conference-passage':'Go around the Strife end of the conference table.',
    'hall-back':'Follow the opening from behind the table to the hall.',
    'upper-lift-top':'Leave the elevator along the balcony by Spitfire.',
    'balcony-0 balcony-1':'Use the side stairs up to the high balcony.',
    'labs-testing test-back':'Return by the hall behind the test area.',
    'labs-power-room':'Return through the narrow doorway by Soda.',
    'north-morgue':'Take the door toward the center hall.',
    'morgue-back':'Use the outer corridor entrance to the Morgue.',
    'groom-return':'Step down from the pad toward the Pack-a-Punch machine.',
  })
  a.set('Riot Shield','shield-* shield filing-bench')
  a.set('Signal amplifier','pad-0 pad-1 pad-2 wires-* amplifier-part filing-bench shield teleporter')
  a.set('DEFCON switches','defcon-*')
  a.set('Project Skadi','shi riese shang kino code-machine key howl')
  a.set('Electric traps','trap-*')
  a.set('Shockwave bottles','song-*')
  a.set('Intro terminals','jazz-*')
  return a.finish()
}
