const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const setup=new Function('document','location','localStorage','navigator','history',code.replace(/\}\)\(\);\s*$/, 'globalThis.snapshot=()=>({all,r,p,mode,idx,run,store,pickProof,score,varyScene});})();'))
let shared
function launch(url='https://example.test/',storage={}){
 function node(id){
   return {id,style:{},children:[],classList:{toggle(){}},setAttribute(){},append(el){this.children.push(el)},prepend(el){this.children.unshift(el)},replaceChildren(...els){this.children=els},focus(){},scrollIntoView(){}}
 }
 const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],node(m[1])]))
 const document={getElementById:id=>els[id],querySelector:s=>els[s]??=node(s),querySelectorAll:()=>['daily','visual','unlimited','gauntlet'].map(x=>els[x]),createElement:node,addEventListener(){}}
 setup(document,new URL(url),{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},{clipboard:{writeText:s=>shared=s}},{replaceState(){}})
 return els
}
let data={},ui=launch(undefined,data)
const click=id=>ui[id].onclick({detail:1})
const submit=()=>ui['test-form'].onsubmit({preventDefault(){}})
function fill(p){
 snapshot().r.proof.forEach((value,i)=>{if(p.fn(value))ui.tiles.children[i].onclick()})
 assert(!ui.confirm.disabled,p.id)
}
function answer(correct=true){
 fill(snapshot().p)
 if(!correct)ui.tiles.children[0].onclick()
 click('confirm')
}
function solve(){
 click('begin-verify')
 answer()
 assert(snapshot().r.win)
}
const {all,pickProof}=snapshot()
assert.equal(all.length,143)
for(const p of all){
 const tests=p.samples.map(value=>({value}))
 const proof=pickProof(p,{tests,seen:[]})
 assert.equal(new Set([...p.samples,...proof]).size,12,p.id)
 assert(proof.filter(p.fn).length>=3&&proof.filter(p.fn).length<=5,p.id)
 ui=launch('https://example.test/?play=v1-'+all.indexOf(p)+'-75')
 assert.equal(snapshot().p.id,p.id)
 click('begin-verify')
 assert(ui.confirm.disabled)
 const first=snapshot().r.proof
 click('back')
 click('begin-verify')
 assert.deepEqual(snapshot().r.proof,first)
 assert.equal(ui.picked.textContent,'0 selected')
 click('confirm')
 assert.equal(snapshot().r.wrong,0)
 ui.tiles.children[0].onclick()
 assert.equal(ui.picked.textContent,'1 selected')
 ui.tiles.children[0].onclick()
 assert(ui.confirm.disabled)
 for(const extra of [false,true]){
   fill(p)
   const i=snapshot().r.proof.findIndex(x=>p.fn(x)!==extra)
   ui.tiles.children[i].onclick()
   click('confirm')
   assert(!snapshot().r.win,p.id)
   if(!extra)click('begin-verify')
 }
 assert.equal(snapshot().r.wrong,2)
 solve()
}
ui=launch(undefined,data)
click('begin-verify')
fill(snapshot().p)
click('back')
click('begin-verify')
assert(!ui.confirm.disabled)
ui=launch(undefined,data)
click('confirm')
assert(snapshot().r.win)
assert.equal(ui['streak-stat'].textContent,1)
click('visual')
ui.keys.children[0].onclick()
submit()
submit()
assert.equal(snapshot().r.tests.length,5)
click('hint')
click('begin-verify')
answer(false)
assert.equal(snapshot().score(snapshot().r),63)
ui=launch(undefined,data)
click('visual')
assert.equal(snapshot().score(snapshot().r),63)
solve()
click('share')
assert(!shared.includes(snapshot().p.rule))
const link=shared.split('\n').at(-1)
ui=launch(link)
assert.equal(snapshot().mode,'challenge')
assert(!snapshot().r.win)
solve()
assert(ui.answer.textContent.includes('beat your friend'))
ui=launch(undefined,data)
click('gauntlet')
for(let j=0;j<3;j++){
 click('begin-verify')
 answer(false)
 assert.equal(snapshot().run.lives,2-j)
}
assert(snapshot().r.lost)
click('next')
for(let j=0;j<5;j++){
 assert.equal(snapshot().run.step,j)
 solve()
 if(j!==4)click('next')
}
assert.equal(snapshot().run.total,500)
assert.equal(snapshot().store.record,500)
console.log('143 proofs and completions, streak, shapes, duplicates, score, reload, fresh challenge, loss, restart and 500-point Gauntlet passed')

