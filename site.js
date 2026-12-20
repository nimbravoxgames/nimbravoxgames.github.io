const games = [
  {
    id: 'ricochet', title: 'Ricochet Survivor', url: 'https://playgama.ai/play/pke3ycrpl4kwmm',
    genre: ['Sobrevivência', 'Survival'],
    intro: ['Rebata projéteis, evolua suas armas e sobreviva a ondas de inimigos no espaço.',
      'Bounce shots, upgrade your weapons and survive waves of enemies in space.']
  },
  {
    id: 'gravity', title: 'Gravity Grinder', url: 'https://playgama.ai/play/tqhshsmimtkz34',
    genre: ['Incremental', 'Incremental'],
    intro: ['Triture asteroides, ganhe moedas e transforme sua máquina em uma fábrica galáctica.',
      'Crush asteroids, earn coins and turn your machine into a galactic factory.']
  },
  {
    id: 'magnet', title: 'Magnet Mayhem', subtitle: 'City Crusher', url: 'https://playgama.ai/play/dnm3e6an3a4gyk',
    genre: ['Ação', 'Action'],
    intro: ['Use um ímã gigante para atrair carros e lançar tudo contra os prédios da cidade.',
      'Use a giant magnet to grab cars and fling them at buildings across the city.']
  },
  {
    id: 'flip', title: 'Flip Freight', url: 'https://playgama.ai/play/4mza6z3pbmvi4q',
    genre: ['Quebra-cabeça', 'Puzzle'],
    intro: ['Mude a direção das esteiras e leve cada caixa ao destino certo com o mínimo de trocas.',
      'Flip conveyor belts to deliver each crate to its destination in as few moves as possible.']
  }
]
const $ = selector => document.querySelector(selector)
const fullName = game => game.title + (game.subtitle ? ': ' + game.subtitle : '')
const hero = $('.hero'), genre = $('#genre'), dialog = $('dialog'), video = $('video')
let current = 0, lang = 0

function feature(index) {
  current = (index + games.length) % games.length
  const game = games[current]
  hero.classList.toggle('other', current !== 0)
  $('#art').src = `assets/${game.id}-hero.webp`
  const [first, second] = game.title.split(' ')
  $('h1').innerHTML = `${first} <span>${second}</span>`
  $('h1').setAttribute('aria-label', fullName(game))
  $('#intro').textContent = game.intro[lang]
  $('#launch').href = game.url
  Array.from($('#dots').children).forEach((dot,i) => dot.setAttribute('aria-current', i === current))
}

games.forEach((game,i) => {
  const dot = document.createElement('button')
  dot.setAttribute('aria-label', fullName(game))
  dot.onclick = () => feature(i)
  $('#dots').append(dot)
})
$('#prev').onclick = () => feature(current - 1)
$('#next').onclick = () => feature(current + 1)
let start
hero.addEventListener('touchstart', event => { start = event.touches[0] }, {passive:true})
hero.addEventListener('touchend', event => {
  const end = event.changedTouches[0]
  const dx = start.clientX - end.clientX
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
    feature(current + Math.sign(dx))
  }
})

function catalog() {
  $('#grid').innerHTML = games.filter(game => !genre.value || game.genre[0] === genre.value)
    .map(game => `<a class="card" target="_blank" rel="noopener" href="${game.url}" aria-label="${lang ? 'Play' : 'Jogar'} ${fullName(game)}">
      <img src="assets/${game.id}.webp" width="800" style="height:auto" alt="">
      <div><strong>${game.title}</strong><small>${game.genre[lang]}</small>
      <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></div></a>`).join('')
}
genre.onchange = catalog
$('footer').append($('.social').cloneNode(true))
function translate() {
  lang = $('#lang').selectedIndex
  document.documentElement.lang = lang ? 'en' : 'pt-BR'
  document.title = 'Nimbravox Games — ' + (lang ? 'Free online games' : 'Jogos online grátis')
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.pt ??= el.textContent
    el.textContent = lang ? el.dataset.en : el.dataset.pt
  })
  const selected = genre.value
  genre.replaceChildren(new Option(lang ? 'All genres' : 'Todos os gêneros', ''))
  games.forEach(game => genre.add(new Option(game.genre[lang], game.genre[0])))
  genre.value = selected
  for (const [selector, pt, en] of [
    ['#genre','Gênero','Genre'],['.hero','Destaques','Featured games'],
    ['#prev','Anterior','Previous'],['#next','Próximo','Next'],['dialog button','Fechar','Close']
  ]) $(selector).setAttribute('aria-label', lang ? en : pt)
  feature(current)
  catalog()
}
$('#lang').onchange = translate
translate()

$('#trailer').onclick = () => {
  const game = games[current]
  $('#movie').textContent = fullName(game)
  video.src = `assets/${game.id}.mp4`
  dialog.showModal()
  video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ })
}
$('dialog button').onclick = () => dialog.close()
dialog.onclick = event => { if (event.target === dialog) dialog.close() }
dialog.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
const menu = $('#menu'), nav = $('nav')
function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => { if (!menu.contains(event.target)) setMenu(false) })
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false) })
function highlight() {
  const hash = location.hash || '#inicio'
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.hash === hash))
}
window.addEventListener('hashchange', highlight)
highlight()
