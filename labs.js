const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0').toUpperCase()).join(' ')
const input=(title,id,value,type='text',extra='')=>`<label>${title}<input id="${id}" type="${type}" value="${value}" ${extra}></label>`
const slider=(t,id,v,min,max)=>input(t+'<output id="'+id+'Out"></output>',id,v,'range','min="'+min+'" max="'+max+'"')
const info=(title,t,ok=true)=>`<div class="notice ${ok?'':'warn'}"><strong>${title}</strong><div>${t}</div></div>`
const addresses=['02:00:00:00:00:11','02:00:00:00:00:22','02:00:00:00:00:33']
const sample='00 02 00 64 2A  02 06 00 A1 B2 C3 D4 E5 F6'
function labForm(n){
 return [
 ()=>`<div class="split">${['发布端 A','订阅端 B'].map((t,i)=>`<fieldset><legend>${t}</legend><label>工作模式<select id="mode${i}">${i?'<option value="listen">被动订阅 · Passive</option><option value="active">主动订阅 · Active</option>':'<option value="send">主动通告 · Unsolicited</option><option value="reply">按需响应 · Solicited</option>'}</select></label>${input('服务名','name'+i,'photo-share')}<code id="sid${i}"></code>${input('过滤项（可留空）','filter'+i,'jpeg')}</fieldset>`).join('')}</div>`,
 ()=>`<div class="trio">${addresses.map((addr,i)=>`<fieldset><legend>设备 ${'ABC'[i]}</legend><code>${addr}</code>${slider('偏好值','p'+i,[90,115,115][i],2,254)}${slider('随机因子','r'+i,[18,200,143][i],0,255)}<code id="rank${i}"></code></fieldset>`).join('')}</div>`,
 ()=>slider('从第一个窗口起点算起（TU）','tu',100,0,1023),
 ()=>`<label>属性字节流（十六进制）<textarea id="bytes" maxlength="4096" spellcheck="false">${sample}</textarea></label><div class="tools"><button type="button" data-bytes="${sample}">组合示例</button><button type="button" data-bytes="03 09 00 11 22 33 44 55 66 01 00 00">服务描述</button><button type="button" data-bytes="00 02 00 64">截断示例</button></div>`,
 ()=>`<div class="split">${input('往返间隔 t₄ − t₁（ns）','rt',16020,'number','step="any" min="0"')}${input('应答间隔 t₃ − t₂（ns）','reply',16000,'number','step="any" min="0"')}</div>`,
 ()=>['A','B'].map((t,j)=>`<fieldset><legend>设备 ${t} 的可用时隙</legend><div class="slots">${rep(8,i=>`<label><input id="slot${j}${i}" type="checkbox" ${[[0,1,4],[1,2,4]][j].includes(i)?'checked':''}><span>${i+1}</span></label>`)}</div></fieldset>`).join('')
 ][n]()
}
const notes=['单服务、单项过滤模型。空项视为不设限，只支持服务名的常用 ASCII 子集。假设双方同信道、窗口重叠且无丢包。图中展示足以完成发现的一条路径。','固定三台设备的地址，偏好值选取普通非零示例范围。十六进制从高位到低位显示。只比较当前排名，不模拟锚点记录的收敛过程。','采用 v3.2 的 2.4 GHz 基本模型，假定每个窗口均参与。条带表示可参与窗口的时间，不是发送成功概率。','输入须从 NAN Attribute ID 开始。支持 0x00–0x03 的基本字段，其他属性按长度跳过。仅检查结构，未验证完整语义。内容仅在本地解析。','光速近似取 299 792 458 m/s。假定路径对称，忽略时钟频偏、设备校准误差和多径。','仅计算同一信道、相同粒度的两个 8 位示意位图的交集。实际可用性还要核对信道、周期和调度约束。']
function bindLab(n){
 const val=id=>document.getElementById(id).value
 const form=document.querySelector('#panel'),out=document.querySelector('#result')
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
   out.innerHTML='<div class="exchange"><b>发布端 A</b><div>'+(b==='active'?'<span class="reverse">Subscribe</span>':'')+(a==='send'||ok?'<span>Publish</span>':'')+(a==='reply'&&b==='listen'?'静默等待':'')+'</div><b>订阅端 B</b></div>'+info(title,t,ok)
  }else if(n===1){
   let ranks=addresses.map((x,i)=>master(val('p'+i),val('r'+i),x))
   ranks.forEach((r,i)=>document.getElementById('rank'+i).textContent='0x'+r.toUpperCase())
   let order=[0,1,2].sort((a,b)=>ranks[a]>ranks[b]?-1:1),[a,b]=order
   out.innerHTML=info('最高排名为设备 '+ 'ABC'[a],order.map(i=>'ABC'[i]).join(' ＞ ')+'。前两名由'+(val('p'+a)!==val('p'+b)?'偏好值':val('r'+a)!==val('r'+b)?'随机因子':'接口地址')+'决定。')
  }else if(n===2){
   let t=+val('tu'),wait=waitTU(t)
   out.innerHTML=`<div class="track"><i style="left:${t/10.24}%"></i></div><div class="scale"><span>0 TU</span><span>512 TU</span><span>1024 TU</span></div>`+info(wait?'还需等待 '+(wait*1.024).toFixed(3)+' ms':'正在发现窗口内','蓝色区域是发现窗口，竖线是观察起点。'+(wait?'距离下一窗口还有 '+wait+' TU。':'本窗口还剩 '+(16-t%512)+' TU。'))
  }else if(n===3){
   try{
    let list=parseAttrs(val('bytes'))
    out.innerHTML=list.map(o=>`<h3>${o.name} · ${o.len} B 载荷</h3><div class="bytes">${o.fields.map(([k,p,x])=>`<button type="button" data-value="${k} ｜ 偏移 ${p} ｜ ${x.length} B${k==='Length'?' ｜ 长度 '+o.len:x.length===1?' ｜ 十进制 '+x[0]:''}"><small>${k}</small><code>${hex(x)}</code></button>`).join('')}</div>`).join('')+'<p id="byteInfo">点选字段查看偏移和数值。</p>'
   }catch(e){out.innerHTML=info('无法解析',e.message,false)}
  }else if(n===4){
   let rt=+val('rt'),reply=+val('reply'),d=meters(rt,reply)
   out.innerHTML=!val('rt')||!val('reply')||reply<0||d<0||!Number.isFinite(d)?info('请检查时间间隔','应答间隔应为非负值，且不能超过往返间隔。',false):info('理想距离 '+d.toFixed(3)+' m','单程传播时间为 ('+rt+' − '+reply+') / 2 = '+((rt-reply)/2).toFixed(3)+' ns。单程时间每增加 1 ns，距离增加约 30 cm。')
  }else{
   let slots=Array.from({length:8},(_,i)=>i).filter(i=>[0,1].every(j=>document.getElementById('slot'+j+i).checked))
   out.innerHTML='<div class="slots">'+rep(8,i=>'<span class="'+(slots.includes(i)?'common':'')+'">'+(i+1)+'</span>')+'</div>'+info('共同可用 '+slots.length+' / 8',slots.length?'候选时隙为 '+slots.map(i=>i+1).join('、')+'。':'两端需要调整可用时间或另选信道。',!!slots.length)
  }
 }
 form.oninput=update
 form.onsubmit=e=>e.preventDefault()
 form.onreset=()=>requestAnimationFrame(update)
 form.onclick=e=>{
  const b=e.target.closest('button')
  if(b?.dataset.bytes){document.getElementById('bytes').value=b.dataset.bytes;update()}
  if(b?.dataset.value){out.querySelectorAll('.active').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById('byteInfo').textContent=b.dataset.value}
 }
 update()
}
