// Original overhead field sketches. Thin strokes show surface details and
// landmarks. The double outer wall and gaps at a threshold describe access.
const tones = {
  stone:['#887358','#665644','#ceac7b'], ash:['#61686d','#454c52','#acb7c1'],
  wood:['#845d46','#583e35','#d19868'], steel:['#526878','#354857','#8eb2c2'],
  ice:['#7995a3','#486579','#abdbef'], water:['#3c7080','#254758','#76bdc7'],
  lawn:['#57654b','#3b4937','#a1b089'], clay:['#926650','#6a4836','#d79570'],
  slate:['#716583','#494362','#b8a7d4'], gold:['#917449','#6b522e','#dbb266'],
  marble:['#9c927a','#736d5c','#e2d9ae'], sand:['#ac8657','#805e3b','#f1c88d'],
  moss:['#4c7367','#33534b','#7ac7a6'], rust:['#915952','#633e38','#e59080'],
}
const round = n => +n.toFixed(1)
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;')
export const poly = points => 'M'+points.join(' ')+'Z'
export const rect = (x,y,w,h,c=5) => `M${x+c} ${y}h${w-2*c}l${c} ${c}v${h-2*c}l-${c} ${c}h-${w-2*c}l-${c} -${c}v-${h-2*c}Z`
export const ellipse = (x,y,rx,ry=rx) => `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 -${rx*2} 0Z`
export const path = (d,fill='none',stroke='#fbe6c7',w=2,extra='') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
export const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('')
export const group = (x,y,angle,svg,opacity=1) => `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})" opacity="${opacity}">${svg}</g>`
export const block = (x,y,w,h,angle=0) => group(x,y,angle,
  `<rect width="${w}" height="${h}" rx="2" fill="#0f161b" stroke="#adada0" stroke-width="2"/>
   <path d="M3 ${h-3}V3H${w-3}" fill="none" stroke="#5c6161" stroke-width="3"/>`)
export const wall = (d,w=7) => path(d,'none','#d5d4c2',w+3)+path(d,'none','#161f27',w)
export const disc = (x,y,r,fill='#182026') => path(ellipse(x,y,r),fill,'#d6ceaf',1.8)+path(ellipse(x,y,r*.7),'none','#a48f72',1.3)
export const posts = (xs,ys,r=6) => xs.map(x=>ys.map(y=>disc(x,y,r)).join('')).join('')
export const steps = (x,y,w,h,angle=0) => group(x,y,angle,
  path(`M${-w/2} ${-h/2}h${w}v${h}h-${w}z`,'#283339','#d5dacb',1.5)
  + path(repeat(Math.floor(h/5)-1,i=>`M${-w/2+1} ${-h/2+5*(i+1)}h${w-2}`),'none','#939b8f',2)
  + path(`M-5 2l5 -6 5 6`,'none','#ffdc8c',2.8))
export const tree = (x,y,r=16) => group(x,y,0,
  path(ellipse(2,4,r),'#101e20','#142320',1)
  +path(poly(Array.from({length:16},(_,i)=>[round(r*(i%2?1:.7)*Math.cos(i*Math.PI/8)),round(r*(i%2?1:.7)*Math.sin(i*Math.PI/8))])),'#2d4a34','#8ca06b',1.4)
  +path(ellipse(-2,-3,r*.45),'#516647','#66874d',1.6))
export const crate = (x,y,w=20,angle=0) => group(x,y,angle,block(0,0,w,w)+path(`M4 4L${w-4} ${w-4}M4 ${w-4}L${w-4} 4`,'none','#8d7b62',1.7))
export const ghost = d => path(d,'#222c34','#62717b',1.6,'stroke-dasharray="8 5" opacity=".64"')
export const grate = (x,y,w,h,angle=0) => group(x,y,angle,block(0,0,w,h)+path(repeat(Math.floor(w/5)-1,i=>`M${5*(i+1)} 3v${h-6}`),'none','#838a88',1.5))

