const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const setup=new Function('document','location','localStorage','navigator','history',code.replace(/\}\)\(\);\s*$/, 'globalThis.snapshot=()=>({all,r,p,mode,idx,run,store,pickProof,score,varyScene});})();'))
let shared
function launch(url='https://example.test/',storage={},practice=false){
 function node(id){
   return {id,style:{},children:[],classList:{toggle(){}},setAttribute(){},append(el){this.children.push(el)},prepend(el){this.children.unshift(el)},replaceChildren(...els){this.children=els},focus(){},scrollIntoView(){}}
 }
 const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],node(m[1])]))
 const document={getElementById:id=>els[id],querySelector:s=>els[s]??=node(s),querySelectorAll:()=>['daily','visual','unlimited','gauntlet'].map(x=>els[x]),createElement:node,addEventListener(){}}
 setup(document,new URL(url),{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},{clipboard:{writeText:s=>shared=s}},{replaceState(){}})
 if(!practice&&els.lesson.hidden===false)els.dismiss.onclick()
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
assert(!html.includes('fresh-pack'))
for(const [mode,field,first,count] of [['unlimited','freeIndex',107,16],['visual','shapeIndex',12,8]]){
 for(let i=0;i<count;i++){
   const progress={'therule-v01':JSON.stringify({[field]:first+i})}
   ui=launch(undefined,progress)
   click(mode)
   assert(added.some(q=>q.id===snapshot().p.id))
   const current=snapshot().idx
   click('hint')
   click('begin-verify')
   ui.tiles.children[0].onclick()
   ui=launch(undefined,progress)
   click(mode)
   assert.equal(ui.picked.textContent,'1 selected')
   ui.tiles.children[0].onclick()
   answer()
   click('share')
   ui=launch(shared.split('\n').at(-1))
   assert.equal(snapshot().idx,current)
 }
}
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
console.log('Expanded catalogue, resume, score display, floor and puzzle links passed')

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
ui=launch(undefined,newPlayer,true)
assert.equal(ui.lesson.hidden,false)
assert.equal(ui.board.hidden,true)
assert.equal(ui.modes.hidden,true)
assert.equal(snapshot().store.demoStatus,undefined)
click('continue')
ui=launch(undefined,newPlayer,true)
assert.equal(ui.lesson.hidden,false)
assert.equal(ui['lesson-progress'].textContent,'Step 1 of 4')
click('continue')
assert.equal(ui['demo-test'].hidden,false)
click('demo-submit')
assert.equal(ui.tree.hidden,false)
assert.equal(ui.continue.textContent,'I know the rule →')
click('previous')
assert.equal(ui.tree.hidden,true)
click('demo-submit')
click('continue')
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
assert.equal(ui.coach.hidden,false)
assert.equal(snapshot().store.demoStatus,'completed')
assert.equal(ui.modes.hidden,false)
assert.equal(ui['today-stat'].textContent,100)
assert.equal(snapshot().r.tests.length,4)
assert.equal(snapshot().r.wrong,0)
assert.match(ui['puzzle-name'].textContent,/^(Words|Numbers|Shapes)$/)
ui=launch(undefined,newPlayer,true)
assert.notEqual(ui.lesson.hidden,false)
click('hint')
click('replay-lesson')
click('dismiss')
assert.equal(ui['today-stat'].textContent,85)
const sharedPlayer={}
ui=launch('https://example.test/?play=v1-101-70',sharedPlayer,true)
assert.equal(ui.lesson.hidden,false)
click('dismiss')
assert.equal(snapshot().store.demoStatus,'skipped')
assert.equal(snapshot().mode,'challenge')
assert.equal(ui.board.hidden,false)
assert.equal(snapshot().idx,101)
console.log('Guided practice, errors, skip, persistence and challenge routing passed')

ui=launch(undefined,sharedPlayer,true)
assert.notEqual(ui.lesson.hidden,false)
ui=launch('https://example.test/?mode=gauntlet',{},true)
assert.equal(ui.lesson.hidden,false)
click('dismiss')
assert.equal(snapshot().run.lives,3)
assert.equal(snapshot().mode,'gauntlet')
const legacy={'therule-v01':JSON.stringify({learned:true,record:475,drafts:{old:{}}})}
ui=launch(undefined,legacy,true)
assert.equal(ui.lesson.hidden,false)
click('dismiss')
assert.equal(snapshot().store.record,475)
click('unlimited')
ui.guess.value='Tulip'
submit()
assert.match(ui.coach.textContent,/I know the rule/)
click('begin-verify')
assert(ui.coach.hidden)
ui.tiles.children[2].onclick()
const before=JSON.stringify(snapshot().r)
click('replay-lesson')
click('dismiss')
assert.equal(JSON.stringify(snapshot().r),before)
assert.equal(ui.picked.textContent,'1 selected')
console.log('Cold start, interrupted demo, legacy saves, mode links, coaching and replay passed')
