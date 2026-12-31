const $=x=>document.querySelector(x)
const nav=[['home','概览'],['guide','协议指南'],['lab','交互实验室'],['terms','术语表'],['sources','资料库']]
const href=i=>'#read/'+(i+1)
const sourceLink=i=>`<a class="source" href="${sources[i][3]}" target="_blank" rel="noopener noreferrer"><small>${sources[i][0]}</small><b>${sources[i][1]}</b><span>${sources[i][2]}</span></a>`
const repoURL='https://github.com/daidaideaa/wifi-atlas'
$('nav').innerHTML=nav.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')
$('#search').innerHTML=ico('search')+'<span>搜索</span><kbd>⌘ K</kbd>'
$('#menu').innerHTML=ico('menu')
function theme(){
 const dark=document.documentElement.dataset.theme==='dark'
 $('#theme').innerHTML=ico(dark?'sun':'moon')
 $('#theme').title=dark?'切换浅色模式':'切换深色模式'
}
theme()
$('#theme').onclick=()=>{let el=document.documentElement;el.dataset.theme=el.dataset.theme==='dark'?'light':'dark';try{localStorage.atlasTheme=el.dataset.theme}catch{}theme()}
function menu(on){$('nav').classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',on)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false);if(e.target.closest('#matches a'))$('#finder').close()})
const title=(t,s)=>`<div class="title"><h1>${t}</h1><p>${s}</p></div>`
const head=(s,a,b)=>`<div class="heading"><h2>${s}</h2><a href="#${a}">${ico('list')}${b}</a></div>`
const labs=(count=6)=>'<div class="labgrid">'+experiments.slice(0,count).map(([t,d,k],i)=>`<a class="unit" href="#lab/${i+1}">${ico(k)}<div><h3>${t}</h3><p>${d}</p></div></a>`).join('')+'</div>'
function home(){
 return `<div class="sky"><div class="wrap hero"><div class="copy"><div class="eyebrow">NEIGHBOR AWARENESS NETWORKING</div>
 <h1>Wi-Fi <em>Aware</em></h1><p>无需路由器，附近的设备如何发现彼此、建立连接？<br class="wide">通过图解和交互实验，读懂 NAN 协议的工作原理。</p>
 <div class="cta"><a class="btn blue" href="#read/1">${ico('book')}开始阅读</a><a class="btn" href="#lab">${ico('lab')}交互实验室</a></div></div>
 <div class="visual">${network()}<button id="pause" class="icon"></button></div></div></div>
 <div class="wrap landing">${head('协议指南','guide','全部 '+chapters.length+' 篇')}<div class="four">${groups.map(([g,d,k,c],i)=>`<a class="topic" style="--tone:${c}" href="#guide/${i+1}">${drawing(i)}<h3>${g}</h3><p>${d}</p></a>`).join('')}</div>
 ${head('交互实验室','lab','全部实验')}${labs(3)}</div>`
}
const entries=(g)=>chapters.map((c,i)=>Math.floor(i/5)===g?`<a class="row" href="${href(i)}"><b>${c[0]}</b><span>${c[1]}</span></a>`:'').join('')
function guide(g){
 return title('协议指南','从设备第一次相遇，读到应用传出第一个数据包。')+
 '<div class="tabs">'+['全部章节',...groups.map(g=>g[0])].map((t,i)=>`<a class="${g===i?'active':''}" href="#guide${i?'/'+i:''}">${t}</a>`).join('')+'</div>'+
 groups.map(([t,d,k,c],i)=>!g||g===i+1?`<section><h2 style="--tone:${c}">${ico(k)}${t}</h2>${entries(i)}</section>`:'').join('')
}
function article(i){
 let [t,en,ref,lab,src,q,flow,idea,example,check]=chapters[i],g=Math.floor(i/5)
 return `<div class="crumb"><a href="#guide">协议指南</a> / <a href="#guide/${g+1}">${groups[g][0]}</a></div><div class="reading"><aside>${groups.map(([s],j)=>`<details ${j===g?'open':''}><summary>${s}</summary>${chapters.map((c,k)=>Math.floor(k/5)===j?`<a class="${k===i?'active':''}" href="${href(k)}">${c[0]}</a>`:'').join('')}</details>`).join('')}</aside>
 <article><small>${en}</small><h1>${t}</h1><p class="lead">${q}</p><p>${idea}</p>
 <div class="flow">${flow.split('|').map(x=>'<span>'+x+'</span>').join('')}</div>
 <h2>举个例子</h2><p>${example}</p><h2>验证时要注意什么</h2><p>${check}</p>
 <a class="btn blue" href="#lab/${lab+1}">${ico('lab')}${experiments[lab][0]}</a>
 <div class="refs"><b>查阅依据</b><p><a href="#sources">Wi-Fi Aware Specification v3.2</a> · ${ref}</p>${[...new Set([src,...(i===17?[1]:[])])].map(j=>`<a target="_blank" rel="noopener" href="${sources[j][3]}">${sources[j][0]} · ${sources[j][1]}</a>`).join('<br>')}</div>
 <div class="between">${i?`<a href="${href(i-1)}"><small>上一篇</small>${chapters[i-1][0]}</a>`:'<a href="#guide">全部章节</a>'}${i<19?`<a href="${href(i+1)}"><small>下一篇</small>${chapters[i+1][0]}</a>`:'<a href="#lab">进入实验室</a>'}</div></article></div>`
}
function lab(n){
 return `<div class="crumb"><a href="#lab">交互实验室</a> / ${experiments[n][0]}</div>${title(...experiments[n])}
 <form id="panel">${labForm(n)}<div id="result" aria-live="polite"></div><div class="end"><button type="reset">恢复示例</button></div></form><p class="hint">模型范围　${notes[n]}</p>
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
 return title('资料库','规范条文、平台文档和源码分别回答协议要求、接口行为和实现细节。')+
 info('Wi-Fi Aware™ Specification v3.2 · 2020','本站以这一版为基础标注章节，未覆盖所有后续版本。早期公开版本包括 v1.0（2015）、v2.0（2017）和 v3.0（2018）。原文与图表版权归各自权利人，本站提供原创笔记及外部索引。')+
 '<section class="sources">'+sources.map((s,i)=>sourceLink(i)).join('')+'</section><p class="hint">本项目为独立学习资料，与 Wi-Fi Alliance 及各平台厂商无隶属关系。实验使用简化模型，不能用于认证判定。</p>'
}
const finder=$('#finder'),query=$('#query')
function results(){
 const s=query.value.trim().toLowerCase(),data=[
 ...experiments.map(([t,d],i)=>[t,'实验','#lab/'+(i+1),d]),
 ...chapters.map((c,i)=>[c[0],'指南',href(i),c.join(' ')]),
 ...glossary.map(([t,d,i])=>[t,'术语',href(i),d]),
 ...sources.map(([a,t,d])=>[t,'资料','#sources',a+d])]
 const key=x=>(x[0]+' '+x[3]).toLowerCase()
 $('#matches').innerHTML=data.filter(x=>key(x).includes(s)).sort((a,b)=>key(a).indexOf(s)-key(b).indexOf(s)).slice(0,s?40:8).map(([t,d,h])=>`<a class="row" href="${h}"><b>${t}</b><span>${d}</span></a>`).join('')||'<p>没有找到匹配内容，试试 NDP、测距或同步。</p>'
}
$('#search').onclick=()=>{query.value='';results();finder.showModal();query.focus()}
query.oninput=results
query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#matches a')?.click()}}
finder.onclick=e=>{if(e.target===finder)finder.close()}
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}if(e.key==='Escape')menu(false)})
function render(){
 let [r,num]=location.hash.slice(1).split('/'),i=Number(num)||0
 if(!nav.some(x=>x[0]===r)&&r!=='read')r='home'
 if(!Number.isInteger(i)||i<0||i>({guide:4,lab:6,read:20}[r]||0))i=0
 if(r==='read'&&!i)r='guide'
 const body=r==='home'?home():r==='guide'?guide(i):r==='read'?article(i-1):r==='lab'?i?lab(i-1):title('交互实验室','调整参数，观察服务匹配、时间窗口、测距和报文解析结果。')+labs():r==='terms'?terms():sourcesPage()
 $('#main').innerHTML=r==='home'?body:'<div class="wrap inner '+(r==='read'?'full':'')+'">'+body+'</div>'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(r==='read'?'guide':r)))
 if(r==='home'){
  const btn=$('#pause'),svg=$('.network')
  function pause(on){on?svg.pauseAnimations():svg.unpauseAnimations();svg.classList.toggle('paused',on);btn.innerHTML=ico(on?'play':'pause');btn.title=on?'播放动画':'暂停动画';btn.setAttribute('aria-label',btn.title)}
  pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
  btn.onclick=()=>pause(!svg.animationsPaused())
 }
 if(r==='terms'){filter();$('#filter').oninput=filter}
 if(r==='lab'&&i)bindLab(i-1)
 document.title=$('h1').textContent+' · Wi-Fi Atlas'
 window.scrollTo(0,0)
}
window.onhashchange=render
$('footer .wrap').insertAdjacentHTML('beforeend','<a href="'+repoURL+'">GitHub</a>')
render()
