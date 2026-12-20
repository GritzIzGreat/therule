const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const setup=new Function('document','location','localStorage','navigator','history',code.replace(/\}\)\(\);\s*$/, 'globalThis.snapshot=()=>({all,r,p,mode,idx,run,store,pickProof,score});})();'))
let shared
function launch(url='https://example.test/',storage={}){
 function node(id){
   return {id,children:[],classList:{toggle(){}},setAttribute(){},append(el){this.children.push(el)},prepend(el){this.children.unshift(el)},replaceChildren(...els){this.children=els},focus(){},scrollIntoView(){}}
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
 const [kind,param]=p.kind==='shape'?[p.id]:({three:'multiple-3',five:'lastdigit-5',vowelcount:'vowelcount-2'}[p.id]||p.id.replace('vowels-','vowelcount-')).split('-')
 assert(ui.theory.children.some(x=>x.value===kind),p.id)
 ui.theory.value=kind
 ui.theory.onchange()
 if(param){ui.parameter.value=param;ui.parameter.oninput()}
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
assert.equal(all.length,119)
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
 fill(p)
 ui.theory.value=p.kind==='shape'?(p.id==='shape-0'?'shape-1':'shape-0'):p.kind==='word'?(p.id==='ends'?'length':'ends'):(p.id==='prime'?'odd':'prime')
 ui.theory.onchange()
 click('confirm')
 assert.equal(snapshot().r.wrong,1)
 assert(!snapshot().r.win)
 click('begin-verify')
 answer(false)
 assert.equal(snapshot().r.wrong,2)
 solve()
}
ui=launch(undefined,data)
click('begin-verify')
fill(snapshot().p)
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
console.log('119 proofs and completions, streak, shapes, duplicates, score, reload, fresh challenge, loss, restart and 500-point Gauntlet passed')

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
