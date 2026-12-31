import {$} from './core.js'
import * as sound from './sound.js'

export async function playAlbum(c) {
  const panel = document.createElement('section')
  panel.style.cssText = 'position:absolute;inset:0;z-index:3;background:#14142b;display:grid;place-items:center'
  panel.innerHTML = `<video playsinline webkit-playsinline preload="metadata" aria-label="Наш 2026" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"></video>
    <div style="position:relative;width:84%;max-width:360px;text-align:center;color:#fff4df;border:1px solid #d8b47b;border-radius:16px;padding:26px 18px;background:#1a1b37;box-shadow:inset 0 0 0 5px #1a1b37,inset 0 0 0 6px #d8b47b55">
      <div data-intro>
        <small style="color:#ffd398;letter-spacing:2px">31 ДЕКАБРЯ · 23:58</small>
        <h2 style="font:400 36px var(--ti);margin:20px 0">Наш 2026</h2>
        <p style="line-height:1.55;margin:0 0 22px">— Куки, до полуночи две минуты.<br>— Успеем ещё раз прожить весь год?</p>
      </div>
      <button class="pri">Открыть альбом ▶</button>
    </div>`
  const video = panel.querySelector('video')
  const button = panel.querySelector('button')
  const prompt = button.parentElement
  const sync = () => { video.muted = !sound.on }
  const hide = () => { if (document.hidden) video.pause() }
  let finish
  const ended = new Promise(resolve => { finish = resolve })
  function cleanup() {
    if (!panel.isConnected) return
    document.removeEventListener('visibilitychange',hide)
    $('snd').removeEventListener('click',sync)
    panel.remove()
    video.onended = video.onerror = video.onpause = null
    video.pause()
    video.removeAttribute('src')
    video.load()
    finish()
  }
  await c.scene(() => {
    c.when('')
    $('stage').append(panel)
    c.clean(cleanup)
    $('snd').addEventListener('click',sync)
    document.addEventListener('visibilitychange',hide)
    sync()
    video.onended = finish
    video.onpause = () => {
      button.textContent = 'Продолжить ▶'
      prompt.hidden = false
    }
    const retry = () => {
      button.textContent = 'Попробовать ещё раз'
      prompt.hidden = false
    }
    video.onerror = retry
    button.onclick = () => {
      if (video.error) video.load()
      prompt.querySelector('[data-intro]').hidden = true
      prompt.hidden = true
      video.play().catch(retry)
    }
    video.onclick = () => { if (!video.paused) video.pause() }
    video.src = 'assets/year-2026.mp4'
  })
  await c.w(ended)
  cleanup()
  return {coins:200,win:'С Новым 2027 годом!',say:'Первую страницу нового года пишем вместе.'}
}
