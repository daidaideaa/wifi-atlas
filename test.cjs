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
const digest=f=>require('node:crypto').createHash('sha256').update(read(f)).digest('hex').slice(0,12)
const html=read('index.html')
const stamped=html.replace(/(src|href)="([a-z]+\.(?:js|css))(?:\?v=\w+)?"/g,(_,attr,f)=>attr+'="'+f+'?v='+digest(f)+'"')
if(process.argv.includes('--stamp'))fs.writeFileSync(__dirname+'/index.html',stamped)
else assert.ok(stamped===html,'Assets changed. Run node test.cjs --stamp before committing.')
const scripts=[...stamped.matchAll(/<script src="([^"?]+)\?v=\w+"/g)].map(m=>m[1])
assert.equal(scripts.length,5)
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
const {pairingScenario,pathScenario,latencyStats}=require('./models.js')
assert.equal(pathScenario('new','reject','ok')[0].length,2)
assert.equal(pathScenario('new','accept','pending')[0].length,3)
assert.equal(pathScenario('reuse','accept','lost')[3],false)
assert.equal(pathScenario('reuse','accept','refused')[0].at(-1)[1],'TCP RST')
assert.equal(pairingScenario('known','reject','ok')[0].length,2)
assert.equal(pairingScenario('new','retry','fail')[3],false)
assert.equal(pairingScenario('new','reject','ok')[3],false)
assert.deepEqual(latencyStats('100, 30，50 - 101',100),{success:3,total:5,p50:50,p95:100,failed:1,late:1})
assert.equal(latencyStats('- -',500).p95,null)
for(const bad of ['','','1e3','-20','NaN','100ms'])assert.throws(()=>latencyStats(bad,1000))
// A changed length or control byte must never consume the sentinel attribute.
// Successful structural parses must preserve every byte, including unknown data.
let variants=0
for(const [id,,payload] of attributes){
 const bytes=Buffer.from(payload.replaceAll(' ',''),'hex')
 for(let i=0;i<bytes.length;i++){
  for(const value of [0,1,3,4,8,16,32,64,128,255]){
   const stream=Buffer.from([id,bytes.length,0,...bytes,254,0,0])
   stream[i+3]=value
   variants++
   let decoded
   try{decoded=parseAttrs(stream.toString('hex'))}
   catch(e){assert.match(e.message,/^偏移 /);continue}
   assert.equal(decoded.length,2)
   assert.equal(decoded[1].id,254)
   assert.deepEqual(Buffer.from(decoded.flatMap(a=>a.fields.flatMap(f=>f[2]))),stream)
  }
 }
}
console.log(variants+' single-byte variants checked for structural boundaries')
const {parsePacket,exampleFrames,samplePcap}=require('./models.js')
const pcap=Buffer.from(samplePcap())
assert.equal(pcap.readUInt32LE(20),105)
let record=24
exampleFrames.forEach(([,raw],i)=>{
 const rows=parsePacket(raw,'mac'),frame=Buffer.from(raw.replaceAll(' ',''),'hex')
 assert.deepEqual(rows.filter(a=>a.id!==null).map(a=>a.offset),[[42,47],[30,42],[31]][i])
 assert.deepEqual(Buffer.from(rows.flatMap(x=>x.fields.flatMap(f=>f[2]))),frame)
 assert.equal(pcap.readUInt32LE(record+8),frame.length)
 assert.deepEqual(pcap.subarray(record+16,record+16+frame.length),frame)
 record+=16+frame.length
 const start=i?24:36
 assert.deepEqual(parsePacket(raw.slice(start*3),i?'action':'ies').filter(x=>x.id!==null).map(a=>a.id),rows.filter(x=>x.id!==null).map(a=>a.id))
 for(let j=0;j<frame.length;j++){
  // A Publish cut precisely before its optional extension remains parseable.
  if(i===1&&j===42)continue
  assert.throws(()=>parsePacket(raw.slice(0,j*3),'mac'),/偏移|完整字节|只接受/)
 }
})
assert.equal(record,pcap.length)
for(const raw of ['D0 40','D0 04','D0 80','D0 01','08 00'])assert.throws(()=>parsePacket(raw+exampleFrames[1][1].slice(5),'mac'))
const ie='DD 09 50 6F 9A 13 00 02 00 64 2A'
assert.deepEqual(parsePacket('00 00 '+ie+' '+ie,'ies').filter(x=>x.id===0).map(a=>a.offset),[8,19])
assert.throws(()=>parsePacket(ie.replace('DD 09','DD 08')+' 00 00','ies'),/偏移 6/)
assert.throws(()=>parsePacket(ie.replace('DD 09','DD 0A'),'ies'),/偏移 0/)
assert.throws(()=>parsePacket('04 09 50 6F 9A 18','action'),/Subtype/)
assert.throws(()=>parsePacket('04 09 50 6F 9A 12','action'),/SDF/)
assert.throws(()=>parsePacket('04 09 00 00 00 13','action'),/OUI/)
assert.match(fieldMeaning(14,'SDEA Control',[0x44,4]),/GTK Required 1/)
assert.match(fieldMeaning(14,'SDEA Control',[0x44,0]),/GTK Required 0/)
assert.match(parseAttrs('2E 01 00 00')[0].name,/Power Envelope/)
console.log('802.11 containers, headers, truncation and PCAP records checked')
const {bootstrapLabels,bootstrapPairs}=require('./models.js')
assert.deepEqual(bootstrapPairs(2,2),[])
assert.deepEqual(bootstrapPairs(1,1),[[0,0]])
assert.deepEqual(bootstrapPairs(0x1e,0x1e0),[[1,5],[2,6],[3,7],[4,8]])
assert.deepEqual(bootstrapPairs(0xc000,0xc000),[])
assert.deepEqual(bootstrapLabels(0x4080),['扫描二维码','服务管理'])
assert.match(fieldMeaning(42,'Extended Capabilities',[0x0e,0]),/未声明/)
assert.match(fieldMeaning(42,'Extended Capabilities',[0x05,0]),/编码 2/)
const ulw='01 00 00 04 00 00 00 08 00 00 00 20 00 00 02 00'
for(const suffix of ['',' 00 02',' 01 51 20 00 01',' 02 51 20 00 01 00 01']){
 assert.equal(parseAttrs(bytes(23,ulw+suffix)+' 00 02 00 64 2A')[1].id,0)
}
for(const suffix of [' 00',' 01 51 20 00',' 02 51 20 00 01 00'])assert.throws(()=>parseAttrs(bytes(23,ulw+suffix)+' 00 02 00 64 2A'))
assert.equal(fieldMeaning(23,'Starting Time',[255,255,255,255]),'4294967295')
// Prevent evidence drift when extending ordered article/source arrays.
const evidence=vm.runInContext('v4Evidence',ctx)
for(const [chapter,clause,topic,label,source] of evidence){
 assert.ok(data.chapters[chapter-1]&&clause&&topic&&label)
 assert.match(data.sources[source][3],/^https:\/\//)
}
for(const [section,aidl] of [['§7.6.1.1','NanPairingRequest'],['§7.6.1.2','NanRespondToPairingIndicationRequest'],['§7.6.1.3','NanPairingRequestInd'],['§7.6.1.4','NanPairingConfirmInd'],['§9.5.21.6','NanIdentityResolutionAttribute'],['§9.5.21.7 表 128','NanBootstrappingMethod']]){
 const item=evidence.find(e=>e[1]===section)
 assert.ok(data.sources[item[4]][3].endsWith('/'+aidl+'.aidl'))
}
const {resolveSchedule,scheduleSwitch}=require('./models.js')
const old=resolveSchedule('00'.repeat(32),[2437]),fresh=resolveSchedule('00'.repeat(32),[5180])
const peer=resolveSchedule('01'.repeat(32),[5180,2437])
assert.deepEqual(old,peer)
for(const raw of ['FF'.repeat(33),'FF'.repeat(31),'00'.repeat(31)+'01'])assert.throws(()=>resolveSchedule(raw,[2437]))
for(let n=0;n<32;n++){
 for(const mode of ['success','immediate','failed','pending']){
  const {boundary,slots}=scheduleSwitch(old,fresh,peer,n,mode)
  assert.equal(boundary,n+(mode==='immediate'?0:2))
  assert.equal(slots.filter(x=>x.match==='common').length,boundary)
  assert.equal(slots[boundary].match,['pending','failed'].includes(mode)?'unknown':'different')
 }
}
assert.equal(scheduleSwitch(old,fresh,resolveSchedule('FF'.repeat(32),[]),0,'success').slots[1].match,'idle')
assert.throws(()=>scheduleSwitch(old,fresh,peer,32,'success'))
