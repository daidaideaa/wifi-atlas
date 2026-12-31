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
function network(){
const sat=[[155,119],[489,110],[112,308],[509,308]]
return `<svg class="network" viewBox="0 0 640 425" role="img" aria-label="手机、笔记本、音箱与手表共享 NAN 发现窗口，中央图标代表共同的同步节拍">
<defs>
<linearGradient id="metal" x2=".8" y2="1"><stop stop-color="#faffff"/><stop offset=".52" stop-color="#e0edff"/><stop offset="1" stop-color="#93b7f8"/></linearGradient>
<linearGradient id="edge"><stop stop-color="#99bbf4"/><stop offset=".46" stop-color="#f7fcff"/><stop offset=".55" stop-color="#98baff"/><stop offset="1" stop-color="#5684e8"/></linearGradient>
<linearGradient id="glass" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#c7dcff"/><stop offset="1" stop-color="#6a9dff"/></linearGradient>
<linearGradient id="blue" x2=".65" y2="1"><stop stop-color="#80c5ff"/><stop offset=".5" stop-color="#418aff"/><stop offset="1" stop-color="#1453ff"/></linearGradient>
<linearGradient id="deep"><stop stop-color="#447dff"/><stop offset=".46" stop-color="#1e60ff"/><stop offset=".54" stop-color="#0c40e7"/><stop offset="1" stop-color="#073bc7"/></linearGradient>
<radialGradient id="fog"><stop stop-color="#6eacff" stop-opacity=".45"/><stop offset="1" stop-color="#a5d0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="fade"><stop offset=".5" stop-color="white"/><stop offset="1"/></radialGradient>
<mask id="mask"><ellipse cx="320" cy="218" rx="350" ry="231" fill="url(#fade)"/></mask>
<pattern id="grid" width="72" height="40" patternUnits="userSpaceOnUse"><path d="M0 0L72 40M72 0L0 40" stroke="#73a4ef" stroke-width=".6" opacity=".55"/></pattern>
<pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#3b6ad9"/></pattern>
<filter id="blur" x="-60%" width="220%" y="-80%" height="260%"><feGaussianBlur stdDeviation="8"/></filter>
<path id="tile" d="M-96 -8L-16 -53Q0 -62 16 -53L96 -8Q110 0 96 8L16 53Q0 62 -16 53L-96 8Q-110 0 -96 -8Z"/>
<g id="wifi" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"><path d="M-42 -10Q0 -45 42 -10M-27 5Q0 -18 27 5M-13 20Q0 9 13 20"/><circle cy="34" r="6" fill="currentColor" stroke="none"/></g>
</defs>
<path d="M0 0H640V425H0Z" fill="url(#grid)" mask="url(#mask)"/>
<ellipse cx="320" cy="219" rx="285" ry="178" fill="url(#fog)"/>
<g fill="none" stroke="#579aff">${rep(5,i=>`<ellipse cx="320" cy="221" rx="${119+i*36}" ry="${65+i*20}" opacity="${.69-i*.10}" stroke-width="1.1" ${i==3?'stroke-dasharray="4 6"':''}/>`)}
<ellipse class="pulse" cx="320" cy="221" rx="120" ry="66" stroke-width="2"/></g>
${sat.map(([x,y],i)=>`<path d="M320 221L${x} ${y}" stroke="#237aff" stroke-dasharray="5 5" stroke-width="1.8"/><circle fill="#1464ff" stroke="white" stroke-width="1.7" r="4.6" cx="0" cy="0"><animateMotion dur="${2.6+i*.4}s" repeatCount="indefinite" path="M${x} ${y} L320 221"/></circle>`).join('')}
${[[73,180],[279,75],[390,359],[573,210],[229,342],[459,141],[350,82],[207,290],[182,209],[413,282]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3+2}" fill="#478dff" stroke="#edf6ff" stroke-width="1.4"/>`).join('')}
<g transform="translate(320 197)">
<use href="#tile" y="48" fill="#2460fd" opacity=".38" filter="url(#blur)"/>
${[35,21,7].map((y,i)=>`<g transform="translate(0 ${y})"><path d="M-103 0V10Q-103 14 -96 18L-16 63Q0 72 16 63L96 18Q103 14 103 10V0Z" fill="url(#${i===2?'deep':'edge'})"/><use href="#tile" fill="url(#${i===2?'blue':'metal'})" stroke="#f3faff" stroke-width="1.6"/></g>`).join('')}
<use href="#wifi" transform="translate(0 4) scale(1.04 .83)" color="white"/>
</g>
<g fill="#2568ea" opacity=".32" filter="url(#blur)">${sat.map(([x,y])=>`<ellipse cx="${x}" cy="${y+29}" rx="48" ry="15"/>`).join('')}</g>
<!-- Phone -->
<g transform="translate(128 28) skewY(26) rotate(7)" stroke="#6293f2">
<rect x="-5" y="4" width="61" height="108" rx="11" fill="url(#edge)"/><rect width="61" height="108" rx="11" fill="#fbfdff"/>
<rect x="4" y="5" width="53" height="98" rx="8" fill="url(#glass)" stroke="none"/><rect x="22" y="8" width="17" height="4" rx="2" fill="#507dd8" stroke="none"/>
<use href="#wifi" transform="translate(30 53) scale(.34)" color="#2469fe"/></g>
<!-- Notebook -->
<g transform="translate(482 135)" stroke="#729df3" stroke-linejoin="round" stroke-width="1.25">
<g transform="matrix(.97 .50 -.13 1 -13 -107)"><rect x="4" width="100" height="71" rx="5" fill="url(#edge)"/><rect width="100" height="71" rx="5" fill="#fff"/><rect x="5" y="5" width="90" height="60" rx="2" fill="url(#glass)" stroke="none"/><use href="#wifi" transform="translate(50 35) scale(.43)" color="#417dff"/></g>
<path d="M-122 12V18L-25 68L75 20V14L-25 62Z" fill="url(#edge)"/>
<path d="M-25 62L75 14L-22 -36L-122 12Z" fill="url(#metal)"/>
<g transform="matrix(1 -.48 1 .51 -105 13)" fill="#789fea" stroke="none">${rep(5,j=>rep(12,i=>`<rect x="${i*7}" y="${j*7}" width="6" height="5.5" rx="1"/>`))}<rect x="28" y="39" width="31" height="18" rx="2" fill="#d7e8ff" stroke="#8eb1ec"/></g></g>
<!-- Speaker -->
<g transform="translate(114 278)" stroke="#6a98e8"><path d="M-38 -19V37A38 17 0 0 0 38 37V-19" fill="url(#edge)"/>
<path d="M-37 -8V35A37 16 0 0 0 37 35V-8A37 16 0 0 1 -37 -8" fill="url(#mesh)" stroke="none" opacity=".54"/>
<ellipse cy="-19" rx="38" ry="17" fill="white"/><ellipse cy="-19" rx="29" ry="11.5" fill="url(#glass)" stroke="#287cff" stroke-width="2.7"/>
<path d="M-14 -19h6M8 -19h6M11 -22v6" stroke="#4278df" stroke-width="2"/></g>
<!-- Watch -->
<g transform="translate(510 278) rotate(21) skewY(-12)" stroke="#608cf0" stroke-width="1.4">
<path d="M-21 -27Q-20 -61 3 -63H38Q61 -60 58 10Q56 59 11 63H-19Q-8 43 -21 20Z" fill="url(#metal)"/>
<path d="M25 49Q60 34 44 -37Q39 -59 24 -37Z" fill="#96b7f2"/>
<rect x="-27" y="-39" width="64" height="79" rx="19" fill="url(#edge)"/><rect x="36" y="-16" width="5" height="14" rx="3" fill="url(#metal)"/>
<rect x="-33" y="-39" width="62" height="79" rx="18" fill="white"/><rect x="-28" y="-34" width="52" height="69" rx="14" fill="url(#glass)"/>
<circle cx="-2" r="19" fill="none" stroke-width="3" stroke="#5289fb"/><path d="M-2 -13V0L8 5" stroke-width="3" fill="none" stroke-linecap="round" stroke="#204db6"/></g>
</svg>`}
function drawing(i){
 const dot=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r*.46}" fill="currentColor"/>`
 return `<svg class="diagram" aria-hidden="true" viewBox="0 0 244 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
 <defs><pattern id="p${i}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".8" stroke="none" fill="currentColor" opacity=".26"/></pattern></defs>
 <rect width="244" height="100" fill="url(#p${i})" stroke="none"/>
 ${[
 '<ellipse cx="122" cy="53" rx="87" ry="34" stroke-dasharray="3 5" opacity=".65"/><ellipse cx="122" cy="53" rx="57" ry="23" opacity=".35"/><path d="M45 37L122 53L184 29M60 77L122 53L203 66M122 53L106 20" stroke-dasharray="4 4"/>'+[[45,37],[184,29],[60,77],[203,66],[106,20]].map(a=>dot(...a,6)).join('')+'<circle cx="122" cy="53" r="20" fill="currentColor" opacity=".12"/>'+dot(122,53,11),
 rep(2,j=>`<g transform="translate(${j?244:0} 0) scale(${j?-1:1} 1)"><rect x="40" y="22" width="34" height="56" rx="6" fill="var(--paper)" stroke-width="2"/><path d="M53 28H61M53 72H61" stroke-width="2"/>${dot(57,50,5)}${rep(3,k=>`<path d="M${85+9*k} ${41-6*k}q${7+4*k} ${9+6*k} 0 ${18+12*k}" opacity="${1-.19*k}" stroke-width="2.3"/>`)}</g>`),
 '<path d="M53 44H190M53 57H190" stroke-dasharray="4 5" opacity=".6"/>'+rep(2,k=>`<g transform="translate(${k?186:58} 51)"><path d="M-23 -12L0 -25L23 -12V13L0 26L-23 13Z" fill="var(--paper)" stroke-width="2"/><path d="M-23 -12L0 1L23 -12M0 1V26"/><path d="M0 1L23 -12V13L0 26Z" fill="currentColor" opacity=".26"/></g>`)+rep(3,j=>`<rect x="${96+19*j}" y="39" width="14" height="22" rx="3" fill="currentColor" opacity="${.35+.3*j}"/>`),
 '<path d="M33 26V20H211V26M33 75V81H211V75" opacity=".65"/>'+rep(6,j=>`<rect x="${33+[0,24,62,112,137,155][j]}" y="32" width="${[20,34,46,21,14,23][j]}" height="36" rx="3" fill="currentColor" fill-opacity="${[.1,.28,.08,.4,.14,.25][j]}"/>`)+rep(5,j=>`<path d="M${103+j*7} 43v14" opacity=".6"/>`)
 ][i]}</svg>`
}
