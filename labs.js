const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0').toUpperCase()).join(' ')
const input=(title,id,value,type='text',extra='')=>`<label>${title}<input id="${id}" type="${type}" value="${value}" ${extra}></label>`
const slider=(t,id,v,min,max)=>input(t+'<output id="'+id+'Out"></output>',id,v,'range','min="'+min+'" max="'+max+'"')
const info=(title,t,ok=true)=>`<div role="status" class="notice ${ok?'':'warn'}"><strong>${title}</strong><div>${t}</div></div>`
const addresses=['02:00:00:00:00:11','02:00:00:00:00:22','02:00:00:00:00:33']
const sample='00 02 00 64 2A  02 06 00 A1 B2 C3 D4 E5 F6'
const fixture=([id,,payload])=>hex([id,payload.split(' ').length,0])+' '+payload
function packetEditor(initial){
 const full=initial===sample
 const examples=full?exampleFrames.map(([name,raw])=>`<button type="button" data-mode="mac" data-bytes="${raw}">${name}</button>`).join(''):''
 return (full?`<h2>选择合成样例</h2><div class="tools">${examples}</div>
 <details class="versions"><summary>下载 3 帧合成 PCAP，用 Wireshark 复核</summary>
 <p>只包含上方三个固定示例，不包含输入框内容。时间与地址均为构造值，示例之间没有真实会话关系。</p>
 <button type="button" class="btn" id="samplePcap">下载 atlas-synthetic.pcap</button>
 <p>以 wifi_nan 过滤。在 TShark 4.4.19 中已核对 Beacon 的偏好 100、SDF 的控制字 0x0444 和请求的 NDP ID 3。<a href="#read/33">查看复核步骤</a></p></details>
 ${choose('输入从哪里开始？','format',[['attrs','NAN 属性 · Attribute ID'],['mac','802.11 管理帧 · Frame Control'],['action','Public Action 帧体 · 04 09'],['ies','信息元素列表 · Element ID']])}
 <p id="formatHint" class="hint"></p>`:'')+
 `<label>十六进制字节流<textarea id="bytes" maxlength="4096" spellcheck="false">${initial}</textarea></label>
 <div class="tools"><button type="button" data-bytes="${initial}">原始示例</button><button type="button" data-bytes="03 09 00 11 22 33 44 55 66 01 00 00">服务描述</button><button type="button" data-bytes="${fixture(attributes.find(a=>a[0]===44))}">配对引导</button><button type="button" data-bytes="${initial.slice(0,-3)}">截断示例</button></div>`
}
function downloadExamples(){
 const link=document.createElement('a')
 link.download='atlas-synthetic.pcap'
 link.href=URL.createObjectURL(new Blob([samplePcap()],{type:'application/vnd.tcpdump.pcap'}))
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function packetIndex(list){
 if(list[0].id!==null)return ''
 const attrs=list.filter(o=>o.id!==null)
 return `<div class="packet-index"><b>共 ${attrs.length} 项属性 · 选择偏移跳转</b><div class="tools">${attrs.map(a=>`<button type="button" data-jump="${a.offset}">+${a.offset}　${codeID(a.id)} · ${a.name}</button>`).join('')}</div></div>`
}
function decoded(list){
 return packetIndex(list)+'<p id="byteInfo" role="status">选择字节或字段，查看对应位置。偏移从 0 开始。</p>'+list.map(o=>{
  const key=p=>'data-field="'+p+'" aria-pressed="false"'
  const bytes=o.fields.map(([k,p,x])=>x.map((b,j)=>`<button type="button" ${key(p)} aria-label="偏移 ${p+j}，${k}，${hex([b])}">${hex([b])}</button>`).join('')).join('')
  const values=o.fields.map(([k,p,x])=>[`<button type="button" ${key(p)}>${k}</button>`,p,x.length,'<code>'+hex(x)+'</code>',fieldMeaning(o.id,k,x)])
  return `<h2 id="offset-${o.offset}" tabindex="-1">${o.name} · ${o.len} B${o.id===null?'':' 载荷'}</h2><div class="dump">${bytes}</div>`+table(['字段','偏移','字节数','原值','解读 / 数值'],values)
 }).join('')
}
const choose=(label,id,choices)=>`<label>${label}<select id="${id}">${choices.map(([v,k])=>`<option value="${v}">${k}</option>`).join('')}</select></label>`
function methodPanel(){
 return `<details class="versions" id="methods"><summary>检查两端引导能力 · v4.0 表 128</summary>
 <p>输入两端通告的能力掩码，最多四位十六进制数。显示端和输入端的位号不同。此处只比较互补角色，和下方时序参数独立。</p>
 <div class="split">${input('设备 A · 能力值','maskA','0002','text','maxlength="6" spellcheck="false"')}${input('设备 B · 能力值','maskB','0020','text','maxlength="6" spellcheck="false"')}</div>
 <div class="tools"><button type="button" data-pair="0008 0080">二维码互补</button><button type="button" data-pair="0010 0100">NFC 互补</button><button type="button" data-pair="0002 0002">两个显示端</button></div>
 <div id="methodResult" aria-live="polite"></div><p class="hint"><a href="#frames/0x2C">查看 0x2C 字段</a> · <a href="#read/34">关联配对事件</a></p></details>`
}
function methodResult(){
 const raw=[$('#maskA').value.trim(),$('#maskB').value.trim()]
 if(raw.some(v=>!/^(?:0x)?[0-9a-f]{1,4}$/i.test(v)))return info('请输入 0000–FFFF','可以带 0x 前缀。请填数值，不是空口小端字节序列。',false)
 const [a,b]=raw.map(v=>parseInt(v,16))
 const pairs=bootstrapPairs(a,b)
 const describe=(v,i)=>'AB'[i]+' 端：'+(bootstrapLabels(v).join('、')||'未置位')+'（小端 '+hex([v&255,v>>8])+'）'
 return info(pairs.length?'可配合的基础方式 · '+pairs.length+' 组':'未找到可配合的基础方式',[a,b].map(describe).join('<br>')+'<br>'+pairs.map(([x,y])=>methodNames[x]+' ↔ '+methodNames[y]).join('、'),!!pairs.length)+
 '<p class="hint">只匹配位 0–8。位 14、15 按实现显示，不参与角色配对。可配合不保证授权、配对或业务成功。</p>'
}
const channelLists=[[2437,5180],[5180,2437]]
const scheduleExample=(pattern)=>Array.from({length:4},()=>pattern).join(' ')
const defaultPlans=[
 scheduleExample('00 00 FF FF 01 01 FF FF'),
 scheduleExample('01 01 FF FF 00 00 FF FF'),
 scheduleExample('00 01 00 FF 00 00 FF FF')
]
function planForm(){
 return `<div class="split">${slider('发出更新的格号','notice',7,0,31)}
 ${choose('执行方式及结果','outcome',[['success','延后切换 · 已成功'],['pending','延后切换 · 结果未知'],['failed','延后切换 · 已失败'],['immediate','立即切换 · 已成功']])}</div>
 <div class="tools"><button type="button" data-plan="wrap">跨周期切换</button><button type="button" data-plan="equal">同索引异频</button><button type="button" data-plan="reverse">异索引同频</button></div>
 <details class="versions" id="editPlans"><summary>编辑 32 格信道索引</summary>
 <p>A 端的 00 / 01 分别表示 2437 / 5180 MHz，B 端顺序相反。FF 表示未调度。三份计划以同一个时隙 0 为起点。</p>
 ${['A · 原计划','A · 新计划','B · 对端计划'].map((s,i)=>`<label>${s}<textarea rows="2" id="plan${i}" maxlength="256" spellcheck="false">${defaultPlans[i]}</textarea></label>`).join('')}</details>
 <p>点选任一格查看双方的频率、计划与时间范围。每格 16 TU，格号从 0 开始。</p>`
}
const matchText={idle:'至少一端未调度',common:'同频候选',different:'频率不同',unknown:'计划未确认'}
const planText={old:'原计划',new:'新计划',unknown:'未知计划'}
function describeSlot(i,slot){
 const freq=v=>v===null?'未调度':v===undefined?'未知':v+' MHz'
 return `周期 ${Math.floor(i/32)+1} · 第 ${i%32} 格 · [${16*i}, ${16*(i+1)}) TU<br>A（${planText[slot.source]}）${freq(slot.a)}，B ${freq(slot.b)} · ${matchText[slot.match]}`
}
function planResult(){
 try{
  const plans=defaultPlans.map((_,i)=>{
   try{return resolveSchedule($('#plan'+i).value,channelLists[i===2?1:0])}
   catch(e){throw Error(['A 原计划','A 新计划','B 计划'][i]+' · '+e.message)}
  })
  const mode=$('#outcome').value,n=Number($('#notice').value)
  const {boundary,slots}=scheduleSwitch(...plans,n,mode)
  const time=boundary*16,uncertain=slots[boundary].source==='unknown'
  const message=mode==='pending'?'未收到完成结果。':mode==='failed'?'更新失败，不推断回退状态。':mode==='immediate'?'假设请求在选定格开始时到达。':'按接口约定，通知所在格之后的下一格结束才切换。'
  const head=info((uncertain?'原定切换':'切换')+' · '+time+' TU（'+(time*1.024).toFixed(3)+' ms）',message+' 对应周期 '+(Math.floor(boundary/32)+1)+' 第 '+boundary%32+' 格。',!uncertain)
  const rows=[0,1].map(period=>{
   const part=slots.slice(period*32,period*32+32)
   const count=part.filter(s=>s.match==='common').length
   return `<h2>周期 ${period+1} · 已确认同频 ${count} 格（${16*count} TU）</h2>
    <div class="timeline">${part.map((slot,j)=>{
     const i=j+period*32
     const marker=i===boundary?'边界':i===n?'通知':planText[slot.source][0]
     return `<button type="button" class="${slot.match}" data-slot="${i}" aria-pressed="${i===boundary}" aria-label="周期 ${period+1} 第 ${j} 格，${planText[slot.source]}，${matchText[slot.match]}">${j}<small>${marker} · ${({common:'同',different:'异',idle:'空',unknown:'?'})[slot.match]}</small></button>`
    }).join('')}</div>`
  }).join('')
  return head+'<p class="hint">同 = 同频，异 = 异频，空 = 至少一端未调度，? = 计划未知。格号在第二周期重新从 0 开始。</p><div id="slotReadout" role="status">'+describeSlot(boundary,slots[boundary])+'</div>'+rows
 }catch(e){return info('请检查时隙表',e.message,false)}
}
function labForm(n,initial=sample){
 return [
 ()=>`<div class="split">${['发布端 A','订阅端 B'].map((t,i)=>`<fieldset><legend>${t}</legend><label>工作模式<select id="mode${i}">${i?'<option value="listen">被动订阅 · Passive</option><option value="active">主动订阅 · Active</option>':'<option value="send">主动通告 · Unsolicited</option><option value="reply">按需响应 · Solicited</option><option value="both">组合发布</option>'}</select></label>${input('服务名','name'+i,'photo-share')}<code id="sid${i}"></code>${input('过滤项（如 jpeg,*）','filter'+i,'jpeg')}</fieldset>`).join('')}</div>`,
 ()=>`<div class="trio">${addresses.map((addr,i)=>`<fieldset><legend>设备 ${'ABC'[i]}</legend><code>${addr}</code>${slider('偏好值','p'+i,[90,115,115][i],2,254)}${slider('随机因子','r'+i,[18,200,143][i],0,255)}<code id="rank${i}"></code></fieldset>`).join('')}</div>
 <label>离开的设备<select id="removed"><option value="">均在线</option><option value="0">A</option><option value="1">B</option><option value="2">C</option></select></label>
 <h2>独立比较两个集群 · §3.4.1.1</h2><p>将锚点偏好置于高 8 位，拼接低 19 位清零的 TSF。这里的 X、Y 与上方设备参数独立。</p>
 <div class="split">${[0,1].map(j=>'<fieldset><legend>集群 '+'XY'[j]+'</legend>'+input('锚点偏好','pref'+j,100)+input('TSF（μs）','tsf'+j,524288+j*524288)+'</fieldset>').join('')}</div>`,
 ()=>slider('从第一个窗口起点算起（TU）','tu',100,0,1023),
 ()=>packetEditor(initial),
 ()=>`<div class="split">${input('往返间隔 t₄ − t₁（ns）','rt',16020,'number','step="any" min="0"')}${input('应答间隔 t₃ − t₂（ns）','reply',16000,'number','step="any" min="0"')}</div>`,
 ()=>['A','B'].map((t,j)=>`<fieldset><legend>设备 ${t} 的可用时隙</legend><div class="split">${choose('信道','ch'+j,[['6','2.4 GHz · 6'],['36','5 GHz · 36']])}${choose('可用性','commit'+j,[['committed','已承诺'],['potential','潜在']])}</div><div class="slots">${rep(8,i=>`<label><input id="slot${j}${i}" type="checkbox" ${[[0,1,4],[1,2,4]][j].includes(i)?'checked':''}><span>${i+1}</span></label>`)}</div></fieldset>`).join(''),
 ()=>`<div class="trio">${choose('链路条件','link',[['reuse','已有兼容 NDL'],['new','新调度需确认']])}${choose('对端响应','decision',[['accept','继续'],['reject','拒绝']])}${choose('网络与应用','network',[['ok','服务就绪'],['pending','地址未就绪'],['refused','端口拒绝'],['lost','网络丢失']])}</div>`,
 ()=>`${methodPanel()}<div class="trio">${choose('信任关系','relationship',[['new','首次配对'],['known','已有配对']])}${choose('引导响应','response',[['ok','接受'],['retry','稍后重试一次'],['reject','拒绝']])}${choose('配对结果','verification',[['ok','成功'],['fail','失败']])}</div>`,
 ()=>`<label>各轮首条业务响应时延（ms），失败填 -<textarea id="runs" maxlength="12000" spellcheck="false">210 340 230 190 370 295 - 2100 960 260</textarea></label>${input('限时（ms）','deadline',1000,'number','min="0" step="any"')}`,
 planForm
 ][n]()
}
const notes=['有序过滤项用英文逗号分隔，* 表示零长度通配，留空表示无列表。双方各复用一组收发项，只支持服务名的常用 ASCII 子集。假设双方同信道、窗口重叠且无丢包。图中展示足以完成发现的一条路径。','固定三台设备的地址，偏好值选取普通非零示例范围。十六进制从高位到低位显示。离开模型假设剩余节点互相可见，省略传播、跳数、退避及实际超时。','采用 v3.2 的 2.4 GHz 基本模型，假定每个窗口均参与。条带表示可参与窗口的时间，不是发送成功概率。','四种输入格式需手动选对起点。35 类属性支持字段解读，0x2D、0x2E 仅识别名称。未知载荷原样保留。所有输入仅在本地解析。','光速近似取 299 792 458 m/s。假定路径对称，忽略时钟频偏、设备校准误差和多径。','假设两个 8 位示意位图起点和粒度相同，单射频且不换信道。实际可用性还要核对信道、周期和调度约束。']
notes.push(
 '非安全关联的简化单播示意。新调度选取需要确认的分支，省略重传与其他管理帧。网络、TCP、应用事件分层展示。',
 '基于 v4.0 引导方式引用与开源字段做的教学流程。首次设置与再次验证各压缩为逻辑步骤，未实现密钥操作或真实消息计时。',
 '示例为合成数据。每个数字是一轮从本机发起到首次业务响应的时间，以英文逗号、中文逗号或空格分隔。等于阈值计成功。只对成功轮次排序，取向上取整的百分位名次。数据仅在本页计算。'
)
notes.push('基于 Linux nl80211 的延后切换模型。两端使用相同的 20 MHz 带宽与时间基准，忽略切换开销、竞争和其他无线业务。未确认的时间段不计入同频候选。')
function bindLab(n){
 const val=id=>document.getElementById(id).value
 const form=document.querySelector('#panel'),out=document.querySelector('#result')
 if(n!==3)out.setAttribute('aria-live','polite')
 let revision=0
 async function serviceID(i,rev){
  let s=norm(val('name'+i)),target=document.getElementById('sid'+i)
  target.textContent=''
  if(!valid(s)||!window.crypto?.subtle)return
  let digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
  if(rev===revision)target.textContent='ID  '+hex(new Uint8Array(digest,0,6))
 }
 function update(){
  revision++
  form.querySelectorAll('input[type=range]').forEach(el=>document.getElementById(el.id+'Out').value=el.value)
  if(n===0){
   const a=val('mode0'),b=val('mode1'),[ok,title,t]=discover(a,b,val('name0'),val('name1'),val('filter0'),val('filter1'))
   serviceID(0,revision);serviceID(1,revision)
   out.innerHTML='<div class="exchange"><b>发布端 A</b><div>'+(b==='active'?'<span class="reverse">Subscribe</span>':'')+(a!=='reply'||ok?'<span>Publish</span>':'')+(a==='reply'&&b==='listen'?'静默等待':'')+'</div><b>订阅端 B</b></div>'+info(title,t,ok)
  }else if(n===1){
   let ranks=addresses.map((x,i)=>master(val('p'+i),val('r'+i),x))
   ranks.forEach((r,i)=>document.getElementById('rank'+i).textContent='0x'+r.toUpperCase())
   let order=[0,1,2].sort((a,b)=>ranks[a]>ranks[b]?-1:1),[a,b]=order
   out.innerHTML=info('最高排名为设备 '+ 'ABC'[a],order.map(i=>'ABC'[i]).join(' ＞ ')+'。前两名由'+(val('p'+a)!==val('p'+b)?'偏好值':val('r'+a)!==val('r'+b)?'随机因子':'接口地址')+'决定。')
   try{
    const grades=[0,1].map(j=>clusterGrade(val('pref'+j),val('tsf'+j)))
    const removed=val('removed'),remaining=order.filter(i=>String(i)!==removed)
    out.innerHTML+=info('集群等级 · '+(grades[0]===grades[1]?'相同':grades[0]>grades[1]?'X 较高':'Y 较高'),grades.map((g,j)=>'XY'[j]+'　0x'+g.toString(16).padStart(18,'0')).join('<br>'))+
    info('锚点记录推演','初始候选 '+ 'ABC'[a]+(removed===''?'。选择离开的设备，观察候选变化。':Number(removed)===a?' → 失去更新 → 假定旧记录过期 → 剩余最高排名 '+ 'ABC'[remaining[0]]+'。':' 仍在，最高排名不变。'))
   }catch(e){out.innerHTML+=info('请检查集群输入',e.message,false)}
  }else if(n===2){
   let t=+val('tu'),wait=waitTU(t)
   out.innerHTML=`<div class="track"><i style="left:${t/10.24}%"></i></div><div class="scale"><span>0 TU</span><span>512 TU</span><span>1024 TU</span></div>`+info(wait?'还需等待 '+(wait*1.024).toFixed(3)+' ms':'正在发现窗口内','蓝色区域是发现窗口，竖线是观察起点。'+(wait?'距离下一窗口还有 '+wait+' TU。':'本窗口还剩 '+(16-t%512)+' TU。'))
  }else if(n===3){
   try{
    const format=$('#format')?.value||'attrs'
    if($('#formatHint'))$('#formatHint').textContent={
     attrs:'从 1 B ID 和 2 B 小端长度起读。选择上方整帧示例会自动切换模式。',
     mac:'仅限 Beacon 或未保护的 Public Action 帧，不带 Radiotap、FCS 或分片。粘贴单帧十六进制，不能直接导入 PCAP。',
     action:'从 04 09 50 6F 9A 开始，后接 13（SDF）或 18（NAF）及对应字段。',
     ies:'支持串联信息元素。只展开厂商元素 DD 中的 50 6F 9A 13。'
    }[format]
    const list=parsePacket(val('bytes'),format)
    out.innerHTML=decoded(list)
   }catch(e){out.innerHTML=info('无法解析',e.message,false)}
  }else if(n===4){
   let rt=+val('rt'),reply=+val('reply'),d=meters(rt,reply)
   out.innerHTML=!val('rt')||!val('reply')||reply<0||d<0||!Number.isFinite(d)?info('请检查时间间隔','应答间隔应为非负值，且不能超过往返间隔。',false):info('理想距离 '+d.toFixed(3)+' m','单程传播时间为 ('+rt+' − '+reply+') / 2 = '+((rt-reply)/2).toFixed(3)+' ns。单程时间每增加 1 ns，距离增加约 30 cm。')
  }else if(n===6||n===7){
   if(n===6)$('#network').disabled=val('decision')==='reject'
   else{
    $('#methodResult').innerHTML=methodResult()
    $('#response').disabled=val('relationship')==='known'
    $('#verification').disabled=!$('#response').disabled&&val('response')==='reject'
   }
   const [rows,title,description,ok]=n===6?pathScenario(val('link'),val('decision'),val('network')):pairingScenario(val('relationship'),val('response'),val('verification'))
   out.innerHTML=info(title,description,ok)+sequence('发起端','对端',rows,'流程推演 · 纵向间隔不代表实际时延。')
  }else if(n===9){
   out.innerHTML=planResult()
  }else if(n===8){
   try{
    const {success,total,p50,p95,late,failed}=latencyStats(val('runs'),Number(val('deadline')))
    out.innerHTML=info('限时成功率 '+(success*100/total).toFixed(1)+'%','共 '+total+' 轮，成功 '+success+' 轮，超时 '+late+' 轮，失败 '+failed+' 轮。')+(success?table(['成功样本','P50','P95'],[[success,p50+' ms',p95+' ms']]):'<p>没有限时成功的样本，无法计算分位数。</p>')
   }catch(e){out.innerHTML=info('请检查样本',e.message,false)}
  }else{
   let slots=Array.from({length:8},(_,i)=>i).filter(i=>[0,1].every(j=>document.getElementById('slot'+j+i).checked))
   const same=val('ch0')===val('ch1'),pending=[0,1].some(j=>val('commit'+j)==='potential')
   if(!same)slots=[]
   out.innerHTML='<div class="slots">'+rep(8,i=>'<span class="'+(slots.includes(i)?'common':'')+'">'+(i+1)+'</span>')+'</div>'+info((pending?'待协商时隙 ':'同信道承诺交集 ')+slots.length+' / 8',!same?'信道不同，时间重叠也无法直接通信。':slots.length?'时隙 '+slots.map(i=>i+1).join('、')+'。'+(pending?'至少一端只有潜在可用性，尚不能计为承诺。':'仍需检查调度是否成立。'):'两端需要调整可用时间或另选信道。',!!slots.length)
  }

 }
 form.oninput=update
 form.onsubmit=e=>e.preventDefault()
 form.onreset=()=>requestAnimationFrame(update)
 form.onclick=e=>{
  const b=e.target.closest('button')
  if(b?.dataset.plan){
   const wrap=b.dataset.plan==='wrap'
   $('#notice').value=wrap?'31':'7'
   $('#outcome').value='success'
   defaultPlans.forEach((d,i)=>$('#plan'+i).value=wrap?d:Array(32).fill(i===2&&b.dataset.plan==='reverse'?'01':'00').join(' '))
   update()
  }
  if(b?.dataset.slot){
   const i=Number(b.dataset.slot)
   const plans=defaultPlans.map((_,j)=>resolveSchedule($('#plan'+j).value,channelLists[j===2?1:0]))
   const {slots}=scheduleSwitch(...plans,+val('notice'),val('outcome'))
   out.querySelectorAll('[data-slot]').forEach(el=>el.setAttribute('aria-pressed',el===b))
   $('#slotReadout').innerHTML=describeSlot(i,slots[i])
  }
  if(b?.dataset.pair){
   const [a,c]=b.dataset.pair.split(' ')
   $('#maskA').value=a;$('#maskB').value=c;update()
  }
  if(b?.id==='samplePcap')downloadExamples()
  if(b?.dataset.jump){
   const h=document.getElementById('offset-'+b.dataset.jump)
   h.focus({preventScroll:true});h.scrollIntoView()
  }
  if(b?.dataset.bytes){
   if($('#format'))$('#format').value=b.dataset.mode||'attrs'
   document.getElementById('bytes').value=b.dataset.bytes;update()}
  if(b?.dataset.field){
   let pos=b.dataset.field
   out.querySelectorAll('[data-field]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.field===pos))
   const cells=out.querySelector('tr [data-field="'+pos+'"]').closest('tr').cells
   document.getElementById('byteInfo').textContent=cells[0].textContent+' ｜ 偏移 '+pos+' ｜ '+cells[2].textContent+' B ｜ '+cells[3].textContent.slice(0,48)+(cells[3].textContent.length>48?'…':'')+' ｜ '+cells[4].textContent
  }
 }
 update()
}
