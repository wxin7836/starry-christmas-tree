const get = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
const defaults = {
  to: 'Dear friends',
  wish: '把今年冬天最亮的一颗星，挂在了这棵树上。\n\n愿你回家的路上有灯，推开门有热饭，想见的人，刚好也有空。\n\n圣诞快乐！树下还有一份礼物，凭手气领取。',
  from: '汪鑫'
}
const card = {
  to: (params.get('love')?.trim() || params.get('name')?.trim() || defaults.to).slice(0,40),
  wish: (params.get('wish')?.trim() || defaults.wish).slice(0,180),
  from: (params.get('from') ?? defaults.from).trim().slice(0,24)
}
const prizes = [
  '吃一次饭', '吃一顿火锅', '吃一顿烧烤', '吃一顿烤肉', '吃一顿自助餐',
  '吃一碗牛肉面', '吃一碗麻辣烫', '吃一笼小笼包', '吃一份炸鸡', '吃一顿宵夜',
  '喝一杯奶茶', '喝一杯咖啡', '喝一杯热可可', '喝一杯鲜榨果汁', '喝一杯柠檬茶',
  '吃一块蛋糕', '吃一个冰淇淋', '吃一串糖葫芦', '吃一份双皮奶', '吃一个烤红薯',
  '吃一袋糖炒栗子', '吃一盒蛋挞', '吃一份章鱼小丸子', '吃一根烤肠', '吃一碗酒酿圆子',
  '看一场电影', '唱一次歌', '打一次保龄球', '玩一次剧本杀', '逛一次海洋馆'
]
const song = get('song')
const editor = get('editor')
let muted = false
let drawing = false
let serial
let result
let opening = false

function renderCard() {
  get('recipient').textContent = card.to
  get('recipient').classList.toggle('long',Array.from(card.to).length>18)
  get('salutation').textContent = card.to + '，'
  get('message').textContent = card.wish
  get('signature').textContent = card.from ? '—— '+card.from : ''
}
renderCard()
for(const field of Object.keys(card)) get(field).value = card[field]

function updateSound(){
  get('music').setAttribute('aria-pressed',String(!song.paused))
  get('music').setAttribute('aria-label',song.paused ? '播放音乐' : '暂停音乐')
}
song.addEventListener('play',updateSound)
song.addEventListener('pause',updateSound)
function play() {
  if(!muted && song.paused) song.play().catch(updateSound)
}
get('music').onclick = () => {
  muted = !song.paused
  if(muted) song.pause()
  else play()
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) song.pause()
})
function show(id) {
  for(const section of ['cover','letter','result']) get(section).hidden = section!==id
  get('scene').classList.toggle('reading',id!=='cover')
  if(id==='cover'){
    get('cover').classList.remove('away')
    get('open').focus({preventScroll:true})
  } else {
    get(id).focus({preventScroll:true})
  }
}
function showLetter(){
  show('letter')
  document.querySelector('.paper').scrollTop = 0
}
get('open').onclick = () => {
  if(opening) return
  opening = true
  get('write').disabled = true
  play()
  winterLights.launch(get('open'))
  get('cover').classList.add('away')
  setTimeout(()=>{
    showLetter()
    opening = false
    get('write').disabled = false
  },winterLights.reduced.matches ? 0 : 1430)
}
function finishDraw(){
  get('ticket').alt = card.to+' 的圣诞特别礼品券，免费请汪鑫'+result+'。费用由持券人承担，汪鑫负责准时赴约。'
  get('ticket').src = makeTicket(card.to,result,serial)
  get('reel').hidden = true
  get('prize').hidden = false
  get('write').disabled = false
  drawing = false
  winterLights.burst(innerWidth*.2,innerHeight*.42,78)
  winterLights.burst(innerWidth*.8,innerHeight*.42,78)
}
get('draw').onclick = ()=>{
  if(drawing) return
  drawing = true
  get('write').disabled = true
  get('tip').textContent = ''
  get('prize').hidden = true
  get('reel').hidden = false
  show('result')
  if(result) return finishDraw()
  result = prizes[Math.floor(Math.random()*prizes.length)]
  serial = String(Math.floor(Math.random()*1000000)).padStart(6,'0')
  if(winterLights.reduced.matches) return finishDraw()

  // Sample without replacement and reveal the winning item only on the last beat.
  const remaining = prizes.filter(prize => prize !== result)
  const sequence = []
  while(remaining.length && sequence.length < 14) {
    const index = Math.floor(Math.random()*remaining.length)
    sequence.push(remaining.splice(index,1)[0])
  }
  sequence.push(result)
  let step = 0
  function roll(){
    get('rolling').textContent = sequence[step]
    step++
    if(step < sequence.length) setTimeout(roll,55+step*step*.96)
    else setTimeout(finishDraw,530)
  }
  roll()
}
get('replay').onclick = ()=>{
  song.pause()
  song.currentTime = 0
  show('cover')
}
get('save').onclick = ()=>{
  const link = document.createElement('a')
  link.href = get('ticket').src
  link.download = '圣诞礼品券-'+serial+'.png'
  document.body.append(link)
  link.click()
  link.remove()
  get('tip').textContent = '也可以长按礼品券保存图片'
}

const form = editor.querySelector('form')
function clearNotice(){
  get('notice').textContent = ''
  get('manual').hidden = true
}
get('write').onclick = ()=>{
  clearNotice()
  editor.showModal()
  get('to').select()
}
get('closeEditor').onclick = ()=>editor.close()
form.oninput = clearNotice
function draft(){
  const values = {}
  for(const key of Object.keys(card)){
    values[key] = get(key).value.trim()
    if(key!=='from' && !values[key]){
      get(key).value = ''
      form.reportValidity()
      return
    }
  }
  return values
}
function linkFor(values){
  const link = new URL(location.href)
  link.search = ''
  link.hash = ''
  link.searchParams.set('love',values.to)
  if(values.wish!==defaults.wish) link.searchParams.set('wish',values.wish)
  if(values.from!==defaults.from) link.searchParams.set('from',values.from)
  return link.href
}
get('preview').onclick = ()=>{
  const values = draft()
  if(!values) return
  if(card.to!==values.to) result = null
  Object.assign(card,values)
  renderCard()
  editor.close()
  showLetter()
}
form.onsubmit = async event=>{
  event.preventDefault()
  const values = draft()
  if(!values) return
  const link = linkFor(values)
  try {
    await navigator.clipboard.writeText(link)
    get('notice').textContent = '已复制，可以发给朋友了'
  } catch {
    get('manual').hidden = false
    get('link').value = link
    get('link').select()
  }
}
