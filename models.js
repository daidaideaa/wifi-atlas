const norm=s=>s.replace(/[A-Z]/g,c=>c.toLowerCase())
const valid=s=>/^[A-Za-z0-9.-]{1,255}$/.test(s)
function discover(pub,sub,a,b,fa,fb){
 if(!valid(a)||!valid(b))return [false,'服务名不符合演示范围','请使用 1 到 255 个英文字母、数字、点或连字符。']
 if(pub==='reply'&&sub==='listen')return [false,'双方都在等待','发布端只响应请求，订阅端只监听。改为主动订阅，或让发布端主动通告。']
 if(norm(a)!==norm(b))return [false,'服务名不匹配','检查拼写与分隔符。普通服务名中的 ASCII 大小写不影响匹配。']
 if(fa&&fb&&fa!==fb)return [false,'过滤项不同','模型只对比一个区分大小写的过滤项。改为相同值后再观察。']
 return [true,'可以发现服务',pub==='reply'?'订阅端主动发出 Subscribe，发布端返回匹配的 Publish。':'订阅端可以从发布端主动发出的 Publish 中发现服务。']
}
function master(p,r,addr){
 const bytes=addr.split(':').reverse().join('')
 return [p,r].map(x=>Number(x).toString(16).padStart(2,'0')).join('')+bytes
}
function waitTU(t){let phase=t%512;return phase<16?0:512-phase}
const meters=(rt,reply)=>(rt-reply)*.149896229
function parseAttrs(raw){
 if(!/^[0-9a-f\s:]+$/i.test(raw))throw Error('只接受十六进制字节、空格和冒号。')
 let s=raw.replace(/[\s:]/g,'')
 if(!s||s.length%2)throw Error('请提供完整字节，每个字节由两个十六进制字符组成。')
 let b=s.match(/../g).map(x=>parseInt(x,16)),result=[]
 for(let i=0;i<b.length;){
  if(i+3>b.length)throw Error('偏移 '+i+' 的属性头不足 3 字节。')
  let id=b[i],len=b[i+1]+256*b[i+2],end=i+3+len
  if(end>b.length)throw Error('偏移 '+i+' 声明了 '+len+' 字节载荷，但只剩 '+(b.length-i-3)+' 字节。')
  let v=b.slice(i+3,end),name=['Master Indication','Cluster','Service ID List','Service Descriptor'][id]||'未解码的属性'
  if((id===0&&len!==2)||(id===1&&len!==13)||(id===2&&len%6)||(id===3&&len<9))throw Error('偏移 '+i+' 的 '+name+' 载荷长度不符。')
  const field=(k,pos,n)=>[k,i+3+pos,v.slice(pos,pos+n)]
  let fields=id===0?[field('Master Preference',0,1),field('Random Factor',1,1)]:id===1?[field('Anchor Master Information',0,13)]:id===2?Array.from({length:len/6},(_,j)=>field('Service ID '+(j+1),j*6,6)):id===3?[field('Service ID',0,6),field('Instance ID',6,1),field('Requestor Instance ID',7,1),field('Service Control',8,1),...(len>9?[field('可选字段',9,len-9)]:[])]:[field('原始载荷',0,len)]
  result.push({name,id,len,offset:i,fields:[['Attribute ID',i,[id]],['Length',i+1,b.slice(i+1,i+3)],...fields]})
  i=end
 }
 return result
}
if(typeof module!=='undefined')module.exports={discover,master,waitTU,meters,parseAttrs}
