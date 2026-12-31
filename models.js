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
 [4,'Connection Capability','01 00','连接能力位图。对照后续操作类型，不能用于判定 NDP 成功。',16],
 [5,'WLAN Infrastructure','02 00 00 00 00 01 02 00 00 00 00 02 20 03 00','BSSID 与接口地址各占 6 B。Map Control 决定位图粒度，尾字节为设备角色。',16],
 [6,'P2P Operation','01 02 00 00 00 00 01 20 03','先看 P2P 角色，再关联地址与可用时间。P2P 组网不等价于建立 NDP。',16],
 [7,'IBSS','02 00 00 00 00 01 02 00 00 00 00 02 20 03','IBSS 描述与基础设施描述有相似前缀，末尾不再读取设备角色。',16],
 [8,'Mesh','02 00 00 00 00 02 20 03 41','位图之后的 Mesh ID 单独展示，不将其作为服务摘要。',16],
 [9,'Further Service Discovery','20 03','关联进一步发现的时间图。与 0x0E 扩展描述区分。',21],
 [10,'Further Availability Map','01 02 51 06 03','按条目控制字低两位确定 4、2 或 1 B 时间位图，再进入下一条目。',22],
 [11,'Country Code','58 5A','两个 ASCII 字节。示例 XZ 表示 Apple 互通指引中的位置未知情形。',31],
 [12,'Ranging','02 00 00 00 00 01 20 00 03','MAC 地址、映射控制与测距协议之后是时间位图。另见 0x1A、0x1B。',14],
 [13,'Cluster Discovery','50 6F 9A 01 00 01 00 00 00 00 00 00 00 00 11 00 00 00 00 02 2A 64','依次查看集群标识、时间偏移和锚点排名。注意与 0x01 区分。',2],
 [15,'Device Capability','00 01 00 04 01 11 00 00 00','检查支持频段、工作模式和切换时间。字段有值不代表平台开放相应 API。',18],
 [29,'Element Container','00 00 01 41','Map ID 后按 IEEE 信息元素的单字节长度划分。内部数据不递归解析。',16],
 [30,'Extended WLAN Infrastructure','00 00 00 00 00 00 00 00 00 00 00 00 00 51 06 00 00 00 64 00','并发 AP 的信道与信标信息。示例以零值隐去地址，Operating Class 81 与信道 6 配套。',31],
 [34,'Cipher Suite Information','04 05 01 07 01','能力字节后逐项读取套件和 Publish ID。示例选择 Apple 指南列出的 5 和 7，未验证实际协商。',30],
 [35,'Security Context Information','10 00 01 01 00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F','标识长度不包含类型和 Publish ID。仅核对结构，不记录或导出数据。',13],
 [39,'Public Availability','00 00 00 01 03','逐条读取映射与时间位图。用 Map ID 关联其他可用性信息。',22],
 [221,'Vendor Specific','00 00 00 01','前三字节作为 OUI，余下数据按原值保留。示例不指向具体产品。',16],
 [14,'Service Descriptor Extension · SDEA','01 01 00 06 00 50 6F 9A 01 48 69','通过 Instance ID 找同帧 SDA。控制字低位提示 FSD，位 8 和 9 分别控制距离限制和更新指示。扩展服务信息长度含 OUI 和协议类型。',21],
 [16,'NAN Data Path · NDP','01 00 00 02 00 00 00 00 11 03 08 01','低半字节是类型，高半字节是状态。请求按控制位 3 携带 Publish ID。用发起端地址与 NDP ID 跟踪通路。',11],
 [18,'NAN Availability','01 00 00 08 00 01 10 00 00 01 15 10 02','条目长度不含自身。Entry Control 位 12 指示时间位图字段。频段与信道列表按条目计数展开，不能由位图单独推断可用信道。',22],
 [19,'NAN Data Cluster · NDC','02 00 00 00 00 01 01 00 00 00 01 03','首部是 NDC ID 与控制字。按 Map ID、位图控制、长度与内容循环读取调度项。',22],
 [20,'NAN Data Link · NDL','01 00 00 00','按控制字拆分 Peer ID、最大空闲期与不可变调度项，不能仅凭请求断言协商成功。',12],
 [21,'NDL QoS','02 10 00','最小时隙数和最大时延为不同约束。显示原始数值，未做时间单位换算。',22],
 [23,'Unaligned Schedule · ULW','01 00 00 04 00 00 00 08 00 00 00 20 00 00 02 00 01 51 20 00 01','前 16 B 为基础字段。可选控制字低两位决定读取频段、单信道条目或带辅助位图的条目。开始、持续和周期按小端原值展示。',35],
 [26,'Ranging Information','08 01 00','位置可用性标志位 3 置位时读取最近移动指示。这个值不能换算为距离。',14],
 [27,'Ranging Setup','01 00 00 00','读取令牌、类型与状态、原因及控制字。按控制位读取 FTM 参数块和调度列表。',15],
 [40,'Subscribe Service ID List','11 22 33 44 55 66','每 6 B 一项。与发布服务列表分开记录。',7],
 [41,'NDP Extension · NDPE','01 00 00 02 00 00 00 00 11 03 20 00 08 00 00 00 00 FF FE 00 00 11','按 TLV 分离 8 B 接口标识与其他服务信息，不推断对端端口。',23],
 [42,'Device Capability Extension','00 03','能力声明用于决定接下来检查哪些条件。位 0 指示 6 GHz 监管信息是否存在，置位时取位 1–3 的编码。位 8 和 9 分别用于配对设置与缓存。不能据此判定允许频段。',24],
 [43,'Identity Resolution','00 01 02 03 04 05 06 07 08 11 12 13 14 15 16 17 18','版本 0 拆分 Nonce 与 Tag。仅展示边界，不认证对端身份。',24],
 [44,'Pairing Bootstrapping','01 22 00 05 00 02 AA BB 00 00','低四位 0/1/2 表示通告、请求、响应。响应高四位 0/1/2 表示接受、拒绝、稍后重试。示例展示等待值和 Cookie。',24]
].sort((a,b)=>a[0]-b[0])
function parseHex(raw){
 if(!/^[0-9a-f\s:]+$/i.test(raw))throw Error('只接受十六进制字节、空格和冒号。')
 const chunks=raw.trim().split(/[\s:]+/)
 if(chunks.some(x=>!x||x.length%2))throw Error('请提供完整字节，每个字节由两个十六进制字符组成。')
 return chunks.join('').match(/../g).map(x=>parseInt(x,16))
}
function parseAttrs(raw){return readAttrs(parseHex(raw))}
function readAttrs(b,p=0,limit=b.length){
 const result=[]
 while(p<limit){
  const offset=p,id=b[p],name=attributes.find(a=>a[0]===id)?.[1]||({45:'S3 · 仅识别 ID',46:'Transmit Power Envelope · 仅识别 ID'})[id]||'未解码的属性'
  const fail=msg=>{throw Error('偏移 '+p+' · '+name+' ｜ '+msg)}
  if(p+3>limit)fail('属性头不足 3 字节。')
  const len=b[p+1]+256*b[p+2],end=p+3+len,fields=[]
  if(end>limit)fail('声明载荷 '+len+' B，只剩 '+(limit-p-3)+' B。')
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
   case 4:take('Connection Capability',2);break
   case 5:case 6:case 7:case 8:case 9:case 12:{
    if(id===5||id===7)take('BSSID',6)
    if(id===6)take('P2P Role')
    if(id!==9)take('MAC Address',6)
    const duration=(take('Map Control')>>4)&3
    if(duration===3)fail('保留的时间间隔编码。')
    if(id===12)take('Ranging Protocol')
    take('Availability Intervals Bitmap',4>>duration)
    if(id===5)take('Device Role')
    if(id===8)take('Mesh ID',end-p)
    break
   }
   case 10:
    take('Map ID')
    do{
     const duration=take('Map Entry Control')&3
     if(duration===3)fail('保留的时间间隔编码。')
     take('Operating Class');take('Channel');take('Availability Intervals Bitmap',4>>duration)
    }while(p<end)
    break
   case 11:take('Condensed Country String',2);break
   case 13:take('Cluster ID',6);take('Time Offset',8);take('Anchor Master Rank',8);break
   case 15:
    take('Map ID');take('Committed DW',2);take('Supported Bands');take('Operation Mode')
    take('Antennas');take('Max Channel Switch Time',2);take('Capabilities');break
   case 29:
    take('Map ID')
    while(p<end){take('Element ID');take('Element Data',take('Element Length'))}
    break
   case 30:
    take('BSSID',6);take('MAC Address',6);take('Device Role');take('Operating Class')
    take('Channel');take('Center Frequency');take('TBTT Offset',2);take('Beacon Interval',2);break
   case 34:
    take('Cipher Capabilities')
    do{take('Cipher Suite ID');take('Publish ID')}while(p<end)
    break
   case 35:
    do{
     const size=take('Identifier Length',2)
     take('Identifier Type');take('Publish ID');take('Security Context ID',size)
    }while(p<end)
    break
   case 221:take('OUI',3);take('Vendor Data',end-p);break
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
    if((t&15)===0&&(c&8))take('Publish ID')
    if(t===1||t===17)take('Responder NDI',6)
    if(id===16)take('其余载荷',end-p)
    else while(p<end){
     const type=take('TLV Type'),size=take('TLV Length',2)
     if(type===0){
      if(size!==8)fail('IPv6 接口标识应为 8 B。')
      take('IPv6 Interface Identifier',8)
     }else if(type===1){
      if(size<3)fail('服务信息缺少 OUI。')
      take('OUI',3);take('Service Info Body',size-3)
     }else take('TLV Value',size)
    }
    break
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
     const control=take('Band / Channel Control',1,stop)
     for(let j=0;j<(control>>4);j++){
      if(control&1){
       take('Operating Class',1,stop);take('Channel Bitmap',2,stop);take('Primary Channel Bitmap',1,stop)
       if(control&2)take('Auxiliary Channel Bitmap',2,stop)
      }else take('Band ID',1,stop)
     }
     if(p!==stop)fail('频段或信道条目数量与长度不符。')

    }while(p<end)
    break
   case 19:case 39:
    if(id===19){take('NDC ID',6);take('NDC Control')}
    do{take('Map ID');bitmap()}while(p<end)
    break
   case 20:case 27:{
    dialog()
    const c=take(id===20?'NDL Control':'Ranging Control')
    if(id===20){
     if(c&1)take('Peer ID')
     if(c&16)take('Max Idle Period',2)
    }else if(c&2)take('FTM Parameters',3)
    if(c&(id===20?2:4))do{take('Map ID');bitmap()}while(p<end)
    break
   }
   case 21:take('Minimum Time Slots');take('Maximum Latency',2);break
   case 23:{
    take('ULW Schedule Control',2);take('Starting Time',4);take('Duration Value',4);take('Period Value',4)
    take('Countdown');take('ULW Overwrite')
    if(p===end)break
    const type=take('ULW Control')&3
    if(type===0)take('Band ID')
    else if(type===3)take('保留格式 · 原始字节',end-p)
    else{
     take('Operating Class');take('Channel Bitmap',2);take('Primary Channel Bitmap')
     if(type===2)take('Auxiliary Channel Bitmap',2)
    }
    break
   }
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

// Display annotations never take HTML from the input.
function fieldMeaning(id,k,x){
 const v=x[0]+256*(x[1]||0)
 switch(k){
  case 'Length':return '载荷 '+v+' B，连头 '+(v+3)+' B'
  case 'Type / Status':{
   const t=v&15,s=v>>4
   if(id!==44)return 'Type '+t+' · Status '+s
   return (['通告','请求','响应'][t]||'保留类型')+(t===2?' · '+(['接受','拒绝','稍后重试'][s]||'保留状态'):'')
  }
  case 'Service Control':return [['Publish','Subscribe','Follow-up','保留类型'][v&3],...[ [64,'绑定'],[4,'过滤'],[8,'响应过滤'],[16,'SSI'] ].filter(([m])=>v&m).map(a=>a[1])].join(' · ')
  case 'SDEA Control':return 'GTK Required '+(v>>10&1)+' · 安全请求 '+(v>>6&1)+' · 数据通路请求 '+(v>>2&1)+' · FSD 请求 '+(v&1)+' · 测距请求 '+(v>>7&1)+' · 距离限制 '+(v>>8&1)
  case 'NAF Subtype':return nafTypes[v]||'未识别子类型 '+v
  case 'Protocol Type':return ({1:'Bonjour',2:'Generic',3:'CSA Matter'})[v]||'编号 '+v
  case 'Beacon Interval':return v+' TU'
  case 'Antennas':return 'TX '+(v&15)+' · RX '+(v>>4)
  case 'Capabilities':return id===15?'NDPE '+(v>>3&1)+' · S3 '+(v>>4&1):String(v)
  case 'NDP Control':return id===41?'GTK Required '+(v>>5&1):'Publish ID 标志 '+(v>>3&1)
  case 'Extended Capabilities':return 'Pairing Setup '+(v>>8&1)+' · NPK/NIK Caching '+(v>>9&1)+' · 6 GHz 监管信息'+(v&1?'编码 '+(v>>1&7):'未声明')
  case 'Starting Time':case 'Duration Value':case 'Period Value':return String(x.reduceRight((total,n)=>total*256+n,0))
  case 'Entry Control':return ['保留','Committed','Potential','Committed + Potential','Conditional','保留','Potential + Conditional','保留'][v&7]+' · 偏好 '+(v>>3&3)
  case 'Time Bitmap Control':{
   const d=v&7,period=v>>3&7
   return (d<4?(16<<d)+' TU/位':'保留粒度')+' · 起点 '+((v>>6&511)*16)+' TU · '+(period?'周期 '+(64<<period)+' TU':'不重复')
  }
  case 'Condensed Country String':return x.every(b=>b>=65&&b<=90)?String.fromCharCode(...x):'非大写字母组合'
  case 'Band ID':return ({2:'2.4 GHz',4:'4.9 / 5 GHz'})[v]||'编号 '+v
  case 'Cipher Suite ID':return ({5:'NCS-GTK-CCMP-128',7:'NCS-PK-PASN-128'})[v]||'编号 '+v
  case 'Filter Length':return v?v+' B':'零长通配'
  case 'Bootstrapping Methods':return bootstrapLabels(v).join('、')||'无置位方法'
  case 'Attribute ID':return '0x'+v.toString(16).padStart(2,'0').toUpperCase()
  case 'Anchor Master Rank':return '0x'+x.slice().reverse().map(b=>b.toString(16).padStart(2,'0')).join('')
  default:return x.length===1||/Length$|Control$|Maximum Latency|Comeback After|Beacon Interval|Max Idle Period/.test(k)?String(v):'—'
 }
}

function pathScenario(link,reply,network){
 const steps=[[1,'Data Path Request'],[0,reply==='reject'?'Response · 拒绝':'Response · 继续']]
 if(reply==='reject')return [steps,'申请被拒绝','保存原因码，检查安全配置与调度条件。此处不再等待 IP 地址。',false]
 if(link==='new')steps.push([1,'Data Path Confirm'])
 if(network==='lost')return [steps,'网络已丢失','释放旧网络上的业务资源。只在新网络就绪后才重试。',false]
 if(network==='pending')return [steps,'等待地址与端口','确认对端链路本地地址和作用域，核对服务端监听端口及传输协议。',false]
 steps.push([1,'TCP SYN'])
 if(network==='refused'){
  steps.push([0,'TCP RST'])
  return [steps,'TCP 被拒绝','抓到 RST 时先核对端口和应用监听状态。这里不代表 NAN 发现失败。',false]
 }
 steps.push([0,'SYN + ACK'],[1,'ACK'],[1,'应用请求'],[0,'首条响应'])
 return [steps,'收到业务响应','分别记录网络就绪、握手完成与收到首条业务响应的时间。',true]
}
function pairingScenario(mode,response,verification){
 const steps=[]
 if(mode==='new'){
  steps.push([1,'Bootstrap Request'])
  if(response==='reject')return [[...steps,[0,'Response · Rejected']],'对端拒绝','保存失败原因，结束本轮引导。',false]
  if(response==='retry')steps.push([0,'Comeback · Cookie'],[1,'等待后重试 · Cookie'])
  steps.push([0,'Response · Accepted'],[1,'Pair Setup（过程简写）'])
 }else steps.push([1,'Pair Verification（过程简写）'])
 const ok=verification==='ok'
 steps.push([0,ok?'验证成功':'验证失败'])
 return [steps,ok?'可继续申请数据通路':'停止建链',ok?'引导与验证结果不代替数据通路协商。应用层仍需确认对端权限。':'核对两端缓存与用户授权。验证失败不能直接降级为无保护连接。',ok]
}
function latencyStats(raw,timeout){
 if(!Number.isFinite(timeout)||timeout<=0)throw Error('超时阈值应为正数。')
 const values=raw.trim().split(/[\s,，]+/)
 if(values.some(x=>x!=='-'&&(!/^\d+(\.\d+)?$/.test(x)||!Number.isFinite(Number(x)))))throw Error('每轮使用非负十进制毫秒值或 - 表示失败。')
 const passed=values.filter(x=>x!=='-'&&Number(x)<=timeout).map(Number).sort((a,b)=>a-b)
 const quantile=q=>passed[Math.ceil(q*passed.length)-1]??null
 return {total:values.length,success:passed.length,p50:quantile(.5),p95:quantile(.95),late:values.filter(x=>x!=='-'&&Number(x)>timeout).length,failed:values.filter(x=>x==='-').length}
}

// Plain 802.11 only. The input mode is explicit because a valid attribute can
// start with the same octet as a management frame. Keep absolute offsets.
const nafTypes=['','Ranging Request','Ranging Response','Ranging Termination','Ranging Report',
 'Data Path Request','Data Path Response','Data Path Confirm','Data Path Key Installment',
 'Data Path Termination','Schedule Request','Schedule Response','Schedule Confirm','Schedule Update Notification']
function parsePacket(raw,mode='attrs'){
 const b=parseHex(raw)
 if(mode==='attrs')return readAttrs(b)
 const result=[]
 let p=0
 function fail(reason){throw Error('偏移 '+p+' ｜ '+reason)}
 function group(name,layout){
  const offset=p
  const fields=layout.map(([k,n])=>{
   if(p+n>b.length)fail(k+' 不足 '+n+' B。')
   const field=[k,p,b.slice(p,p+n)]
   p+=n
   return field
  })
  result.push({name,offset,len:p-offset,fields,id:null})
 }
 function contents(end){
  if(p>=end)fail('未找到 NAN 属性。')
  result.push(...readAttrs(b,p,end))
  p=end
 }
 function vendor(){
  if(p+4>b.length||b[p]!==0x50||b[p+1]!==0x6f||b[p+2]!==0x9a)fail('需要 Wi-Fi Alliance OUI 50 6F 9A 和类型。')
  const type=b[p+3]
  group('Wi-Fi Alliance 标识',[['OUI',3],['OUI Type',1]])
  return type
 }
 if(mode==='mac'){
  if(![0x80,0xd0].includes(b[0]))fail('只支持标准 Beacon 或 Action 帧。从 Frame Control 开始，去除 Radiotap 和 FCS。')
  if(b.length<24)fail('管理帧头不足 24 B。')
  if((b[1]&0xc7)||(b[22]&15))fail('不处理受保护、分片、带附加控制字段或 DS 标志的帧。')
  group('802.11 管理帧头',[['Frame Control',2],['Duration',2],['Address 1 · DA',6],['Address 2 · SA',6],['Address 3 · BSSID',6],['Sequence Control',2]])
  if(b[0]===0x80){
   group('Beacon 固定字段',[['Timestamp',8],['Beacon Interval',2],['Capability Information',2]])
   mode='ies'
  }else mode='action'
 }
 if(mode==='action'){
  if(b[p]!==4||b[p+1]!==9)fail('需要 Public Action 的 04 09 前缀。')
  group('Public Action',[['Category',1],['Action',1]])
  const type=vendor()
  if(type===24)group('NAN Action Frame',[['NAF Subtype',1]])
  else if(type!==19)fail('仅支持 SDF 0x13 或 NAF 0x18。')
  else result.at(-1).name+=' · SDF'
  contents(b.length)
 }else if(mode==='ies'){
  let found=false
  while(p<b.length){
   if(p+2>b.length)fail('信息元素头缺少长度字节。')
   const n=b[p+1],end=p+2+n
   if(end>b.length)fail('信息元素声明 '+n+' B，实际只剩 '+(b.length-p-2)+' B。')
   const nan=b[p]===221&&n>=4&&b[p+2]===80&&b[p+3]===111&&b[p+4]===154&&b[p+5]===19
   if(!nan){
    group('其他信息元素',[['Element ID',1],['IE Length',1],...(n?[['IE Data',n]]:[])])
    continue
   }
   group('NAN 信息元素',[['Element ID',1],['IE Length',1]])
   vendor()
   contents(end)
   found=true
  }
  if(!found)fail('未发现带 50 6F 9A 13 的厂商信息元素。')
 }else fail('请选择已支持的输入格式。')
 return result
}

// Constructed classroom examples, not observations. No bytes from the editor
// are ever included in a downloaded file.
const exampleFrames=[
 ['Sync Beacon','80 00 00 00 FF FF FF FF FF FF 02 00 00 00 00 11 50 6F 9A 01 12 34 10 00 00 00 08 00 00 00 00 00 00 02 00 00 DD 19 50 6F 9A 13 00 02 00 64 2A 01 0D 00 02 00 00 00 00 11 2A 64 00 00 00 08 00'],
 ['SDF · Publish','D0 00 00 00 51 6F 9A 01 00 00 02 00 00 00 00 11 50 6F 9A 01 12 34 20 00 04 09 50 6F 9A 13 03 09 00 11 22 33 44 55 66 01 00 00 0E 03 00 01 44 04'],
 ['NAF · Request','D0 00 00 00 02 00 00 00 00 11 02 00 00 00 00 22 50 6F 9A 01 12 34 30 00 04 09 50 6F 9A 18 05 10 0C 00 01 00 00 02 00 00 00 01 22 03 08 01']
]
function samplePcap(){
 const frames=exampleFrames.map(([,raw])=>parseHex(raw))
 const view=new DataView(new ArrayBuffer(24+frames.reduce((n,b)=>n+16+b.length,0)))
 let p=0
 function write(value){view.setUint32(p,value,true);p+=4}
 // Classic pcap 2.4, little endian, LINKTYPE_IEEE802_11 (105).
 ;[0xa1b2c3d4,0x00040002,0,0,65535,105].forEach(write)
 frames.forEach((frame,i)=>{
  ;[0,i*1000,frame.length,frame.length].forEach(write)
  new Uint8Array(view.buffer,p,frame.length).set(frame)
  p+=frame.length
 })
 return new Uint8Array(view.buffer)
}
const methodNames=['机会式','显示 PIN','显示口令','显示二维码','NFC 标签','输入 PIN','输入口令','扫描二维码','NFC 读取']
function bootstrapLabels(v){
 const flags=methodNames.filter((_,i)=>v&(1<<i))
 if(v&0x4000)flags.push('服务管理')
 if(v&0x8000)flags.push('跳过引导握手标志')
 if(v&0x3e00)flags.push('另含未解释位')
 return flags
}
function bootstrapPairs(a,b){
 const complement=[0,5,6,7,8,1,2,3,4]
 return complement.flatMap((j,i)=>(a&(1<<i))&&(b&(1<<j))?[[i,j]]:[])
}
// Linux nl80211 (60033c8) models 32 local slots as channel-list indices.
// Compare frequencies only after resolving indices within each private list.
// This model assumes one 20 MHz channel per slot, no puncturing or retuning cost.
function resolveSchedule(raw,channelList){
 const slots=parseHex(raw)
 if(slots.length!==32)throw Error('需要 32 个时隙字节，当前 '+slots.length+' 个。')
 return slots.map((index,i)=>{
  if(index===255)return null
  if(index>=channelList.length)throw Error('第 '+i+' 格没有对应的信道索引 '+index+'。')
  return channelList[index]
 })
}
function scheduleSwitch(oldPlan,newPlan,peer,notice,mode){
 if(!Number.isInteger(notice)||notice<0||notice>31)throw Error('通知格必须在 0–31 之间。')
 if(!['immediate','success','pending','failed'].includes(mode))throw Error('未知切换状态。')
 if([oldPlan,newPlan,peer].some(a=>a.length!==32))throw Error('每份计划应为 32 格。')
 // For immediate mode the request is made at the start of the selected slot.
 const boundary=notice+(mode==='immediate'?0:2)
 const slots=Array.from({length:64},(_,i)=>{
  const j=i%32
  const source=i<boundary?'old':mode==='pending'||mode==='failed'?'unknown':'new'
  const a=source==='unknown'?undefined:(source==='old'?oldPlan:newPlan)[j]
  const b=peer[j]
  const match=a===undefined?'unknown':a===null||b===null?'idle':a===b?'common':'different'
  return {a,b,source,match}
 })
 return {boundary,slots}
}
if(typeof module!=='undefined')module.exports={discover,master,waitTU,meters,parseAttrs,attributes,clusterGrade,matchesFilter,fieldMeaning,pathScenario,pairingScenario,latencyStats,parsePacket,exampleFrames,samplePcap,bootstrapLabels,bootstrapPairs,resolveSchedule,scheduleSwitch}
