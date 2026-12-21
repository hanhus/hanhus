import fs from 'node:fs'
import http from 'node:http'
import { pathToFileURL } from 'node:url'
const read = (p) => fs.readFileSync(p)
export function writePreview() {
  const config = JSON.parse(read('profile/config.json'))
  const uri = (path, type) =>
    'data:' + type + ';base64,' + read(path).toString('base64')
  let html = read('README.md')
    .toString()
    .replaceAll(/profile\/cards\/[\w-]+\.svg/g, (path) =>
      uri(path, 'image/svg+xml'),
    )
  if (config.video) {
    const v = config.video
    const clip = `<video aria-label="Profile video" autoplay muted loop playsinline controls poster="${uri('profile/' + v.poster, 'image/jpeg')}" src="${uri('profile/' + v.file, 'video/mp4')}"></video>`
    html = html
      .split('\n')
      .map((row) =>
        row.includes('src="profile/' + v.loop + '"')
          ? '<p>' + clip + '</p>'
          : row,
      )
      .join('\n')
  }
  fs.writeFileSync(
    'preview.html',
    `<!doctype html><html lang="en" data-theme="dark"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hanh | Cybersecurity Portfolio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0d1117;color:#e6edf3;font:14px monospace}html[data-theme=light] body{background:white;color:#24292f}
main{max-width:960px;padding:0 12px;margin:auto}header{display:flex;align-items:center;gap:10px;padding:22px 0}strong{margin-right:auto}button{font:inherit;background:none;color:inherit;border:1px solid #84848466;border-radius:7px;padding:7px 13px;cursor:pointer}button[aria-pressed=true]{background:#e1141a;color:white;border-color:#e1141a}
p{margin:0 0 15px;display:flex;justify-content:space-between;align-items:flex-start}picture,img{display:block;width:100%}p>*{width:100%}p:has(>:nth-child(2))>*{width:49%}p:has(>:nth-child(4))>*{width:23%}
video{display:block;width:100%;aspect-ratio:1280/336;object-fit:cover;object-position:50% 48%;border-radius:16px}video:fullscreen{object-fit:contain;border-radius:0}
@media(max-width:600px){p{margin-bottom:7px}header{gap:5px;font-size:12px}button{padding:6px}}
</style><main><header><strong>HANH — PORTFOLIO</strong><button id="motion">Motion</button><button id="light">Light</button><button id="dark">Dark</button></header>${html}</main>
<script>
function theme(mode){
 document.documentElement.dataset.theme=mode
 document.querySelectorAll('source').forEach(s=>s.media=mode==='dark'?'all':'not all')
 document.querySelectorAll('#light,#dark').forEach(b=>{b.setAttribute('aria-pressed',b.id===mode);b.onclick=()=>theme(b.id)})
}
const motion=document.getElementById('motion')
const pref=matchMedia('(prefers-reduced-motion: reduce)')
function setMotion(enabled){
 const video=document.querySelector('video')
 if(video){
   video.autoplay=enabled
   if(enabled)video.play().catch(()=>{})
   else video.pause()
 }
 motion.setAttribute('aria-pressed',enabled)
 motion.textContent=enabled?'Motion on':'Motion off'
 for(const el of document.querySelectorAll('picture source,picture img')){
  const key=el.tagName==='IMG'?'src':'srcset'
  el.original??=el[key]
  const [head,bytes]=el.original.split(',')
  el[key]=enabled?el.original:head+','+btoa(atob(bytes).replace('</style>','g[class]{animation:none!important}</style>'))
 }
 motion.onclick=()=>setMotion(!enabled)
}
pref.onchange=()=>setMotion(!pref.matches)
setMotion(!pref.matches)
theme('dark')
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.removeAttribute('href');a.title='Demo · URL pending'})
</script></html>`,
  )
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writePreview()
  http
    .createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(read('preview.html'))
    })
    .listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'))
}