click('motion')
ui=launch(undefined,data)
assert.equal(ui.motion.textContent,'Resume scenery')
click('unlimited')
click('begin-verify')
click('back')
ui.guess.value='Mango'
submit()
click('begin-verify')
assert(!snapshot().r.proof.some(x=>x.toLowerCase()==='mango'))
console.log('Motion preference and retesting passed')

assert.equal(all[107].id,'shape-0')
assert.equal(all[118].id,'shape-11')
assert.equal(new Set(all.map(p=>p.id)).size,143)
const added=all.slice(119)
for(const kind of ['word','number','shape']){
 assert.equal(added.filter(p=>p.kind===kind).length,8)
}
for(const p of added){
 assert.deepEqual(p.samples.map(p.fn),[true,false,true,false],p.id)
}
let progress={}
ui=launch(undefined,progress)
click('fresh-pack')
const current=snapshot().idx
assert(current>=119)
click('hint')
assert.equal(ui['today-stat'].textContent,85)
click('begin-verify')
ui.tiles.children[0].onclick()
ui=launch(undefined,progress)
click('fresh-pack')
assert.equal(snapshot().idx,current)
assert.equal(ui.picked.textContent,'1 selected')
ui.tiles.children[0].onclick()
answer()
const seen=new Set([current])
for(let i=1;i<24;i++){
 click('next')
 assert(!seen.has(snapshot().idx))
 seen.add(snapshot().idx)
 assert.equal(ui['today-stat'].textContent,100)
 solve()
}
assert.equal(ui['#result h3'].textContent,'All 24 rules solved!')
click('share')
ui=launch(shared.split('\n').at(-1))
assert(seen.has(snapshot().idx))
assert.equal(snapshot().mode,'challenge')
ui=launch(undefined,progress)
click('fresh-pack')
assert(!snapshot().r.win)
solve()
ui=launch('https://example.test/?play=v1-0-75')
assert.equal(ui['today-stat'].textContent,100)
for(const input of ['?','Apple']){
 ui.guess.value=input
 submit()
 assert.equal(ui['today-stat'].textContent,100)
}
ui.guess.value='Rabbit'
submit()
assert.equal(ui['today-stat'].textContent,98)
click('hint')
assert.equal(ui['today-stat'].textContent,83)
for(const pts of [63,43,23,3,0]){
 click('begin-verify')
 answer(false)
 assert.equal(ui['today-stat'].textContent,pts)
}
assert.equal(ui.remaining.style.transform,'scaleX(0)')
assert.equal(ui['test-price'].textContent,'Free')
solve()
assert.equal(ui['today-stat'].textContent,0)
assert.match(ui.ledger.textContent,/Score stops at 0/)
console.log('New pack, resume, replay, score display, floor and puzzle links passed')

const {varyScene}=snapshot()
for(const [name,keys] of Object.entries({wind:2,altitude:3,flight:3,pass:1,coast:2,breeze:2,drift:0,swing:0,sparkle:0})){
 const vars=new Map()
 let rate
 const target={style:{setProperty:(k,v)=>vars.set(k,v)},getAnimations:()=>[{animationName:name,updatePlaybackRate:r=>rate=r}]}
 varyScene({type:'animationiteration',animationName:name,target})
 assert.equal(vars.size,keys)
 if(['wind','flight','pass','drift','swing','sparkle'].includes(name))assert(rate>=.84&&rate<=1.16)
}
console.log('Scenery variations and timing passed')

const newPlayer={}
ui=launch(undefined,newPlayer)
assert.equal(ui.lesson.hidden,false)
assert.equal(ui.board.hidden,true)
click('continue')
assert.equal(ui['demo-test'].hidden,false)
click('demo-submit')
const choose=i=>ui['demo-tiles'].children[i].onclick()
choose(0)
click('continue')
assert.match(ui['demo-feedback'].textContent,/Fish/)
choose(0)
choose(1)
click('continue')
assert.match(ui['demo-feedback'].textContent,/GG/)
choose(2)
click('continue')
assert.match(ui['lesson-title'].textContent,/found the rule/)
click('continue')
assert.equal(ui.board.hidden,false)
assert.equal(ui['today-stat'].textContent,100)
assert.equal(snapshot().r.tests.length,4)
assert.equal(snapshot().r.wrong,0)
assert.match(ui['puzzle-name'].textContent,/^(Words|Numbers|Shapes)$/)
ui=launch(undefined,newPlayer)
assert.notEqual(ui.lesson.hidden,false)
click('hint')
click('replay-lesson')
click('dismiss')
assert.equal(ui['today-stat'].textContent,85)
ui=launch('https://example.test/?play=v1-101-70')
assert.notEqual(ui.lesson.hidden,false)
assert.equal(snapshot().idx,101)
console.log('Guided practice, errors, skip, persistence and challenge routing passed')