export function renderDeck({name,layer,theme,art,rooms,links}) {
  const {width,height,label,id}=layer
  const local=links.filter(l=>rooms.get(l.from).floor.id===id && !l.start)
  const stairs=links.filter(l=>l.start && ['stairs','ladder','ramp','lift'].includes(l.kind))
  const passage=(edge,stroke,extra=0)=>{
    const a=rooms.get(edge.from), b=rooms.get(edge.to)
    const coords = [a.x,a.y,...edge.via,b.x,b.y]
    return path('M'+coords.join(' '),'none',stroke,(edge.width||32)+extra)
  }
  const fills=new Set([theme,...art.rooms.map(r=>r.tone||theme)])
  const colors=[...fills].map(t=>{
    if (!tones[t]) throw new Error(`Missing floor material ${t}`)
    const [light,dark]=tones[t]
    return `<linearGradient id="${t}" x2=".4" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`
  }).join('')
  const skin = t => t==='wood'?'boards':['water','ice'].includes(t)?'ripples':'tiles'
  const outlines=(color,w,fill='none')=>art.rooms.map(r=>path(r.shape,fill,color,w)).join('')
  const inside=art.rooms.map(r=>path(r.shape,`url(#${r.tone||theme})`,'none')+path(r.shape,`url(#${skin(r.tone||theme)})`,'none')).join('')
  const doorways = local.map(e=>passage(e,'black',-2)).join('')
  const shape=outlines('none',0,'white')+local.map(e=>passage(e,'white')).join('')
  const floor = (color,w) => outlines(color,w,color)+local.map(e=>passage(e,color,w)).join('')
  const marks=stairs.map(e=>[e.from,e.to].map((key,i)=>{
    if(rooms.get(key).floor.id!==id) return ''
    const [x,y]=i?e.end:e.start
    return e.kind==='lift'?grate(x-16,y-16,32,32):steps(x,y,26,32,e.angle?.[i]??(i?180:0))
  }).join('')).join('')
  const gates=local.filter(e=>e.gate).map(({gate:[x,y,angle,width=32]})=>group(x,y,angle,
    path(`M${-width/2} 0h${width}`,'none','#311f1a',7)+path(`M${-width/2} 0h${width}`,'none','#ffae57',4,'stroke-dasharray="4 3"'))).join('')
  const lane=tones[theme]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">
<title>${esc(name)} · ${esc(label)}</title>
<defs>
${colors}
<pattern id="tiles" width="56" height="56" patternUnits="userSpaceOnUse">
<path d="M0 0H56V56H0ZM28 0V56M0 28H56" stroke="#10181b" stroke-opacity=".22" stroke-width="1.3"/>
<path d="M1 1H55M1 29H55M1 1V55M29 1V55" stroke="#f8f2dc" stroke-opacity=".09"/>
<path d="M1 1H27V27H1Z" fill="#fff" opacity=".026"/></pattern>
<pattern id="boards" width="60" height="18" patternUnits="userSpaceOnUse">
<path d="M0 0H60M0 9H60M3 0V9M31 9V18" stroke="#20130e" opacity=".37"/><path d="M0 2H60M0 11H60" stroke="#ffdfb0" opacity=".1"/></pattern>
<pattern id="ripples" width="60" height="24" patternUnits="userSpaceOnUse">
<path d="M0 0q15 7 30 0t30 0M-5 12q15 -7 30 0t30 0" stroke="#a6e4ed" opacity=".19"/></pattern>
<mask id="bounds" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">${shape}</mask>
<mask id="gaps" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect width="100%" height="100%" fill="white"/>${doorways}</mask>
</defs>
${art.underlay.join('')}
<g transform="translate(0 6)" opacity=".7">${floor('#060a0c',19)}</g>
${floor('#0b131b',16)}
${floor(lane[2],10)}
${floor('#212b31',6)}
<g mask="url(#bounds)">
${local.map(e=>passage(e,lane[1],4)).join('')}
${inside}
<g mask="url(#gaps)">${outlines('#181c20',10)}${outlines('#c7c8bc',4)}</g>
${art.details.join('')}
${marks}
${gates}
</g>
</svg>
`
}
