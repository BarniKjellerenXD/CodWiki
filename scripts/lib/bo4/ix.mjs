import { atlas } from './atlas.mjs'
import { block, crate, disc, ellipse, ghost, grate, group, path, posts, rect, repeat, steps, tree, wall as barrier } from './draw.mjs'

export default function ix(guide) {
  const a=atlas(guide,{
    start:'arena',width:1100,height:800,theme:'sand',
    orientation:'Odin and Zeus above • Ra and Danu below',
    note:'Tower colors carry through three floors. Follow the outer tunnel ring to reach the Temple through the Pit or Flooded Crypt before Pack-a-Punch. Distances and search positions are approximate.',
  })
  const { level, room, way, link, detail, pin, pack, boxes, perks, bind, run }=a
  const plan=a.cite('DownieHoofd · IX layout via COD Zombies Blog','https://codzombified.blogspot.com/2019/03/ix-map-layout-for-call-of-duty-black.html')
  a.cite('PowerPyx · Champion and altar route','https://www.powerpyx.com/cod-black-ops-4-zombies-ix-pack-a-punch-guide/')
  a.cite('ZFRR · IX wall weapons','https://zfrr.me/hub/ix-weapons/')
  const fight=a.cite('JTtopcat · Elephant arena, Fury and Wrath','https://www.youtube.com/watch?v=N8avDKCDHbk')
  const towers=[
    ['odin','Odin','steel',180,138,141,148,163,'cauldron'],
    ['zeus','Zeus','slate',920,138,180,186,198,'bath'],
    ['ra','Ra','rust',180,662,102,108,124,'burial'],
    ['danu','Danu','moss',920,662,51,62,78,'arboretum'],
  ]
  // The four towers stay fixed when changing levels.
  level('sand','Arena','From the spawn gate, Ra is on your right. Enter any tower at its middle floor.')
  room('arena','Arena',550,400,ellipse(550,400,320,254),'Spawn between Ra and Odin. The podium sits in the middle, with the boss gate across the sand.',11,{tone:'sand',priority:1})
  for(const [key,label,tone,x,y,t] of towers) {
    const east=x>550, south=y>400
    const sx=east?-1:1, sy=south?-1:1
    const shape='M'+[[-118,-68],[-92,-93],[60,-93],[60,-60],[115,-60],[115,65],[55,65],[55,93],[-85,93],[-85,43],[-118,43]].map(([dx,dy])=>[x+sx*dx,y+sy*dy]).join(' ')+'Z'
    room(key,`${label} Tower Entrance`,x,y,shape,`The middle landing of ${label} Tower. Use one flight for the altar or the other for the underground ring.`,t,{tone,short:`${label} Entrance`})
    way('arena',key,[550-sx*200,400-sy*156,x+sx*100,y+sy*8],`Open the ${label} doorway from the sand.`,{width:46})
    detail(posts([x-42,x+42],[y-48,y+48],9)+barrier(`M${x-sx*75} ${y-sy*30}h${sx*38}`))
    detail(steps(x+sx*126,y+sy*26,42,32,sy===1?(east?-47:47):(east?-133:133)))
    detail(group(x+sx*55,y+sy*60,0,disc(0,0,12)))
  }
  const arenaDetail=group(550,400,0,
    path(ellipse(0,0,302,237),'none','#e4b77b',4)+path(ellipse(0,0,225,175),'none','#60482f',2,'stroke-dasharray="7 7"')+
    repeat(4,i=>group(0,0,i*90,steps(0,-94,67,26)+block(-65,-86,26,16)+block(39,-86,26,16)))+
    path(rect(-80,-80,160,160,36),'#785238','#e2ba82',4)+path(ellipse(0,0,65),'#95683f','#442d25',5)+
    path(ellipse(0,0,50),'#ac7949','#e1ae65',3)+repeat(8,i=>group(0,0,i*45,disc(0,56,5)))+
    repeat(2,i=>group(i?184:-184,0,0,block(-16,-47,32,94)+path('M-8 -37L8 37M-8 37L8 -37','none','#e88942',6)))+
    repeat(2,i=>group(0,0,180*i,grate(-315,-34,19,68)+block(-92,193,184,13)+posts([-89,-53,53,89],[212],9)))+
    repeat(4,i=>group(0,0,i*90,disc(0,-142,20,'#775035')+disc(0,-142,9,'#cb6837'))))
  detail(arenaDetail)
  detail(path(ellipse(550,400,339,272),'none','#b89261',15,'opacity=".25"')+
    repeat(56,i=>group(550+350*Math.cos(i*Math.PI/28),400+285*Math.sin(i*Math.PI/28),i*180/28,block(-6,-12,12,24),.45)),true)

  level('altars','Altars & bridges','Only the paired towers connect at this height. Return to an entrance to switch sides.')
  detail(ghost(ellipse(550,400,320,254))+ghost(rect(475,325,150,150,30)),true)
  for(const [key,label,tone,x,y,t,up] of towers) {
    const sx=x<550?1:-1,sy=y<400?1:-1
    const shape='M'+[[-127,-75],[-98,-104],[117,-104],[131,-90],[131,-5],[81,-5],[81,73],[46,105],[-124,105]].map(([dx,dy])=>[x+sx*dx,y+sy*dy]).join(' ')+'Z'
    room(key+'-altar',`${label} Altar Room`,x,y,shape,`Ring the gong, defeat the champion and keep the head for the Temple. The ${label} statue serves your perk.`,up,{tone,short:label+' Altar'})
    detail(posts([x-72,x+33],[y-48,y+53],8)+disc(x,y-sy*72,23)+steps(x,y-sy*42,52,16,sy>0?180:0)+disc(x-sx*90,y+sy*60,18))
    link(key,key+'-altar','stairs',[x-sx*73,y-sy*50],[x-sx*85,y-sy*64],`Follow the upper steps to the ${label} perk statue.`,t)
    pin(key+'-gong','challenge-starter',key+'-altar',x-sx*90,y+sy*60,`${label} gong`,'Ring the gong. Kill the champion to collect one of the four heads.','setup-1')
  }
  room('drawbridge','Odin–Zeus Drawbridge',550,103,rect(368,65,364,76,9),'Look beyond the outer wall for a possible Ra bull target.',152,{tone:'wood',short:'Drawbridge'})
  room('stone-bridge','Danu–Ra Stone Bridge',550,697,rect(368,659,364,76,9),'Look down from the bridge to read the fire arrow after shooting the bowl.',114,{short:'Stone Bridge'})
  for (const [r1,r2,y,key] of [['odin','zeus',103,'drawbridge'],['ra','danu',697,'stone-bridge']]) {
    for(const [r,x] of [[r1,268],[r2,832]]) way(r+'-altar',key,[x,y],`Use the bridge to cross between the ${r1==='odin'?'Odin and Zeus':'Ra and Danu'} altars.`,{width:48})
    detail(group(550,y,0,repeat(2,i=>block(-166,i?24:-34,332,10))+posts([-160,-80,0,80,160],[-30,30],7)))
  }
  detail(path('M119 81Q153 42 223 65L256 81Q199 110 119 81Z','#604632','#d3b979',3)+disc(181,664,16)+tree(972,691,27))

  level('temple','Underground','The outer ring joins all four towers. Amber bars mark the two shortcuts opened by Pack-a-Punch.')
  room('cauldron','Odin Tower · Cauldron',246,107,rect(105,38,281,131,20),'The large pot and hanging chain mark the room under Odin.',163,{tone:'steel',short:'Cauldron'})
  room('bath','Zeus Tower · Bath House',854,107,rect(714,38,281,131,20),'Look for the shallow bath and mixing bowl under Zeus.',198,{tone:'slate',short:'Bath House'})
  room('burial','Ra Tower · Burial Chamber',246,694,rect(105,631,281,132,20),'The Bowie Knife and a possible box mark the bottom of Ra Tower.',124,{tone:'rust',short:'Burial Chamber'})
  room('arboretum','Danu Tower · Arboretum',854,694,rect(714,631,281,132,20),'The two trees beside the water stand beneath the Danu entrance.',78,{tone:'moss',short:'Arboretum'})
  room('oz','Odin–Zeus Temple Entrance',550,168,'M434 121H666V189L624 216H476L434 189Z','Between the Cauldron and Bath House. The door directly into the Temple opens after Pack-a-Punch.',274,{short:'Odin–Zeus Gate'})
  room('crypts','The Crypts',777,232,'M674 194H785L878 229V265H770L731 249H674Z','Follow the KN-57 wall past the upper junction toward the Cursed Room.',208,{tone:'ash'})
  room('cursed','Cursed Room',891,299,rect(811,265,160,58,8),'Watch for the possible Mystery Box on the way down to Flooded Crypt.',214,{tone:'ash'})
  room('crypt','Flooded Crypt',865,398,rect(732,346,295,111,15),'The flooded eastern passage has a direct Temple entrance and three possible grinder recesses.',217,{tone:'water',priority:1})
  room('danu-tunnel','Danu Tunnel',814,538,'M744 491H881V549L834 593H735V554H766V534H744Z','Take the bend from Flooded Crypt to the Danu–Ra doorway. Watch the blade trap.',227,{tone:'moss'})
  room('dr','Danu–Ra Temple Entrance',550,632,'M434 611L476 584H624L666 611V679H434Z','Between the Arboretum and Burial Chamber. Look through the opening for the fire bowl.',232,{short:'Danu–Ra Gate'})
  room('collapsed','The Collapsed Tunnel',335,567,'M302 516H330L370 544H423V613H331L279 567L282 545Z','The MX9 is in the passage between the south gate and Fallen Hero.',237,{tone:'ash',short:'Collapsed Tunnel'})
  room('fallen','Fallen Hero',221,509,ellipse(221,509,80,48),'Find the pale statue and box site between the Pit and Collapsed Tunnel.',242)
  room('pit','The Pit',213,398,rect(57,341,307,116,15),'The bench is tucked into the back corner. The metal grate is used for Odin’s defense.',248,{tone:'clay',priority:1})
  room('odin-tunnel','Odin Tunnel',289,248,'M223 233L259 193H366L404 227L348 286H224Z','The Maddox marks the turn from the Pit toward the northern doorway.',268,{tone:'steel'})
  room('temple','Temple',550,400,ellipse(550,400,155,145),'Approach from the Pit or Flooded Crypt. Place four heads on the spikes around the central altar.',281,{tone:'gold',priority:1})
  for(const [key,label,,, , , ,time,lower] of towers) {
    const west=['odin','ra'].includes(key), north=['odin','zeus'].includes(key)
    link(key,lower,'stairs',[west?131:969,north?195:605],[west?142:958,north?84:716],`Take the lower flight between ${label} Entrance and the tunnel level.`,time,{angle:[180,0]})
    way(lower,north?'oz':'dr',[west?336:764,north?110:690,west?419:681,north?158:642])
  }
  way('oz','crypts',[646,167,687,219])
  way('crypts','cursed',[859,241,876,294])
  way('cursed','crypt',[891,359])
  way('crypt','danu-tunnel',[872,444,869,515],'Watch the blade trap between the two rooms.')
  way('danu-tunnel','dr',[786,573,729,625])
  way('dr','collapsed',[450,634,392,579])
  way('collapsed','fallen',[293,536])
  way('fallen','pit',[219,456])
  way('pit','odin-tunnel',[227,326,255,265],'Watch for blades in the narrow passage.')
  way('odin-tunnel','oz',[349,224,415,167])
  for(const key of ['pit','crypt']) way(key,'temple',[],'Use the side opening into the Temple.',{width:54})
  for(const [key,y] of [['oz',237],['dr',563]]) way(key,'temple',[],'These gates break open when the four heads activate Pack-a-Punch.',{source:309,requires:'Pack-a-Punch active',gate:[550,y,0,52],width:52})
  detail(disc(246,107,36)+disc(246,107,22,'#b15531')+path(rect(788,67,135,66,15),'#396479','#c1bac6',4)+tree(817,707,24)+tree(889,710,26)+posts([186,277,321],[665,732],10))
  detail(group(550,400,0,path(ellipse(0,0,127),'none','#503b29',16)+path(ellipse(0,0,96),'none','#dbb66a',3)+
    repeat(8,i=>group(0,0,i*45,disc(0,93,10)+steps(0,125,31,27)))+disc(0,0,53,'#79492b')+disc(0,0,29,'#a96434')))
  detail(grate(77,370,45,71)+block(83,353,58,14)+disc(217,506,23)+posts([806,950],[369,439],8)+crate(991,402)+grate(198,316,57,15)+grate(848,469,46,15))
  pin('spawn','spawn-area','arena',276,400,'Spawn gate','Stand at the starting gate facing the podium. Ra is to the right and Odin to the left.',11)
  pin('banners','challenge-starter','arena',550,470,'Challenge banners & rewards','Cut a banner rope and collect rewards at your podium. Three challenges give the Acid Trap cauldron.','setup-1')
  pin('pap','pack-a-punch','temple',550,400,'Pack-a-Punch altar','Ring the four tower gongs. Place the champion heads on the Temple spikes.','setup-1','conditional')
  pin('shield-bench','workbench','pit',104,363,'Brazen Bull workbench','Build and repair the shield in the back corner of the Pit.',248)
  level('elephants','Elephant arena','Face the three high gates. Fury comes out on the left. Watch the opposite side for Wrath. Both can charge across the sand.',{
    width:1000,height:745,encounter:true,orientation:'Gates above · spectator stands to each side',
  })
  room('champions','Elephant arena',491,423,'M154 126Q192 65 295 65H700Q805 66 848 126Q946 352 841 578Q758 673 506 674Q228 673 158 578Q54 351 154 126Z',
    'This arena has no tower doors. Keep the three high arches in view and leave space to dodge sideways. The freestanding stone building breaks the open floor.',fight+'&t=10s',{tone:'sand',aliases:'boss final challenge fury wrath coliseum'})
  detail(repeat(4,j=>group(-j*12,0,0,path('M134 131Q34 358 138 581','none','#997757',7,'stroke-dasharray="9 11"'))+
    group(j*12,0,0,path('M866 131Q966 358 862 581','none','#997757',7,'stroke-dasharray="9 11"'))),true)
  detail(repeat(3,i=>group(314+186*i,74,0,grate(-54,-7,108,29)+posts([-63,63],[20],10)))+
    block(291,193,101,112)+block(314,168,54,25)+steps(339,317,56,24)+posts([305,378],[207,290],7)+
    path(ellipse(507,423,211,122),'none','#dabc7b',2,'opacity=".38" stroke-dasharray="17 24"')+
    repeat(2,i=>group(0,i*436,0,repeat(2,j=>disc(200+j*594,156,22,'#974f2c')+disc(200+j*594,156,12,'#d48331'))))+
    repeat(7,i=>group(500,374,i*10-30,block(-25,251,50,17)))+grate(458,642,84,25))
  link('arena','champions','portal',[823,400],[548,574],'Gather at the red portal across the Arena from spawn. This starts the final fight.',fight+'&t=3s',
    {title:'Final challenge',requires:'Trials complete and team ready',oneWay:true,essential:true,noPin:true})
  const elephantPin={availability:'conditional',overview:true}
  pin('fury','boss-arena','champions',314,118,'Fury · left gate','Defeat the opening waves. Stand clear of the left entrance and break the armor on the first elephant.',fight+'&t=217s',elephantPin)
  pin('wrath','boss-arena','champions',686,118,'Wrath · right gate','After Fury falls, watch the other arch. Avoid standing in front of the second charge.',fight+'&t=459s',elephantPin)
  pin('stone-tower','reference-landmark','champions',342,245,'Stone tower','The square structure stands forward of the gates. Leave room to pass around either side.',fight+'&t=28s',elephantPin)
  pin('boss-gate','portal','arena',823,400,'Elephant arena portal','The red portal opposite spawn opens for the final fight. Stock up before entering.','zeus-3','conditional')
  perks(towers.map(([key,label,,x,y,,time])=>[label,key+'-altar',x,y+(y<400?-72:72),time]))
  const boxSites=boxes([
    ['odin-altar',133,224,145],['zeus-altar',966,224,183],['ra-altar',99,613,107],['danu-altar',981,588,56],
    ['cauldron',266,60,161],['bath',880,147,197],['burial',337,734,124],['arboretum',809,652,80],
    ['cursed',845,293,213],['fallen',251,508,242,'Look by the pale statue. This is a common initial box site.'],
  ])
  a.wall([
    ['Strife','arena',311,293,28],['Essex Model 07','arena',710,513,34,'Check the face of the stone pedestal near Danu.'],
    ['RK 7 Garrison','danu',851,642,49],['Escargot','ra',192,734,101],['VAPR-XKG','odin',83,124,140],['ICR-7','zeus',857,83,178],
    ['MOG 12','danu-altar',1007,645,60],['M1897 Trebuchet','ra-altar',92,659,105],['Auger DMR','odin-altar',80,129,147],['Titan','zeus-altar',1006,179,184],
    ['Bowie Knife','burial',351,675,121],['Saug 9mm','arboretum',737,714,76],['KN-57','crypts',832,239,209],['GKS','crypt',931,365,216],
    ['Mozu','danu-tunnel',813,510,226],['MX9','collapsed',315,541,236],['Spitfire','pit',244,428,254],['Maddox RFB','odin-tunnel',286,213,265],
    ['Swordfish','temple',425,404,293],
  ])
  const shield=pack('buildable-part',[
    ['horns-1','ra-altar',96,578,'Shield horns · stairs','On the wall between the gong and stairs.'],
    ['horns-2','ra-altar',121,637,'Shield horns · pillar','Check the column beside the Trebuchet.'],
    ['horns-3','ra-altar',243,704,'Shield horns · window','Near the window closest to the Ra perk.'],
    ['blade-1','bath',918,83,'Shield blade · bath','On a ledge by the Bath House stairs.'],
    ['blade-2','zeus',856,163,'Shield blade · hand','Examine the hand of the statue by the Arena exit.'],
    ['blade-3','zeus-altar',865,124,'Shield blade · statue','Check the base near the altar window.'],
    ['barrels-1','cauldron',315,66,'Shield barrels · pillar','On the column beside the possible box.'],
    ['barrels-2','odin',151,95,'Shield barrels · shelf','Look on the shield shelf at the top of the entrance stairs.'],
    ['barrels-3','odin-altar',130,161,'Shield barrels · corner','Check around the corner from the altar stairs.'],
  ].map(row=>[...row,'setup-2','candidate']))
  const rods=pack('quest-mechanism',[['odin-tunnel',322,252],['cursed',949,301],['danu-tunnel',837,565],['collapsed',386,585]]
    .map(([r,x,y],i)=>['rod-'+i,r,x,y,'Zeus rod '+(i+1),'Shoot the rod until it stops rising. Match the sightline in the guide.','zeus-rods']))
  const bulls=pack('clue',[
    ['arena',434,244,'Face the stands and match the Arena photo.'],['danu-altar',1020,724,'Look out through the window.'],
    ['burial',193,660,'Sight through the gap in the wall.'],['danu-tunnel',786,539,'Check the opening along the curved passage.'],
    ['crypt',997,386,'Look beyond the walkable edge.'],['temple',450,368,'Aim near the Swordfish wall.'],['pit',124,422,'Check the opening in the Pit.'],
    ['oz',533,142,'Check outside the northern gate.'],['drawbridge',548,83,'Face the wall beyond the bridge.'],
  ].map(([r,x,y,h],i)=>['bull-'+i,r,x,y,`Ra bull sightline ${i+1}`,`${h} Use the shield gun. Four of the nine targets are active.`,'ra-target-gallery','candidate']))
  const heads=pack('quest-item',[
    ['arboretum',859,715,'In the water.'],['burial',164,737,'Behind a fire bowl.'],['bath',931,112,'Bath corner near the stairs.'],['cauldron',217,122,'Beside the pot.'],
  ].map(([r,x,y,h])=>['head-'+r,r,x,y,'Stone head',`${h} Check the fire arrow from the stone bridge first.`,'orion-head','candidate']))
  const traps=pack('trap',[['danu',835,619],['ra',265,619],['odin',201,205],['zeus',895,205]]
    .map(([r,x,y])=>['acid-'+r,r,x,y,'Acid Trap site',`Build at the ${['danu','ra'].includes(r)?'Arena door':'tower stairs'} and place the head beneath the trap.`,'orion-trap','conditional']))
  pack('trap',[['blade-odin','pit',226,356,'Blade trap · Odin Tunnel','Watch the passage toward Odin.',253],['blade-danu','crypt',872,440,'Blade trap · Danu Tunnel','Watch the bend toward Danu.',plan]])
  pack('quest-mechanism',[
    ['skull-grinders','crypt',960,428,'Skull grinder · three recesses','Look in all three wall recesses. Shoot the active grinder with charged Orion shots.','danu-grinder-locations','candidate'],
    ['pyres','arena',733,396,'Wooden pyres','Lure a Gladiator into throwing an axe through one of the two pyres.','danu-wood'],
    ['charcoal','cauldron',253,112,'Charcoal chain','Suspend the wood over the cauldron for two full rounds.','danu-wood'],
    ['zeus-bowl','bath',858,62,'Fertilizer bowl','Mix the bone meal, charcoal and dung. Wait until the mixture is ready.','danu-2'],
    ['obelisk','ra-altar',177,660,'Ra obelisk','Interact together after the four souls reach Ra. Record the symbols in order.','ra-2'],
    ['stone','arena',541,398,'Zeus podium stone','The entire team must interact to start the sequence.','zeus-1'],
    ['fire-bowl','dr',550,655,'Fire bowl','Shoot through the broken opening after activating Pack-a-Punch.','orion-head'],
    ['sap','arboretum',893,706,'Sap tree','Insert the Scorpion Key and leave the jar beneath the hole.','orion-jar'],
    ['boat','odin-altar',214,86,'Odin’s boat','Return the helmet, sword and cup. Throw Wraith Fire from Zeus.','ix-perk'],
  ])
  pin('danu-fertilizer','ritual-site','arboretum',851,702,'Danu fertilizer ritual','Plant between the trees. After the wait, trigger a Fire Bomb over the green smoke.','danu-plant')
  pin('grate','ritual-site','pit',105,406,'Defense grate','Gather on the rear grate after all three symbol shots.','odin-defense')
  const symbols=pack('code-symbol',[['danu-tunnel',797,571],['pit',280,375],['crypts',756,219]].map(([r,x,y],i)=>['symbols-'+i,r,x,y,'Odin symbols · line '+(i+1),'Line up three symbols with a single uncharged shot. Check the guide photo for the angle.','zeus-2']))
  const coins=pack('music-item',[['burial',301,737,'Behind boxes by the Mystery Box.'],['danu',993,632,'Through the window by the stairs.'],['odin',109,154,'Behind the grate near the stairs.'],['zeus-altar',949,196,'At the statue base by the box.']].map(([r,x,y,h])=>['coin-'+r,r,x,y,'Mad Hatter coin',h,'ix-song']))
  pack('quest-item',[
    ['skull','temple',620,315,'Blue skull search','Examine the skull walls. Activate your Specialist in front of the marked skull.','danu-1','candidate'],
    ['chain','temple',499,392,'Acid Trap chain','To the left as you face Pack-a-Punch.','orion-trap'],
    ['cog','temple',598,392,'Acid Trap cog','To the right as you face Pack-a-Punch.','orion-trap'],
    ['helmet','odin',252,180,'Helmet','Spear stand beside the Arena door.','ix-perk'],
    ['sword','crypts',801,222,'Sword','Wall recess by the KN-57.','ix-perk'],
    ['cup','dr',469,648,'Cup','By the stairs to Ra Burial Chamber.','ix-perk'],
    ['iron-top','temple',559,460,'Iron Bull · ceiling piece','Shoot the glint overhead after igniting the three Zeus heads.','iron-heads','conditional'],
    ['iron-hand','oz',595,181,'Iron Bull · statue hand','In the broken statue’s hand after four different ignitions.','iron-ignitions','conditional'],
    ['iron-door','fallen',272,529,'Iron Bull · doorway','Above the passage to Collapsed Tunnel after the burning-blade kills.','iron-final','conditional'],
  ])
  bind('setup-1','banners ra-gong danu-gong odin-gong zeus-gong pap','sequence')
  bind('setup-2',[...shield,'shield-bench','pap'])
  bind('setup-3','pap pyres')
  bind('danu-1','skull skull-grinders')
  bind('danu-grinder-locations','skull-grinders')
  bind('danu-wood','pyres charcoal')
  bind('danu-2','area-arena zeus-bowl')
  bind('danu-plant','danu-fertilizer')
  bind('danu-3','danu-fertilizer area-danu area-danu-altar','sequence')
  bind('ra-1 ra-target-gallery',bulls,'candidates')
  bind('ra-2 ra-3','obelisk')
  bind('zeus-1',['stone',...rods])
  bind('zeus-rods',rods)
  bind('zeus-2',symbols)
  bind('odin-defense','grate')
  bind('zeus-3','boss-gate')
  bind('boss-1','boss-gate fury stone-tower','sequence')
  bind('boss-2','wrath')
  bind('orion-trap',['banners','chain','cog',...traps])
  bind('orion-head',['fire-bowl','area-stone-bridge',...heads])
  bind('orion-jar','area-arena sap')
  bind('orion-box',boxSites,'candidates')
  bind('iron-heads','area-zeus-altar iron-top')
  bind('iron-ignitions','iron-hand')
  bind('iron-final','iron-door shield-bench')
  bind('ix-song',coins)
  bind('ix-perk','helmet sword cup boat area-zeus-altar')
  run('Four gongs to Pack-a-Punch','spawn ra-gong danu-gong zeus-gong odin-gong pap','Clear one pair of altars, cross the Arena for the other pair, then enter the Temple from the Pit.')
  run('Brazen Bull search','spawn area-ra-altar area-odin-altar area-odin area-cauldron area-bath area-zeus area-zeus-altar shield-bench','One part per tower. Skip the remaining floors of a tower once you have its piece.')
  run('Danu ritual','skull skull-grinders pyres charcoal zeus-bowl danu-fertilizer','Allow two rounds for charcoal. Collect the crowd gift before mixing the fertilizer.')
  a.reverseNotes({
    'arena-odin arena-ra arena-zeus arena-danu':'Go through the tower doorway onto the sand.',
    'odin-odin-altar zeus-zeus-altar ra-ra-altar danu-danu-altar':'Go down the tower stairs beside the perk statue. Stop at the middle landing for the Arena.',
    'pit-temple crypt-temple':'Leave through the side opening beside the central chamber.',
  })
  a.set('Brazen Bull shield','horns-* blade-1 blade-2 blade-3 barrels-* shield-bench')
  a.set('Tower gongs','odin-gong ra-gong zeus-gong danu-gong pap')
  a.set('Death of Orion','fire-bowl head-* chain cog acid-* sap')
  a.set('Danu ritual','pyres charcoal skull skull-grinders zeus-bowl danu-fertilizer')
  a.set('Ra bull symbols','bull-* obelisk')
  a.set('Zeus rods','rod-* stone')
  a.set('Odin symbols','symbols-*')
  a.set('Mad Hatter coins','coin-*')
  a.set('Final challenge','boss-gate fury wrath stone-tower')
  a.set('Odin’s boat','helmet sword cup boat')
  return a.finish()
}
