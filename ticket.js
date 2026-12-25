// The on-screen coupon and the saved PNG share one drawing.
function makeTicket(recipient, prize, number) {
  const card = document.createElement('canvas')
  card.width = 1080
  card.height = 1380
  const pen = card.getContext('2d')
  const red = '#921c28', gold = '#ba8943', cream = '#fff5dc', ink = '#42291e'
  const serif = '"Songti SC","STSong","Noto Serif CJK SC",serif'
  function text(value,x,y,size,color,weight=500,max=920,font=serif) {
    pen.font = weight+' '+size+'px '+font
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillStyle = color
    pen.fillText(value,x,y,max)
  }
  function line(x,y,endX,endY,color=gold,weight=2) {
    pen.strokeStyle = color
    pen.lineWidth = weight
    pen.beginPath()
    pen.moveTo(x,y)
    pen.lineTo(endX,endY)
    pen.stroke()
  }
  function circle(x,y,r,color,weight=0) {
    pen.beginPath()
    pen.arc(x,y,r,0,Math.PI*2)
    if(weight) {
      pen.strokeStyle = color
      pen.lineWidth = weight
      pen.stroke()
    } else {
      pen.fillStyle = color
      pen.fill()
    }
  }
  function star(x,y,r,color) {
    pen.fillStyle=color
    pen.beginPath()
    for(let i=0;i<10;i++){
      const a = i*Math.PI/5
      const radius = i%2 ? r*.43 : r
      pen.lineTo(x+Math.sin(a)*radius,y-Math.cos(a)*radius)
    }
    pen.closePath()
    pen.fill()
  }

  const paper = pen.createLinearGradient(0,0,1080,1380)
  paper.addColorStop(0,'#f4dfb6')
  paper.addColorStop(.58,'#fffae9')
  paper.addColorStop(1,'#f7e2bf')
  pen.fillStyle = paper
  pen.fillRect(0,0,1080,1380)
  pen.fillStyle = red
  pen.fillRect(0,0,1080,314)
  pen.strokeStyle = gold
  pen.lineWidth = 5
  pen.strokeRect(24,24,1032,1332)
  pen.lineWidth = 2
  pen.strokeRect(38,38,1004,1304)
  for(const x of [38,1042]){
    for(const y of [38,1342]) {
      circle(x,y,13,gold)
      circle(x,y,7,cream)
    }
  }
  text('N O R T H   P O L E     •     1 2 . 2 5',540,95,32,'#ffdb96',500,820,'Georgia,serif')
  text('圣 诞 特 别 礼 品 券',540,204,79,cream,700)
  for(const x of [108,972]) star(x,200,25,'#ffdc91')
  text('持券人  ·  '+recipient,540,411,45,ink,600,868)
  line(120,492,453,492)
  line(627,492,960,492)
  for(const x of [487,540,593]) star(x,492,x===540?27:14,gold)
  text('凭此券，您可享受一次以下特权',540,579,43,ink)
  text('免费请汪鑫',540,713,104,red,700)
  text(prize,540,843,104,red,700)
  text('费用由持券人承担，汪鑫负责准时赴约。',540,974,40,ink)
  pen.setLineDash([13,13])
  line(35,1057,1045,1057,gold,3)
  pen.setLineDash([])
  pen.globalCompositeOperation='destination-out'
  for(const x of [0,1080]) circle(x,1057,39,'black')
  pen.globalCompositeOperation='source-over'
  text('券号   NP–1225–'+number,341,1140,35,ink,600,524,'Georgia,'+serif)
  text('有效期至双方都有空的那天',358,1212,38,ink)
  text('限用一次   ·   不可折现   ·   自愿兑现',362,1281,30,'#795734')
  pen.translate(854,1190)
  pen.rotate(-.23)
  pen.globalAlpha=.88
  circle(0,0,125,red,6)
  circle(0,0,114,red,2)
  star(0,-65,28,red)
  text('汪鑫',0,1,63,red,700)
  text('专用章',0,64,33,red,700)
  return card.toDataURL('image/png')
}
