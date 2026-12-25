// Draw small, cached light sprites on a single low-resolution surface.
const winterLights = (() => {
  const canvas = document.getElementById('snow')
  const ctx = canvas.getContext('2d')
  const photo = document.querySelector('picture img')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const portrait = matchMedia('(max-aspect-ratio: 9/10)')
  let width, height, star, flakes, lights, lastFrame = 0, frame = 0
  let sparks = []
  let journey = null

  function sprite(warm) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 80
    const brush = tile.getContext('2d')
    const grad = brush.createRadialGradient(40,40,0,40,40,40)
    grad.addColorStop(0,'#fff')
    grad.addColorStop(warm ? .08 : .35, warm ? '#fff4bb' : '#edf7ffcf')
    grad.addColorStop(.48, warm ? '#ffae223b' : '#dbeeff66')
    grad.addColorStop(1, warm ? '#ff8f0000' : '#dbeeff00')
    brush.fillStyle = grad
    brush.fillRect(0,0,80,80)
    if (warm) {
      brush.fillStyle = '#ffffe4'
      brush.beginPath()
      brush.moveTo(40,0)
      for(const [x,y] of [[42,38],[72,40],[42,42],[40,80],[38,42],[8,40],[38,38]]) brush.lineTo(x,y)
      brush.fill()
    }
    return tile
  }
  const glint = sprite(true)
  const flake = sprite(false)
  function paint(tile,x,y,size,alpha) {
    ctx.globalAlpha = Math.min(1,Math.max(0,alpha))
    ctx.drawImage(tile,x-size/2,y-size/2,size,size)
  }
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(1.5,devicePixelRatio,Math.sqrt(1500000/(width*height)))
    canvas.width = width*scale
    canvas.height = height*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    const rect = photo.getBoundingClientRect()
    const tall = portrait.matches
    const x = tall ? .5 : .744
    const y = tall ? .406 : .115
    star = {x:rect.left+x*rect.width,y:rect.top+y*rect.height}
    lights = Array.from({length:48},(_,i) => {
      const depth = Math.sqrt((i+1)/49)
      return {
        x:star.x+rect.width*(tall ? .34 : .16)*depth*(Math.random()*2-1),
        y:star.y+height*(tall ? .36 : .68)*depth,
        phase:Math.random()*6.28, speed:1.5+Math.random()*2
      }
    })
    flakes = Array.from({length:Math.min(185,Math.ceil(width*height/7400)+40)},()=>({
      x:Math.random()*width,y:Math.random()*height,depth:Math.random()**2,phase:Math.random()*6.28
    }))
    schedule()
  }
  function burst(x,y,count=25) {
    if(reduced.matches) return
    for(let i=0;i<count;i++){
      const angle = Math.random()*Math.PI*2
      const speed = (40+Math.random()*180)*(count>50?1.6:1)
      sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,decay:.7+Math.random(),size:6+Math.random()*16})
    }
    if(sparks.length>180) sparks = sparks.slice(-180)
  }
  function render(now) {
    frame = 0
    const elapsed = now-lastFrame
    if(elapsed<31 && !reduced.matches) return schedule()
    const dt = Math.min(.06,elapsed/1000)
    const t = now/1000
    lastFrame = now
    ctx.clearRect(0,0,width,height)
    for(const f of flakes) {
      f.y = (f.y+dt*(14+f.depth*52))%(height+10)
      f.x = (f.x+dt*(6+f.depth*9))%width
      paint(flake,f.x+Math.sin(t+f.phase)*10,f.y-5,2+f.depth*7,.35+.35*f.depth)
    }
    for(const light of lights) {
      const a = Math.sin(t*light.speed+light.phase)
      if(a>.7) paint(glint,light.x,light.y,Math.min(width*.05,31)*a,(a-.7)*2.7)
    }
    paint(glint,star.x,star.y,Math.min(width*.24,152),.42+.28*Math.sin(t*2))
    if(journey) {
      const u = Math.min(1,(now-journey.start)/1040)
      for(let i=0;i<30;i++) {
        const f = Math.max(0,u-i*.009)
        const x = journey.x+(star.x-journey.x)*f+Math.sin(f*2*Math.PI)*width*.14
        const y = journey.y+(star.y-journey.y)*f-Math.sin(f*Math.PI)*height*.18
        paint(glint,x,y,i===0?58:8+Math.random()*14,1-i/30)
      }
      if(u>=1) {
        journey = null
        burst(star.x,star.y,105)
      }
    }
    sparks = sparks.filter(s=>s.life>0)
    for(const s of sparks) {
      s.x += s.vx*dt
      s.y += s.vy*dt
      s.vy += dt*135
      s.life -= dt*s.decay
      paint(glint,s.x,s.y,s.size,s.life)
    }
    if(!reduced.matches) schedule()
  }
  function schedule(){
    if(!document.hidden && !frame) frame = requestAnimationFrame(render)
  }
  function launch(button){
    const rect = button.getBoundingClientRect()
    if(!reduced.matches) journey = {x:rect.left+rect.width/2,y:rect.top+rect.height/2,start:performance.now()}
  }
  new ResizeObserver(resize).observe(canvas)
  reduced.addEventListener('change',resize)
  document.addEventListener('visibilitychange',schedule)
  document.getElementById('scene').addEventListener('pointerdown',event=>{
    if(!event.target.closest('button,section:not(#cover),header')) burst(event.clientX,event.clientY)
  })
  resize()
  return {launch,burst,reduced}
})()
