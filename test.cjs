const assert=require('node:assert/strict')
const {discover,master,waitTU,meters,parseAttrs}=require('./models.js')
for(const a of ['send','reply']) for(const b of ['active','listen']){
 assert.equal(discover(a,b,'Photo-share','photo-share','jpg','jpg')[0],!(a==='reply'&&b==='listen'))
 assert.equal(discover(a,b,'a','b','','')[0],false)
 assert.equal(discover(a,b,'a','a','red','blue')[0],false)
}
assert.equal(discover('send','listen','a','a','','red')[0],false)
assert.equal(master(100,42,'02:00:00:00:00:11'),'642a110000000002')
assert.deepEqual([0,15,16,100,511,512,1023].map(waitTU),[0,0,496,412,1,0,1])
assert.equal(meters(16020,16000).toFixed(3),'2.998')
assert.deepEqual(parseAttrs('00 02 00 64 2A 02 06 00 A1 B2 C3 D4 E5 F6').map(o=>o.offset),[0,5])
for(const str of ['','0002','00 02 00 64','00 01 00 01','AB GG','03 01 00 11','02 01 00 11','000200111'])assert.throws(()=>parseAttrs(str))
const {attributes}=require('./models.js')
const bytes=(id,payload)=>[id.toString(16).padStart(2,'0'),payload.split(' ').length.toString(16).padStart(2,'0'),'00',payload].join(' ')
assert.equal(new Set(attributes.map(a=>a[0])).size,attributes.length)
for(const [id,name,payload] of attributes){
 const sample=bytes(id,payload)
 const [a,b]=parseAttrs(sample+' FE 00 00')
 assert.equal(a.name,name)
 assert.equal(b.offset,a.len+3)
 let cursor=0
 for(const [,pos,v] of a.fields){assert.equal(pos,cursor);cursor+=v.length}
 assert.equal(cursor,b.offset)
 assert.deepEqual(a.fields.flatMap(f=>f[2]),sample.split(' ').map(x=>parseInt(x,16)))
 for(let n=1;n<cursor;n++)assert.throws(()=>parseAttrs(sample.slice(0,3*n)))
}
const sda='11 22 33 44 55 66 01 00 '
for(const [id,p] of [[3,sda+'04 02 02 00'],[3,sda+'10 01'],[14,'01 00 01'],[14,'01 00 00 01 00 00'],[18,'01 00 00 07 00 01 10 00 00 02 15 00'],[19,'00 00 00 00 00 00 01 01 00 00 01'],[16,'01 01 00 02 00 00 00 00 01 01 00'],[26,'08'],[44,'01 22 00 01 00 04 01 00 00']])assert.throws(()=>parseAttrs(bytes(id,p)+' FE 00 00'))
for(const [id,p] of [[3,sda+'5C 00 00 01 00 01 00 00'],[14,'01 00 03 00 00 00 00 01'],[18,'01 00 00 03 00 01 00 00 03 00 02 00 00'],[26,'00'],[44,'01 12 01 00 00'],[44,'01 01 00 08 00']])assert.equal(parseAttrs(bytes(id,p))[0].id,id)
assert.equal(parseAttrs('FF 00 01'+' 00'.repeat(256))[0].len,256)
console.log('NAN model tests passed · '+attributes.length+' attribute fixtures')
const {clusterGrade,matchesFilter,fieldMeaning}=require('./models.js')
assert.equal(clusterGrade('1','524287'),1n<<64n)
assert.equal(clusterGrade('1','524288'),(1n<<64n)+524288n)
assert.throws(()=>clusterGrade('255','18446744073709551616'))
assert.throws(()=>clusterGrade('256','0'))
for(const [p,s,want] of [['a,b','a',true],['a','a,b',false],['','*',true],['a,*','a,b',true],['a,b','*,a',false],['a','',true]])assert.equal(matchesFilter(p,s),want)
assert.equal(fieldMeaning(44,'Type / Status',[0x22]),'响应 · 稍后重试')
assert.equal(fieldMeaning(18,'Time Bitmap Control',[0x59,0]),'32 TU/位 · 起点 16 TU · 周期 512 TU')
assert.equal(fieldMeaning(11,'Condensed Country String',[60,62]),'非大写字母组合')
assert.match(fieldMeaning(42,'Extended Capabilities',[0,3]),/Setup 1.*Caching 1/)
assert.match(fieldMeaning(41,'NDP Control',[32]),/GTK Required 1/)
for(const [id,p] of [[18,'01 00 00 04 00 01 00 20 02'],[20,'01 00 00 02'],[27,'01 00 00 02 01 02'],[29,'00 01 02 00'],[34,'00 01'],[35,'02 00 01 01 FF'],[41,'01 00 00 02 00 00 00 00 01 01 00 00 01 00 00']])assert.throws(()=>parseAttrs(bytes(id,p)))
for(const [id,p] of [[18,'01 00 00 07 00 01 00 11 51 20 00 01'],[20,'01 00 00 02 00 00 00 01 01'],[27,'01 00 00 06 01 02 03 00 00 00 01 01'],[41,'01 00 00 02 00 00 00 00 01 01 00 01 03 00 50 6F 9A']])assert.equal(parseAttrs(bytes(id,p))[0].id,id)
// Check the shared classic-script scope used by index.html and all stable links.
const fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])
const ctx=vm.createContext({})
scripts.forEach(f=>{
 const script=new vm.Script(read(f),{filename:f})
 if(f!=='app.js')script.runInContext(ctx)
})
const data=vm.runInContext('({chapters,modulesIndex,sources,experiments,notes,fixture,labForm})',ctx)
const ids=data.modulesIndex.flatMap(m=>m[1]).sort((a,b)=>a-b)
assert.equal(ids.join(','),data.chapters.map((_,i)=>i+1).join(','))
assert.equal(data.modulesIndex.length,15)
assert.ok(data.chapters.length>=20)
for(const c of data.chapters){
 assert.equal(c.length,10)
 assert.ok(data.experiments[c[3]]&&data.sources[c[4]])
}
for(const a of attributes){
 assert.ok(data.chapters[a[4]-1])
 assert.equal(parseAttrs(data.fixture(a))[0].id,a[0])
}
data.experiments.forEach((_,n)=>assert.ok(data.labForm(n)&&data.notes[n]))
console.log(data.chapters.length+' articles and '+data.experiments.length+' lab forms checked')
