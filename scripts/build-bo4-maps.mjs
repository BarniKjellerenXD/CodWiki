// Rebuild the eight BO4 plans, their guide links and their public credits.
// Run generate-catalogue.mjs afterwards to refresh both versions of the guide.
import fs from 'node:fs'
import path from 'node:path'
import { expansionGuides } from '../shared/expansion-guides.mjs'

const maps = {
  'ix':'ix','voyage-of-despair':'voyage','blood-of-the-dead':'blood','classified':'classified',
  'dead-of-the-night':'night','ancient-evil':'ancient','alpha-omega':'alpha','tag-der-toten':'tag',
}
const write = (file, body) => {
  fs.mkdirSync(path.dirname(file),{recursive:true})
  if (!fs.existsSync(file) || fs.readFileSync(file,'utf8')!==body) fs.writeFileSync(file,body)
}
const report=[]
for(const [slug,mod] of Object.entries(maps)) {
  if (process.argv.length>2 && !process.argv.slice(2).includes(mod)) continue
  const guide=expansionGuides.find(g=>g.id==='bo4-'+slug)
  const build=(await import(`./lib/bo4/${mod}.mjs`)).default
  const {data,images}=build(guide)
  const {id,layers,locations,quickLinks,floorplan,sources,coverage}=data
  write(`app/data/maps/${id}.json`,JSON.stringify(data,null,2)+'\n')
  for(const [url,svg] of Object.entries(images)) write('public'+url,svg)
  write(`public/maps/${id}/SOURCE.txt`,[
    `CodZMWiki | ${data.name} · Black Ops 4`,
    'Original overhead plans. Room shapes, distances and pin positions are approximate.',
    coverage.note,'',
    'References for room order, floor changes and points of interest',
    ...sources.map(s=>`${s.name}  ${s.url}`),'',
    `Individual references and restrictions are recorded in app/data/maps/${id}.json.`,
    'The video recordings and third-party map illustrations are not redistributed.','',
  ].join('\n'))
  const rooms=locations.filter(l=>l.shape).length
  report.push({id,layers:layers.length,rooms,pins:locations.length-rooms,routes:floorplan.links.length,guideSteps:Object.keys(quickLinks).length,runs:floorplan.runs.length,note:coverage.note})
}
if(report.length===Object.keys(maps).length) write('docs/map-expansion-research/bo4-implementation.json',
  JSON.stringify({coverage:'Hand-authored overhead floor plans. Sources and movement rules reside with individual locations and connections in app/data/maps.',maps:report},null,2)+'\n')
console.table(report.map(({note,...counts})=>counts))
