const $=x=>document.querySelector(x)
const nav=[['guide','协议指南'],['frames','报文参考'],['lab','实验室'],['platform','平台实现'],['sources','版本索引']]
const href=i=>'#read/'+(i+1)
const sourceLink=i=>i===17?`<div class="source"><small>旧版书目 · 第三方目录</small><b>Wi-Fi Aware Specification v3.2</b><span>${sources[i][2]}</span></div>`:`<a class="source" href="${sources[i][3]}" target="_blank" rel="noopener noreferrer"><small>${sources[i][0]}</small><b>${sources[i][1]}</b><span>${sources[i][2]}</span></a>`
const repoURL='https://github.com/daidaideaa/wifi-atlas'
$('nav').innerHTML=nav.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')
$('#search').innerHTML=ico('search')+'<span>搜索</span><kbd aria-hidden="true">⌘ K</kbd>'
$('#menu').innerHTML=ico('menu')
function theme(){
 const dark=document.documentElement.dataset.theme==='dark'
 $('#theme').innerHTML=ico(dark?'sun':'moon')
 $('#theme').setAttribute('aria-pressed',dark)
 $('#theme').title=dark?'切换浅色模式':'切换深色模式'
}
theme()
$('#theme').onclick=()=>{let el=document.documentElement;el.dataset.theme=el.dataset.theme==='dark'?'light':'dark';try{localStorage.atlasTheme=el.dataset.theme}catch{}theme()}
function menu(on){$('nav').classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',on)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false);if(e.target.closest('#matches a')){$('#finder').close();if(e.target.closest('a').hash===location.hash)$('#main').focus({preventScroll:true})}})
const title=(t,s)=>`<div class="title"><h1>${t}</h1><p>${s}</p></div>`
const labs=(count=experiments.length)=>'<div class="labgrid">'+experiments.slice(0,count).map(([t,d,k],i)=>`<a class="unit" href="#lab/${i+1}">${ico(k)}<div><h2>${t}</h2><p>${d}</p></div></a>`).join('')+'</div>'
const row=(url,t,d)=>`<a class="row" href="#${url}"><b>${t}</b><span>${d}</span></a>`
const table=(headers,rows)=>`<div class="scroll" tabindex="0" role="region" aria-label="${headers.join('、')}"><table><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const refLink=j=>j===17?'<a href="#sources/0/history">v3.2 修订与章节依据</a>':`<a href="${sources[j][3]}" target="_blank" rel="noopener">${sources[j][0]} · ${sources[j][1]} ↗</a>`
function home(){
 return `<div class="intro"><div><small>NEIGHBOR AWARENESS NETWORKING</small><h1>Wi-Fi Aware</h1><p>两台附近的设备如何发现彼此，协商通信时间，再传出第一个数据包？</p><div class="cta"><a class="btn blue" href="#read/1">开始阅读 →</a><a class="btn" href="#lab/4">解析属性</a></div></div>
 <div><a href="#read/6"><h2>两台设备都在等，谁先发消息？</h2></a>${diagrams[6]()}</div></div>
 <div class="portal"><div><h2>按问题查找</h2>${row('read/22','时隙重叠就能通信吗？','FAW · CRB')}${row('read/23','发现后如何拿到 IPv6 地址？','NDP')}${row('read/24','引导成功等于配对成功吗？','v4.0')}${row('read/25','没有同步也能发现服务吗？','USD')}</div><div><h2>从字节入手</h2>${[0,3,18,44].map(id=>row('frames/'+codeID(id),attributes.find(a=>a[0]===id)[1],codeID(id))).join('')}</div></div>
 ${row('sources','核对版本与证据','v3.2 章节 · v4.0 专题 · 最新修订待核')} ${row('terms','术语表','缩写与中文释义')}`
}
const chapterRow=n=>row('read/'+n,chapters[n-1][0],chapters[n-1][1])
function guide(g){
 const set=g?[[groups[g-1][0],Array.from({length:5},(_,k)=>5*(g-1)+k+1)]]:modulesIndex
 return title('协议指南',g?'旧版分组 · <a href="#guide">查看全部模块</a>':'15 个模块 · '+chapters.length+' 篇解读。按协议过程阅读，或按字段和节号搜索。')+
 set.map(([name,ids],i)=>`<section><h2>${String(i+1).padStart(2,'0')}　${name}</h2>${ids.map(chapterRow).join('')}</section>`).join('')
}
const versionOf=n=>[24,25,30,31,32,34,35,36].includes(n)?'v4.0':n===29?'AOSP':'v3.2'
const sectionOf=n=>versionOf(n)==='v3.2'?'v3.2 '+chapters[n-1][2]:chapters[n-1][2]
function tree(n){
 return modulesIndex.map(([name,ids])=>`<details ${ids.includes(n)?'open':''}><summary>${name}</summary>${ids.map(k=>`<a ${k===n?'aria-current="page" class="active"':''} href="#read/${k}">${chapters[k-1][0]}</a>`).join('')}</details>`).join('')
}
function article(i){
 const n=i+1,[t,en,ref,lab,src,q,flow,idea,example,check]=chapters[i]
 const related=attributes.filter(a=>a[4]===n)
 const refs=[...new Set([src,...(versionOf(n)==='v3.2'?[17]:[]),...({14:[15],18:[1,8],19:[16,21,23],23:[22],30:[10,14],31:[14,25],32:[25,37,38,39,40],33:[14,26,27],34:[29,30,31,32,33,34,35,36],35:[14],36:[2,12],24:[11,19,14],25:[13]}[n]||[])])]
 const blocks=[['mechanism','工作机制','<p>'+idea+'</p>'+(diagrams[n]?.()||'<p class="steps">'+flow.split('|').join(' → ')+'</p>')],
 ['case','场景推演','<p>'+example+'</p>'+supplement(n)],
 ['check','如何验证',`<p>${check}</p><a class="btn blue" href="#lab/${lab+1}">${ico('lab')}${experiments[lab][0]}</a>${related.map(([id,name])=>row('frames/'+codeID(id),name,codeID(id))).join('')}`],
 ['ref','查阅依据',`<p><a href="#sources">${sectionOf(n)}</a></p>${refs.map(refLink).join('<br>')}`]]
 const toc=blocks.map(([k,label])=>`<a href="#read/${n}/${k}">${label}</a>`).join('')
 return `<div class="crumb"><a href="#guide">协议指南</a> / ${modulesIndex.find(m=>m[1].includes(n))[0]}</div>
 <div class="reading"><aside aria-label="章节树" class="tree">${tree(n)}</aside>
 <article><details class="mobileTree"><summary>章节目录</summary>${tree(n)}</details><details class="mobileToc"><summary>本页目录</summary>${toc}</details>
 <small>${en}</small><h1>${t}</h1><p class="meta">${sectionOf(n)} · 原创解读 · 未实测</p><p class="lead">${q}</p>
 ${blocks.map(([k,label,body])=>`<h2 id="${k}" tabindex="-1">${label}</h2>${body}`).join('')}
 <div class="between">${i?`<a href="${href(i-1)}"><small>上一篇</small>${chapters[i-1][0]}</a>`:'<a href="#guide">全部章节</a>'}${n<chapters.length?`<a href="${href(n)}"><small>下一篇</small>${chapters[n][0]}</a>`:'<a href="#lab">进入实验室</a>'}</div></article>
 <aside aria-label="本页目录" class="toc"><b>本页目录</b>${toc}</aside></div>`
}
function supplement(n){
 const data={
  2:[['对象','比较依据','不能推出'],[['设备排名','偏好、随机因子、接口地址','集群一定被选中'],['集群等级','锚点偏好与低 19 位清零的 TSF','设备角色立即改变'],['本地锚点记录','排名、跳数与 AMBTT 的更新情况','所有邻居已同步']]],
  3:[['2.4 GHz 窗口起点','同步信标处理'],[['Master','进入窗口竞争流程，不能保证最终发出'],['Non-Master Sync','也参与竞争。该状态并不表示自己是锚点'],['Non-Master Non-Sync','一般不发起同步信标，仍要考虑窗口内自认锚点等特殊分支'],['退避尚未归零时进入 Non-Sync','取消本窗口的同步信标发送。核对转换时刻与退避状态']]],
  4:[['相位','到可参与窗口的等待','说明'],[['15 TU','0','尚余 1 TU'],['16 TU','496 TU','窗口刚结束'],['511 TU','1 TU','下一个起点将到'],['512 TU','0','新窗口起点']]],
  6:[['发布 / 订阅','Passive','Active'],[['Unsolicited','监听通告','可接收主动通告'],['Solicited','双方等待','请求后响应'],['组合发布','监听通告','通告或按需响应']]],
  7:[['标识','范围','排查方式'],[['Service ID','服务名对应 6 B 摘要','检查大小写规范化与分隔符'],['Instance ID','一个服务实例','关联同帧扩展描述'],['Requestor Instance ID','请求与响应之间的关联','主动通告示例取零，响应时核对请求实例']]],
  8:[['有序项 · 发布侧 / 订阅侧','推演'],[['jpeg,large / jpeg','前缀匹配'],['jpeg,* / jpeg,small','第二项通配'],['jpeg / jpeg,small','缺少第二项']]],
  9:[['订阅端','发布端','注意'],[['收到发现回调','可能还没有对端句柄','本端可见性不对称'],['发送短消息','收到并关联 PeerHandle','记录消息序号与会话代次'],['等待业务确认','按请求序号返回确认','发送成功回调不能证明业务已处理']]],
  10:[['最后一个成功事件','下一步只改变一项'],[['attach 成功','检查发现会话启动回调'],['发现启动','把按需发布改为主动通告'],['匹配完成','用最小消息验证返回路径'],['普通回调且距离未知','确认 RTT 支持和发布端测距开关']]],
  11:[['条件','下一步','排查证据'],[['已有兼容 NDL','评估复用','对照资源与安全条件'],['新建调度','提议、响应、按需确认','检查双方通告及最终选择'],['拒绝','终止本次申请','保存原因码，不打开业务连接'],['已建立后终止','回收该通路','检查共享链路上其他通路']]],
  13:[['检查点','可接受的证据','仍不充分的证据'],[['配对','系统确认目标设备','同名服务'],['通路保护','双端协商结果','仅有能力位'],['业务授权','应用认证与权限检查','拥有网络连接']]],
  14:[['误差源','表现','对照方法'],[['时钟偏差','两组差分的时间尺度不一致','缩短并固定观察区间'],['多径','首径判断不稳定','分开统计视距与遮挡'],['单位混用','距离相差数量级','先统一为纳秒再计算']]],
  15:[['事件','处理'],[['onServiceDiscoveredWithinRange','按毫米记录距离，单独检查业务阈值'],['onServiceDiscovered','距离未知，不能记成 0'],['RTT 请求失败','保存失败状态，不参与距离平均']]],
  16:[['帧','先找什么','可关联的证据'],[['Beacon','NAN 信息元素与时间戳','集群、锚点、同步节拍'],['SDF','服务描述和实例 ID','发布、订阅或后续交互'],['NAF','动作子类型、令牌与状态','通路协商、调度或测距']]],
  17:[['字节','解释','下一步'],[['00','属性类型','查 Master Indication'],['02 00','小端长度 2','从偏移 3 取 2 B'],['64 2A','偏好 100、随机因子 42','偏移 5 开始下一项']]],
  18:[['Android 事件','可以确认','仍需确认'],[['onAttached','获得父会话','发现是否开启'],['onPublishStarted','本地发布启动','对端接收'],['onServiceDiscovered','本端发现服务','对端身份及网络'],['onLost','该网络丢失','其余会话状态']]],
  19:[['Apple 配置','对照动作'],[['com.apple.developer.wifi-aware','核对 Publish / Subscribe 权限与签名'],['WiFiAwareServices','在 Info.plist 声明双方约定的服务'],['已配对设备','确认应用有权访问选定设备'],['Network framework','验证连接就绪，再交换应用层版本']]],
  32:[['日志来源','可以确认','仍不能确认'],[['NanCapabilities.supports6g','实现报告支持 6 GHz','本次选择的频率'],['NanDataPathConfirmInd','按 ndpInstanceId 核对成功标志与 channelInfo','后续是否已切换'],['NanDataPathChannelInfo','channelFreq 是 MHz，另看带宽枚举与空间流','每个业务包的实际频点'],['NanDataPathScheduleUpdateInd','按 ndpInstanceIds 更新受影响的通路','未列出的 NDP 是否也切换']]],
  34:[['时序','HAL 对象','关联点'],[['1 · 发起','NanPairingRequest','发现对端、请求类型'],['2 · 收到','NanPairingRequestInd','对端与配对实例'],['3 · 决定','NanRespondToPairingIndicationRequest','实例号和是否接受'],['4 · 结果','NanPairingConfirmInd','实例、类型、成功标志与状态']]],
  35:[['层次','定位','对照项'],[['设备能力','v4.0 表 80','<a href="#frames/0x0F">Committed DW</a>'],['空口通告','表 93、100','<a href="#frames/0x12">可用性与信道条目</a>'],['其他时间安排','表 109','<a href="#frames/0x17">ULW</a>'],['本地计划','nl80211','32 格信道索引，0xFF 表示空闲未调度']]],
  33:[['示例 · 人工构造','第一个属性的偏移','对照结果'],['Sync Beacon|42|Master Preference = 100','SDF · Publish|30|SDEA Control = 0x0444','NAF · Request|31|NDP ID = 3'].map(line=>line.split('|'))],
  30:[['对端状态','检查点'],[['主动订阅','确认对端发布的服务与引导能力'],['发布端可配对','0x2A 开启设置和缓存，最小化 TXT 信息'],['已配对重连','关闭设置、保留缓存，移除设备名称'],['安全能力','Apple 指南列出套件 ID 5、7，检查能力字段与对应 Publish ID']]],
  31:[['属性','v4.0 线索','检查'],[['<a href="#frames/0x0E">SDEA</a>','§9.5.4.2','发现阶段 · 位 10，掩码 0x0400'],['<a href="#frames/0x29">NDPE</a>','Apple §55.3','通路请求 · 位 5，掩码 0x20'],['<a href="#frames/0x12">Availability</a>','§9.5.17.1','实时模式下基础设施信道的潜在可用性偏好 3'],['<a href="#frames/0x0B">Country Code</a>','§9.5.12','实际位置与频段约束']]],
  24:[['观察对象','能说明什么'],[['0x2A','能力扩展，检查双方配置'],['0x2B','身份解析字段存在，验证结果另查'],['0x2C','引导方式与状态，不能证明业务已授权']]]
 }
 return (data[n]?table(...data[n]):'')+([6,18,19].includes(n)?examplePanel(n===19?2:0):'')
}
function examplePanel(active){
 return `<h2>接入片段</h2><p>按文档编写的局部示例，未做 SDK 编译或设备验证。</p><div class="tools">${platformSnippets.map(([name],j)=>`<button type="button" data-snippet="${j}" aria-pressed="${active===j}">${name}</button>`).join('')}</div><div id="snippet"></div>`
}
function bindExamples(){
 function show(button){
  const [name,code,description,source]=platformSnippets[Number(button.dataset.snippet)]
  $('#snippet').innerHTML=`<pre tabindex="0" aria-label="${name}"><code></code></pre><p>${description}</p>${refLink(source)}`
  $('#snippet code').textContent=code
  document.querySelectorAll('[data-snippet]').forEach(el=>el.setAttribute('aria-pressed',el===button))
 }
 document.querySelectorAll('[data-snippet]').forEach(button=>button.onclick=()=>show(button))
 show($('[data-snippet][aria-pressed="true"]'))
}
function comparePanel(id){
 if(!comparisons[id])return ''
 return `<details class="versions"><summary>对照 v3.2 与 v4.0 的依据</summary><div class="tools"><button type="button" data-version="0" aria-pressed="true">v3.2</button><button type="button" data-version="1" aria-pressed="false">v4.0</button></div><p id="comparison" role="status">${comparisons[id][0]}</p><p>仅切换资料说明，保留输入和选中字段。解析实现不随之切换。<a href="#sources">查看证据索引</a></p></details>`
}
function platform(){
 return title('平台实现','系统版本、运行时能力和产品认证分别核对。以下路径来自文档，未进行真机互通测试。')+
 table(['平台','接入前检查','继续阅读'],[['Android 8.0+','FEATURE_WIFI_AWARE、isAvailable()、运行时权限','<a href="#read/18">会话与回调</a>'],['Android 9+','测距还需 RTT 支持','<a href="#read/15">距离回调</a>'],['Android API 34+','isAwarePairingSupported()','<a href="#read/24">引导与配对</a>'],['iOS / iPadOS 26+','授权、服务声明、设备支持','<a href="#read/19">接入流程</a>']])+
 examplePanel(0)+[34,35,32,30,31,29,23,20].map(chapterRow).join('')
}
const sections95=['Master Indication','Cluster','Service ID List','SDA / SDEA','Connection Capability','WLAN Infrastructure','P2P','IBSS','Mesh','Further Discovery','Further Availability Map','Country Code','Ranging','Cluster Discovery','Device Capability','Data Path','Schedule','Ranging Information','Ranging Setup','FTM Report','Security','Element Container','Non-NAN','Public Availability','Vendor Specific']
const sectionIDs=[[0],[1],[2,40],[3,14],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[15],[16,41],[18,19,20,21,23],[26],[27],[],[34,35],[29],[30],[39],[221]]
const codeID=id=>'0x'+hex([id])
const attrRef=id=>id===44?'v4.0 §9.5.21.7 · 引导方式对照':id===43?'v4.0 §9.5.21.6 · AOSP 引用':id===42?'Wireshark · 节号待核':'v3.2 §9.5.'+({14:'4.1',40:'3.1',30:'23.3'}[id]||1+sectionIDs.findIndex(ids=>ids.includes(id)))
function frames(id){
 const a=attributes.find(x=>x[0]===id)
 if(!a)return title('报文参考','按 Attribute ID 查找。每项提供可编辑的合成样例、字段偏移和截断测试。')+
 row('lab/4','整帧解析与合成 PCAP','Beacon · SDF · NAF')+[16,17,33].map(chapterRow).join('')+attributes.map(([k,t])=>row('frames/'+codeID(k),codeID(k)+'　'+t,attrRef(k))).join('')
 const legacy=[5,6,7,8,12].includes(id)?info('历史格式','v3.2 已标记该属性为过时。保留此页便于阅读早期记录。',false):''
 return `<div class="crumb"><a href="#frames">报文参考</a> / ${codeID(id)}</div>${title(a[1],attrRef(id))}<p>${a[3]}</p>${legacy}${comparePanel(id)}
 <p class="hint">从属性头起算。Length 为小端载荷长度，整项另加 3 B。字段按 ${refLink(14)}${id===14?' 和 '+refLink(25):id===15?' 和 '+refLink(27):[23,43,44].includes(id)?' 和 '+refLink(({23:41,43:32,44:33})[id]):''} 对照，结构示例未经空口验证。</p>
 <form id="panel">${labForm(3,fixture(a))}<div id="result"></div><div class="end"><button type="reset">恢复示例</button></div></form>${chapterRow(a[4])}`
}
function lab(n){
 return `<div class="crumb"><a href="#lab">交互实验室</a> / ${experiments[n][0]}</div>${title(...experiments[n])}
 <form id="panel">${labForm(n)}<div id="result"></div><div class="end"><button type="reset">恢复示例</button></div></form><p class="hint">模型范围　${notes[n]}</p>
 <section><h2>相关阅读</h2>${chapters.map((c,i)=>c[3]===n?`<a class="row" href="${href(i)}"><b>${c[0]}</b><span>${c[1]}</span></a>`:'').join('')}</section>`
}
const glossary=[
 ['NAN','Neighbor Awareness Networking，Wi-Fi Aware 的另一个名称。',0],['Cluster','共享时间基准的一组附近设备。',1],['Cluster ID','用于区分 NAN 集群的标识。',1],['Cluster Grade','评估和选择集群时使用的等级。',1],['Anchor Master','集群同步所跟随的时间基准设备。',2],['Master Rank','由偏好、随机因子和地址组成的 64 位排名。',2],['Master Preference','决定排名最高 8 位的偏好值。',2],['Random Factor','排名中用于进一步区分设备的随机因子。',2],['TSF','Timing Synchronization Function，维持时间同步的机制。',3],['TU','Time Unit，等于 1024 微秒。',3],['DW','Discovery Window，设备协调参与发现活动的窗口。',3],['DWST','Discovery Window Starting Time，发现窗口起点。',3],['Discovery Beacon','帮助其他设备发现集群的信标。',4],['Sync Beacon','传递集群同步信息的信标。',4],['Publish','发布本机提供的服务。',5],['Subscribe','订阅希望发现的服务。',5],['Solicited','收到匹配请求后才发送相应发布信息的模式。',5],['Unsolicited','主动发送发布信息的模式。',5],['Service ID','常规服务名摘要的前 6 字节。',6],['Match Filter','服务名之外的匹配条件。',7],['SSI','Service Specific Information，服务特定信息。',7],['Follow-up','发现会话中的后续消息。',8],['PeerHandle','Android 发现会话里的临时对端句柄。',8],['TTL','会话有效期，具体单位依接口而定。',9],['NDP','NAN Data Path，业务数据通路。',10],['NDPE','NAN Data Path Extension，数据通路扩展属性。',10],['NDL','NAN Data Link，协调设备间数据传输的链路。',11],['FAW','Further Availability Window，额外可用时间窗口。',11],['NMI','NAN Management Interface，管理接口。',15],['NDI','NAN Data Interface，承载数据的接口。',10],['FTM','Fine Timing Measurement，精细时间测量。',13],['RTT','Round Trip Time，往返时间。',13],['SDF','Service Discovery Frame，服务发现帧。',15],['NAF','NAN Action Frame，NAN 动作帧。',15],['SDA','Service Descriptor Attribute，服务描述属性。',16],['HAL','Hardware Abstraction Layer，硬件抽象层。',17]
].sort((a,b)=>a[0].localeCompare(b[0]))
function terms(){return title('术语表','选择术语，跳到相应的协议章节。')+'<input type="search" id="filter" placeholder="按缩写或中文含义筛选" aria-label="筛选术语"><section id="definitions"></section>'}
function filter(){
 const s=$('#filter').value.toLowerCase()
 $('#definitions').innerHTML=glossary.filter(c=>c.join(' ').toLowerCase().includes(s)).map(([k,d,i])=>`<a class="row term" href="${href(i)}"><b>${k}</b><span>${d}</span></a>`).join('')||'<p>没有匹配的术语</p>'
}
function sourcesPage(){
 return title('版本索引','可追溯到 v4.0 的实现引用。联盟公开入口未显示当前版号，无法确认最新正式修订、发布日期和认证计划版本。')+
 '<p>'+[20,9,8,17].map(refLink).join('　')+'</p>'+
 '<h2 id="history" tabindex="-1">修订历史</h2><p>旧版书目为 Wi-Fi Alliance《Wi-Fi Aware Specification》v3.2（2020-10-23），第 2 页修订表，第 3–7 页目录。借助 device.report 的索引核对。第三方文件直链本轮返回 403，故仅保留书目信息。</p>'+table(['版本','日期','已核范围'],versions.map(([v,d,s])=>['v'+v,d,s]))+
 '<h2>v4.0 条款对照</h2><p>以下节号来自一手实现文档的明确引用，尚未取得联盟现行正文。表内行为受平台与角色限制，未确认各功能的首次引入版本。</p>'+
 table(['定位','专题','证据'],v4Evidence.map(([n,sec,label,where,j])=>[sec,`<a href="#read/${n}">${label}</a>`,`<a href="${sources[j][3]}">${where} ↗</a>`]))+
 '<h2>v4.0 目录线索与缺口</h2><p>第三方索引 Scribd 文档 738673784 的第 2 页修订表列出 2022-12-07，目录列出以下主题。日期与节号均待联盟正式文件复核。这里只记录书目线索，不将其作为正式发布证明。</p>'+
 table(['目录定位','关联文章','核验边界'],v4Index.map(([sec,t,n,d])=>[sec,`<a href="#read/${n}">${t}</a>`,d]))+
 '<h2>专题与认证</h2>'+table(['主题','证据','边界'],[
 ['<a href="#read/24">配对引导</a>',refLink(10),'§9.5.21.7 方法常量。完整状态机待核。'],
 ['<a href="#read/25">USD</a>',refLink(12),'实现 README 明示 v4.0。未核首发版。'],
 ['认证项目',refLink(13),'该产品列出 BLE、TCP/UDP NDP 双角色、测距、配对和 USD。不能外推为必选项。'],
 ['FTM',refLink(15),'IEEE 802.11-2016 定位机制与 WFA 服务流程分别核对。']])+
 '<h2>章节覆盖矩阵</h2><p>按文章标出依据。已写解读不代表覆盖全部子条款。实验均为合成数据，暂无获授权的实机抓包。</p>'+
 table(['文章','依据','状态'],chapters.map(([t],i)=>[`<a href="${href(i)}">${t}</a>`,sectionOf(i+1),[17,18,28].includes(i)?'平台文档':i===31?'HAL 与目录线索':versionOf(i+1)==='v4.0'?'实现引用':'旧版解读']))+
 '<h2>v3.2 §9.5 的 25 个小节</h2><p>小节与属性 ID 并非一一对应。链接仅表示有字段解析，部分可选内容保留原值。</p>'+
 table(['节号','主题','已支持的 ID'],sections95.map((name,i)=>['§9.5.'+(i+1),name,sectionIDs[i].map(id=>`<a href="#frames/${codeID(id)}">${codeID(id)}</a>`).join(' · ')||'0x1C · 报告体引用 IEEE 定义，暂未解码']))+
 '<h2>附录与资料</h2><p>v3.2 规范性附录为 D（集群规模）、I（GAS）、J（IPv6）。资料性附录 A–C 涉及发现后流程、信标与偏好，E–H 涉及安全、过滤器与匹配示例，K–N 涉及调度、安全示例及 BLE 测试向量。未逐项复现。</p>'+
 '<section class="sources">'+sources.map((s,i)=>sourceLink(i)).join('')+'</section>'
}
const finder=$('#finder'),query=$('#query')
const fieldLinks=attributes.flatMap(a=>{
 const seen=new Set()
 return parseAttrs(fixture(a))[0].fields.flatMap(([k,p,x])=>{
  if(p<3||seen.has(k))return []
  seen.add(k)
  return [[k,codeID(a[0])+' · '+attrRef(a[0]),'#frames/'+codeID(a[0])+'/field-'+p,fieldMeaning(a[0],k,x)]]
 })
})
const indexedFields=new Map(attributes.map(a=>[a[0],parseAttrs(fixture(a))[0].fields.map(([k,,x])=>k+' '+fieldMeaning(a[0],k,x)).join(' ')]))
function results(){
 const s=query.value.trim().toLowerCase()
 const data=[
 ...attributes.map(([id,t,,d])=>[codeID(id)+' '+t,attrRef(id),'#frames/'+codeID(id),d+' '+indexedFields.get(id)]),
 ...fieldLinks,
 ...platformSnippets.map(([name,code,d],i)=>[name,'平台示例','#platform/'+i,code+' '+d]),
 ...experiments.map(([t,d],i)=>[t,'实验','#lab/'+(i+1),d]),
 ...chapters.flatMap((c,i)=>[[c[0],sectionOf(i+1),href(i),c[1]+' '+c.slice(5,8).join(' ')],[c[0]+' · 推演',versionOf(i+1),href(i)+'/case',c[8]+supplement(i+1).replace(/<[^>]+>/g,' ')],[c[0]+' · 验证',versionOf(i+1),href(i)+'/check',c[9]]]),
 ...v4Index.map(([sec,t,n,d])=>[t,'v4.0 '+sec+' · 目录线索','#read/'+n,d]),
 ...v4Evidence.map(([n,sec,t,where])=>[t,'v4.0 '+sec,'#read/'+n,where]),
 ...glossary.map(([t,d,i])=>[t,'术语',href(i),d]),
 ...versions.map(([v,d,t])=>['v'+v,'修订记录','#sources',d+t]),
 ...sources.map(([a,t,d])=>[t,'资料','#sources',a+d])]
 function score([t,v,h,d]){
  const a=t.toLowerCase()
  return a===s?0:a.startsWith(s+' ')&&!h.includes('/field-')?1:a.includes(s)?(h.includes('/field-')?2.5:2):v.toLowerCase().includes(s)?3:d.toLowerCase().includes(s)?4:5
 }
 $('#matches').innerHTML=(s?data.filter(x=>score(x)<5).sort((a,b)=>score(a)-score(b)):data).slice(0,s?60:8).map(([t,d,h])=>row(h.slice(1),t,d)).join('')||'<p>没有找到匹配内容，试试 NDP、测距或同步。</p>'
}
$('#search').onclick=()=>{menu(false);query.value='';results();finder.showModal();query.focus()}
query.oninput=results
query.onkeydown=e=>{if(!e.isComposing&&e.key==='ArrowDown'){e.preventDefault();$('#matches a')?.focus()}if(!e.isComposing&&e.key==='Enter'){e.preventDefault();$('#matches a')?.click()}}
$('#matches').onkeydown=e=>{
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling
 ;(next||query).focus()
}
finder.onclick=e=>{if(e.target===finder)finder.close()}
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('#menu').focus()}})
function render(){
 let [r,num,anchor]=location.hash.slice(1).split('/'),i=Number(num)||0
 if(!nav.some(x=>x[0]===r)&&!['read','terms'].includes(r))r='home'
 if(r==='frames')i=/^0x[\da-f]{2}$/i.test(num)?Number(num):-1
 else if(!Number.isInteger(i)||i<0||i>({guide:4,platform:2,lab:experiments.length,read:chapters.length}[r]||0))i=0
 if(r==='read'&&!i)r='guide'
 const body=r==='home'?home():r==='guide'?guide(i):r==='read'?article(i-1):r==='lab'?i?lab(i-1):title('实验室','比较服务匹配、配对与建链分支，解析字段或计算时延。')+labs():r==='terms'?terms():r==='frames'?frames(i):r==='platform'?platform():sourcesPage()
 $('#main').innerHTML='<div class="wrap inner '+(['read','home'].includes(r)?'full':'')+'">'+body+'</div>'
 document.querySelectorAll('nav a').forEach(a=>{
  const on=a.hash==='#'+(r==='read'?([18,19,20,29,30,31].includes(i)?'platform':'guide'):r)
  a.classList.toggle('active',on)
  if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 })
 if(r==='terms'){filter();$('#filter').oninput=filter}
 if(r==='lab'&&i)bindLab(i-1)
 if(r==='frames'&&$('#panel')){
  bindLab(3)
  const controls=document.querySelectorAll('[data-version]')
  controls.forEach(button=>button.onclick=()=>{
   controls.forEach(el=>el.setAttribute('aria-pressed',el===button))
   $('#comparison').textContent=comparisons[i][button.dataset.version]
  })
 }
 if($('#snippet')){
  bindExamples()
  if(r==='platform'&&i)document.querySelector('[data-snippet="'+i+'"]').click()
 }
 document.title=$('h1').textContent+' · Wi-Fi Atlas'
 const target=r==='sources'&&anchor==='history'?$('#history'):r==='read'&&['case','mechanism','check','ref'].includes(anchor)&&document.getElementById(anchor)
 const field=r==='frames'&&/^field-\d+$/.test(anchor)&&$('td [data-field="'+anchor.slice(6)+'"]')
 if(field){field.click();field.focus({preventScroll:true});field.scrollIntoView({block:'center'})}
 else if(r==='platform'&&num){$('#snippet pre').focus({preventScroll:true});$('#snippet pre').scrollIntoView({block:'center'})}
 else if(target){target.focus({preventScroll:true});target.scrollIntoView()}
 else{window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
 const current=$('.tree .active')
 if(current)current.parentNode.parentNode.scrollTop=Math.max(0,current.offsetTop-120)
}
window.onhashchange=render
window.addEventListener('scroll',()=>{
 const links=[...document.querySelectorAll('.toc a')]
 if(!links.length)return
 const list=[...document.querySelectorAll('article h2')]
 const index=innerHeight+scrollY>=document.documentElement.scrollHeight-2?list.length-1:Math.max(0,list.findLastIndex(x=>x.getBoundingClientRect().top<150))
 links.forEach((a,i)=>a.classList.toggle('active',index===i))
},{passive:true})
$('footer .wrap').insertAdjacentHTML('beforeend','<a href="#terms">术语表</a><a href="'+repoURL+'">GitHub</a>')
$('.skip').onclick=e=>{e.preventDefault();$('#main').focus();window.scrollTo(0,0)}
render()
