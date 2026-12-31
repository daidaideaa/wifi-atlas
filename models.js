const norm=s=>s.replace(/[A-Z]/g,c=>c.toLowerCase())
const valid=s=>/^[A-Za-z0-9.-]{1,255}$/.test(s)
function discover(pub,sub,a,b,fa,fb){
 if(!valid(a)||!valid(b))return [false,'服务名不符合演示范围','请使用 1 到 255 个英文字母、数字、点或连字符。']
 if(pub==='reply'&&sub==='listen')return [false,'双方都在等待','发布端只响应请求，订阅端只监听。改为主动订阅，或让发布端主动通告。']
 if(norm(a)!==norm(b))return [false,'服务名不匹配','检查拼写与分隔符。普通服务名中的 ASCII 大小写不影响匹配。']
 if(!matchesFilter(fa,fb))return [false,'过滤项不同','核对项数与顺序。订阅项逐位对照发布项，星号通配，空项请删除。']
 return [true,'可以发现服务',pub==='reply'?'订阅端主动发出 Subscribe，发布端返回匹配的 Publish。':'订阅端可以从发布端主动发出的 Publish 中发现服务。']
}
function master(p,r,addr){
 const bytes=addr.split(':').reverse().join('')
 return [p,r].map(x=>Number(x).toString(16).padStart(2,'0')).join('')+bytes
}
function waitTU(t){let phase=t%512;return phase<16?0:512-phase}
const meters=(rt,reply)=>(rt-reply)*.149896229
// ID, display name, synthetic payload, interpretation, related article (one-based).
const attributes=[
 [0,'Master Indication','64 2A','固定 2 B。先比较偏好，再比较随机因子。还需接口地址才能还原排名。',3],
 [1,'Cluster','11 00 00 00 00 02 2A 64 01 00 02 00 00','8 B 锚点排名、跳数与 4 B 时间信息。结合连续信标判断记录是否更新。',2],
 [2,'Service ID List','11 22 33 44 55 66','每 6 B 一个摘要。仅凭摘要无法判定具体的服务实例。',7],
 [3,'Service Descriptor · SDA','11 22 33 44 55 66 01 00 14 03 02 68 69 02 4F 4B','控制字低两位表示类型。按位 6、2、3、4 的顺序读取绑定图、匹配过滤、响应过滤和 SSI。过滤项的长度须落在过滤区内。',8],
 [14,'Service Descriptor Extension · SDEA','01 01 00 06 00 50 6F 9A 01 48 69','通过 Instance ID 找同帧 SDA。控制字低位提示 FSD，位 8 和 9 分别控制距离限制和更新指示。扩展服务信息长度含 OUI 和协议类型。',21],
 [16,'NAN Data Path · NDP','01 00 00 02 00 00 00 00 11 03 08 01','低半字节是类型，高半字节是状态。请求按控制位 3 携带 Publish ID。用发起端地址与 NDP ID 跟踪通路。',11],
 [18,'NAN Availability','01 00 00 07 00 01 10 00 00 01 15 00','条目长度不含自身。Entry Control 位 12 指示时间位图字段。频段与信道列表保留原值，不能由位图单独推断可用信道。',22],
 [19,'NAN Data Cluster · NDC','02 00 00 00 00 01 01 00 00 00 01 03','首部是 NDC ID 与控制字。按 Map ID、位图控制、长度与内容循环读取调度项。',22],
 [20,'NAN Data Link · NDL','01 00 00 00','解析到 NDL Control。后续可选调度项保留原值，不能仅凭请求断言协商成功。',12],
 [21,'NDL QoS','02 10 00','最小时隙数和最大时延为不同约束。显示原始数值，未做时间单位换算。',22],
 [26,'Ranging Information','08 01 00','位置可用性标志位 3 置位时读取最近移动指示。这个值不能换算为距离。',14],
 [27,'Ranging Setup','01 00 00 00','读取令牌、类型与状态、原因及控制字。可选 FTM 参数与调度项暂不展开。',15],
 [40,'Subscribe Service ID List','11 22 33 44 55 66','每 6 B 一项。与发布服务列表分开记录。',7],
 [41,'NDP Extension · NDPE','01 00 00 02 00 00 00 00 11 03 00','只解析公共前缀。后续 TLV 保留原值，不推断对端端口。',23],
 [42,'Device Capability Extension','00 00','能力声明用于决定接下来检查哪些条件。只显示原始控制字，不判定配对就绪。',24],
 [43,'Identity Resolution','00 01 02 03 04 05 06 07 08 11 12 13 14 15 16 17 18','版本 0 拆分 Nonce 与 Tag。仅展示边界，不认证对端身份。',24],
 [44,'Pairing Bootstrapping','01 22 00 05 00 02 AA BB 00 00','低四位 0/1/2 表示通告、请求、响应。响应高四位 0/1/2 表示接受、拒绝、稍后重试。示例展示等待值和 Cookie。',24]
]
function parseAttrs(raw){
 if(!/^[0-9a-f\s:]+$/i.test(raw))throw Error('只接受十六进制字节、空格和冒号。')
 const chunks=raw.trim().split(/[\s:]+/)
 if(chunks.some(x=>!x||x.length%2))throw Error('请提供完整字节，每个字节由两个十六进制字符组成。')
 const b=chunks.join('').match(/../g).map(x=>parseInt(x,16)),result=[]
 let p=0
 while(p<b.length){
  const offset=p,id=b[p],name=attributes.find(a=>a[0]===id)?.[1]||'未解码的属性'
  const fail=msg=>{throw Error('偏移 '+p+' · '+name+' ｜ '+msg)}
  if(p+3>b.length)fail('属性头不足 3 字节。')
  const len=b[p+1]+256*b[p+2],end=p+3+len,fields=[]
  if(end>b.length)fail('声明载荷 '+len+' B，只剩 '+(b.length-p-3)+' B。')
  function take(k,n=1,limit=end){
   if(p+n>limit)fail(k+' 需要 '+n+' B，当前区域剩 '+(limit-p)+' B。')
   if(!n)return 0
   fields.push([k,p,b.slice(p,p+n)])
   const value=b[p]+(n===2?256*b[p+1]:0)
   p+=n
   return value
  }
  take('Attribute ID');take('Length',2)
  const bitmap=()=>{take('Time Bitmap Control',2);take('Time Bitmap',take('Time Bitmap Length'))}
  const dialog=()=>{take('Dialog Token');const t=take('Type / Status');take('Reason Code');return t}
  switch(id){
   case 0:take('Master Preference');take('Random Factor');break
   case 1:take('Anchor Master Rank',8);take('Hop Count');take('AMBTT',4);break
   case 2:case 40:while(p<end)take('Service ID',6);break
   case 3:{
    take('Service ID',6);take('Instance ID');take('Requestor Instance ID')
    const c=take('Service Control')
    if(c&64)take('Binding Bitmap',2)
    if(c&4){
     const size=take('Matching Filter Length'),stop=p+size
     if(stop>end)fail('匹配过滤区越过载荷。')
     while(p<stop)take('Filter Value',take('Filter Length'),stop)
    }
    if(c&8)take('Service Response Filter',take('SRF Length'))
    if(c&16)take('Service Info',take('Service Info Length'))
    break
   }
   case 14:{
    take('Instance ID')
    const c=take('SDEA Control',2)
    if(c&256){take('Ingress Range',2);take('Egress Range',2)}
    if(c&512)take('Service Update Indicator')
    if(p<end){
     const size=take('Service Info Length',2)
     if(size<4)fail('服务信息不足 4 B。')
     take('OUI',3);take('Protocol Type');take('Service Info',size-4)
    }
    break
   }
   case 16:case 41:{
    const t=dialog()
    take('Initiator NDI',6);take('NDP ID')
    const c=take('NDP Control')
    if(id===16){
     if((t&15)===0&&(c&8))take('Publish ID')
     if(t===1||t===17)take('Responder NDI',6)
    }
    take('其余载荷',end-p);break
   }
   case 18:
    take('Sequence ID');take('Attribute Control',2)
    do{
     const size=take('Entry Length',2),stop=p+size
     if(size<3||stop>end)fail('可用性条目长度不符。')
     if(take('Entry Control',2)&4096){
      if(p+3>=stop)fail('时间位图头不完整。')
      take('Time Bitmap Control',2);take('Time Bitmap',take('Time Bitmap Length'),stop-1)
     }
     take('Band / Channel List',stop-p)
    }while(p<end)
    break
   case 19:
    take('NDC ID',6);take('NDC Control')
    do{take('Map ID');bitmap()}while(p<end)
    break
   case 20:case 27:dialog();take(id===20?'NDL Control':'Ranging Control');take('其余载荷',end-p);break
   case 21:take('Minimum Time Slots');take('Maximum Latency',2);break
   case 26:if(take('Location Availability')&8)take('Last Movement Indication',2);break
   case 42:take('Extended Capabilities',2);take('其余载荷',end-p);break
   case 43:
    if(take('Cipher Version')===0){take('Nonce',8);take('Tag',8)}
    else take('其余载荷',end-p)
    break
   case 44:{
    take('Dialog Token')
    const t=take('Type / Status')
    take(t===18?'Reason Code':'Reserved')
    if(t===34)take('Comeback After',2)
    if(end-p>2)take('Cookie',take('Cookie Length'))
    take((t&15)===2&&t>=16?'Reserved':'Bootstrapping Methods',2)
    break
   }
   default:take('原始载荷',len)
  }
  if(p!==end)fail('存在 '+(end-p)+' B 未预期数据。')
  result.push({name,id,len,offset,fields})
 }
 return result
}
if(typeof module!=='undefined')module.exports={discover,master,waitTU,meters,parseAttrs,attributes,clusterGrade,matchesFilter}
function clusterGrade(pref,tsf){
 if(!/^\d{1,3}$/.test(pref)||+pref>255||!/^\d{1,20}$/.test(tsf)||BigInt(tsf)>=1n<<64n)throw Error('偏好为 0–255，TSF 为 64 位无符号十进制微秒数。')
 return (BigInt(pref)<<64n)|((BigInt(tsf)>>19n)<<19n)
}
function matchesFilter(pub,sub){
 const split=s=>s?s.split(',').map(x=>x.trim()):[]
 const p=split(pub),s=split(sub)
 if([...p,...s].some(x=>!x))return false
 if(!p.length)return s.every(x=>x==='*')
 return s.length<=p.length&&s.every((x,i)=>x==='*'||p[i]==='*'||p[i]===x)
}
