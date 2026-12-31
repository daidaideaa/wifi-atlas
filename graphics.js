const paths={
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
lab:'M9 3H15M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M7 15H17',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16L21 21',
moon:'M21 14A9.3 9.3 0 0 1 10 3A9.3 9.3 0 1 0 21 14Z',
sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M2 12H4M12 20V22M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
menu:'M3 6H21M3 12H21M3 18H21',pause:'M9 6V18M15 6V18',play:'M7 4L19 12L7 20Z',list:'M8 5H21M8 12H21M8 19H21M3 5H3.3M3 12H3.3M3 19H3.3',
layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
signal:'M2 9Q12 0 22 9M5 13Q12 6 19 13M9 17Q12 14 15 17M12 20V20.3',
chip:'M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
link:'M9 15L15 9M11 6L13 4A5 5 0 0 1 20 11L17 14M7 10L4 13A5 5 0 0 0 11 20L14 17'
}
const ico=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
// Each step specifies direction relative to the left participant.
function sequence(left,right,steps,caption){
 return `<figure class="sequence"><div><b>${left}</b><b>${right}</b></div><ol>${steps.map(([dir,msg])=>`<li class="${dir?'to':'from'}"><span class="sr">${dir?left+' 发往 '+right:right+' 发往 '+left}</span>${msg}</li>`).join('')}</ol><figcaption>${caption}</figcaption></figure>`
}
const diagrams={
 6:()=>sequence('发布端','订阅端',[[0,'Subscribe'],[1,'Publish'],[0,'Follow-up（可选）']],'按需发布与主动订阅，假定匹配成功。时间向下，间隔不按比例。'),
 11:()=>sequence('发起端','响应端',[[1,'Data Path Request'],[0,'Data Path Response'],[1,'Data Path Confirm（条件分支）']],'新调度可能需要确认。拒绝分支在响应时结束，安全关联可能另有消息。'),
 14:()=>sequence('响应端','发起端',[[1,'FTM · t₁ → t₂'],[0,'ACK · t₃ → t₄']],'左端测 t₄ − t₁，右端测 t₃ − t₂。示意单轮时间戳。'),
 21:()=>sequence('查询端','服务端',[[1,'GAS Request'],[0,'GAS Response']],'简化的进一步查询，省略分片与延后响应。'),
 24:()=>sequence('请求端','对端',[[1,'Request'],[0,'Comeback + Cookie'],[1,'等待后重试 · Cookie'],[0,'Accepted']],'引导的重试示意。接受引导后仍要核对配对结果。')
}
