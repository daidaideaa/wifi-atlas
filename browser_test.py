from playwright.sync_api import sync_playwright
import sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8080/wifi-atlas/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',)
 p=b.new_page()
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base,wait_until='networkidle',timeout=30000)
 print(p.title(),errors)
 routes=p.evaluate("""()=>['home','guide','terms','lab','frames','platform','sources',...chapters.map((c,i)=>'read/'+(i+1)),...experiments.map((c,i)=>'lab/'+(i+1)),...attributes.map(a=>'frames/'+codeID(a[0]))]""")
 for w in [1360,360,320,920]:
  p.set_viewport_size({'width':w,'height':860})
  for route in routes:
   p.evaluate("""async r=>{if(location.hash==='#'+r)return;await new Promise(resolve=>{window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=r})}""",route)
   status=p.evaluate("""()=>[document.documentElement.scrollWidth,document.querySelectorAll('h1').length,!!document.querySelector('#panel')&&!document.querySelector('#result')?.innerText,!!document.querySelector('#result .warn')]""")
   assert status==[w,1,False,False],(w,route,status)
   if route=='lab/2':
    p.select_option('#removed','1')
    assert '剩余最高排名 C' in p.inner_text('#result')
  print(w,len(routes),'routes',errors[:3])
  assert not errors
  def jump(route):
   p.goto(base+'#'+route,wait_until='commit')
   p.wait_for_function('(r)=>location.hash==="#"+r',arg=route)
  jump('lab/6')
  p.select_option('#ch1','36')
  assert '信道不同' in p.inner_text('#result')
  jump('lab/7')
  p.select_option('#decision','reject')
  assert p.is_disabled('#network') and '申请被拒绝' in p.inner_text('#result')
  jump('lab/8')
  p.select_option('#response','retry')
  assert 'Cookie' in p.inner_text('#result')
  jump('lab/9')
  p.fill('#runs','10 25 - 1200')
  assert '50.0%' in p.inner_text('#result')
  jump('platform')
  p.click('[data-snippet="2"]')
  assert 'NetworkBrowser' in p.inner_text('#snippet')
  p.click('#theme')
  if w<900:p.click('#menu')
  p.click('nav a[href="#lab"]')
  p.click('a[href="#lab/1"]')
  p.select_option('#mode0','reply')
  assert '双方都在等待' in p.inner_text('#result')
  p.select_option('#mode1','active')
  assert '可以发现服务' in p.inner_text('#result')
  for term,route in [('0x00','frames/0x00'),('§9.5.21.7','frames/0x2C'),('IPv6','read/23'),('Cookie','frames/0x2C/field-9')]:
   p.keyboard.press('Control+k');p.fill('#query',term);p.keyboard.press('Enter')
   p.wait_for_url('**/#'+route)
  p.wait_for_function("document.querySelector('#byteInfo')?.textContent.includes('Cookie')")
  p.click('.dump button')
  assert p.locator('[data-field][aria-pressed=true]').count()==2
  p.click('td button[data-field="1"]')
  assert p.locator('[data-field][aria-pressed=true]').count()==3
  p.click('.versions summary')
  p.click('[data-version="1"]')
  assert 'Android' in p.inner_text('#comparison')
  assert p.locator('[data-field][aria-pressed=true]').count()==3
  p.get_by_text('截断示例').click()
  assert '无法解析' in p.inner_text('#result')
  p.click('button[type=reset]');p.wait_for_selector('.dump')
 assert not errors, errors
