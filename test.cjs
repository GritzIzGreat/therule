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
function answer(correct=true){
 const {p,r}=snapshot()
 click(p.fn(r.proof[r.step])===correct?'verify-yes':'verify-no')
}
function solve(){
 click('begin-verify')
 for(let i=0;i<3;i++)answer()
 assert(snapshot().r.win)
}
const {all,pickProof}=snapshot()
assert.equal(all.length,119)
for(const p of all){
 const tests=p.samples.map(value=>({value}))
 const proof=pickProof(p,{tests,seen:[]})
 assert.equal(new Set([...p.samples,...proof]).size,7,p.id)
 assert(proof.some(p.fn)&&proof.some(x=>!p.fn(x)),p.id)
 ui=launch('https://example.test/?play=v1-'+all.indexOf(p)+'-75')
 assert.equal(snapshot().p.id,p.id)
 solve()
}
ui=launch(undefined,data)
solve()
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
