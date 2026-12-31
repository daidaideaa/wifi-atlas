const assert=require('node:assert/strict')
const {discover,master,waitTU,meters,parseAttrs}=require('./models.js')
for(const a of ['send','reply']) for(const b of ['active','listen']){
 assert.equal(discover(a,b,'Photo-share','photo-share','jpg','jpg')[0],!(a==='reply'&&b==='listen'))
 assert.equal(discover(a,b,'a','b','','')[0],false)
 assert.equal(discover(a,b,'a','a','red','blue')[0],false)
}
assert.equal(discover('send','listen','a','a','','red')[0],true)
assert.equal(master(100,42,'02:00:00:00:00:11'),'642a110000000002')
assert.deepEqual([0,15,16,100,511,512,1023].map(waitTU),[0,0,496,412,1,0,1])
assert.equal(meters(16020,16000).toFixed(3),'2.998')
assert.deepEqual(parseAttrs('00 02 00 64 2A 02 06 00 A1 B2 C3 D4 E5 F6').map(o=>o.offset),[0,5])
for(const str of ['','0002','00 02 00 64','00 01 00 01','AB GG','03 01 00 11','02 01 00 11','000200111'])assert.throws(()=>parseAttrs(str))
console.log('NAN model tests passed')
