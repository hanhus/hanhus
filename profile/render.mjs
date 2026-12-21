import fs from 'node:fs'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import { writePreview } from './preview.mjs'
const read = (p) => fs.readFileSync('profile/' + p)
const c = JSON.parse(read('config.json'))
const font = fs.readFileSync(
  'node_modules/@expo-google-fonts/jetbrains-mono/600SemiBold/JetBrainsMono_600SemiBold.ttf',
)
const esc = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const rand = (i) => Math.abs(Math.sin(i * 453.142 + 21) * 9271) % 1
const sampleDays = Array.from({ length: 365 }, (_, i) => {
  const n =
    i >= 325 && i <= 345
      ? 1 + (i % 8)
      : i >= 358
        ? 3
        : rand(i) < 0.38
          ? 0
          : 1 + Math.floor(rand(i + 999) * 12)
  return [
    new Date(Date.UTC(2025, 11, 22 + i)).toISOString().slice(0, 10),
    n,
    Math.ceil(n / 3),
  ]
})
let data = fs.existsSync('profile/data/github.json')
  ? JSON.parse(read('data/github.json'))
  : null
const sample = !c.username || data?.username !== c.username
if (sample)
  data = {
    days: sampleDays,
    commits: 568,
    prs: 46,
    issues: 18,
    stars: 92,
    repos: 14,
    languages: { Python: 38, JavaScript: 26, Java: 17, Luau: 12, CSS: 7 },
  }
const { days } = data
let picture = sharp(read(c.photo)).rotate()
if (c.crop) picture = picture.extract(c.crop)
const portrait = (
  await picture
    .resize(640, 640, { fit: 'cover', withoutEnlargement: true })
    .jpeg({ quality: 94 })
    .toBuffer()
).toString('base64')
const abc =
  '0E11111F111111 1E11111E11111E 0F10101010100F 1E11111111111E 1F10101E10101F 1F10101E101010 0F10101711110F 1111111F111111 1F04040404041F 0702020202120C 11121418141211 1010101010101F 111B1515111111 11191513111111 0E11111111110E 1E11111E101010 0E11111115120D 1E11111E141211 0F10100E01011E 1F040404040404 1111111111110E 11111111110A04 1111111515150A 11110A040A1111 11110A04040404 1F01020408101F'.split(
    ' ',
  )
const name = c.name
  .toUpperCase()
  .normalize('NFD')
  .replace(/\p{M}/gu, '')
  .replaceAll('Đ', 'D')
if (
  !/^[A-Z ]{1,8}$/.test(name) ||
  c.stack.length > 16 ||
  c.projects.length !== 4
)
  throw Error('Check name, stack and projects in config')
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const brands = new Map(
  Object.values(icons)
    .filter((i) => i.path)
    .map((i) => [norm(i.title), i.path]),
)
const cards = []
fs.mkdirSync('profile/cards', { recursive: true })
if (!c.video)
  for (const mode of ['dark', 'light'])
    fs.rmSync('profile/cards/video-' + mode + '.svg', { force: true })
for (const dark of [false, true]) {
  const mode = dark ? 'dark' : 'light'
  const [paper, border, ink, muted, ...p] = (
    dark
      ? '140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E'
      : 'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10'
  )
    .split(' ')
    .map((v) => '#' + v)
  const red = dark ? p[4] : p[3]
  let glyphs = ''
  function t(x, y, s, size = 24, color = ink, anchor = 'start', max = 9999) {
    glyphs += s
    return `<text x="${x}" y="${y}" font-size="${Math.min(size, max / (Math.max(1, [...String(s)].length) * 0.61))}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
  }
  const rect = (x, y, w, h, f, r = 3, stroke = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}"/>`
  const sq = (x, y, w, f, r = 3) => rect(x, y, w, w, f, r)
  const anim = (s, d = 0, k = 'pop') =>
    `<g class="${k}" style="animation-delay:${Math.round(d)}ms">${s}</g>`
  function logo(label, x, y, size, color = ink) {
    const path = brands.get(norm(label))
    const line =
      {
        'C#': 'M11 6C-1 0 -1 24 11 18M15 5l-2 14m7-14-2 14m-7-10h12m-12 6h12',
        Windows:
          'M2 5l8-1v7H2zM13 3.6L22 2v9h-9zM2 13h8v7l-8-1zM13 13h9v9l-9-1.6z',
        Wazuh: 'M12 2L2 6v5q0 7 10 11 10-4 10-11V6zM6 9l3 7 3-6 3 6 3-7',
        Java: 'M5 11h13v5q0 4-6 4H9q-4 0-4-4zM18 12h2q4 2-2 5M8 8q-3-2 1-5m4 5q-3-2 1-6M3 23h17',
        Email: 'M2 5h20v14H2zM2 6l10 8 10-8',
        LinkedIn:
          'M3 9h3v12H3zM3 3h3v3H3zM10 9h3v2q8-6 8 4v6h-3v-6q0-5-5-1v7h-3z',
      }[label] || 'M8 6l-6 6 6 6m8-12 6 6-6 6m-3-15-3 18'
    return `<g transform="translate(${x} ${y}) scale(${size / 24})"><path ${path ? 'fill="' + color + '"' : 'fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round"'} d="${path || line}"/></g>`
  }
  function heading(s, w = 1280, numeric = false) {
    return (
      seq(4, (i) =>
        anim(
          sq(
            40 + (i % 2) * 14,
            34 + Math.floor(i / 2) * 14,
            11,
            p[[2, 3, 3, 4][i]],
            2,
          ),
          i * 70,
        ),
      ) +
      t(82, 58, s, 29) +
      (numeric
        ? t(w - 38, 56, sample ? 'Sample data' : 'GitHub', 18, muted, 'end')
        : '')
    )
  }
  async function card(id, w, h, alt, body, href = '') {
    const bytes = await subset(font, [...new Set(glyphs)].join(''), {
      targetFormat: 'woff2',
    })
    glyphs = ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${esc(alt)}</title>
<style>
@font-face{font-family:JB;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}
text{font-family:JB,monospace;font-variant-ligatures:none}
.pop,.fall,.flip,.line,.shine,.lit{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite backwards}
.fall{animation-name:fall}.flip{animation-name:flip}.line{animation-name:line;transform-origin:top}.shine{animation-name:shine}.lit{animation-name:lit}
@keyframes pop{0%,98%,100%{opacity:0;transform:scale(.25)}2%{opacity:1;transform:scale(1.09)}4%,88%{opacity:1;transform:scale(1)}}
@keyframes fall{0%,98%,100%{opacity:0;transform:translateY(-26px)}4%,88%{opacity:1;transform:translateY(0)}}
@keyframes flip{0%,98%,100%{opacity:0;transform:scaleX(0)}5%,88%{opacity:1;transform:scaleX(1)}}
@keyframes line{0%,98%,100%{transform:scaleY(0)}9%,88%{transform:scaleY(1)}}
@keyframes shine{0%,97%,100%{opacity:0}3%,10%,19%,88%{opacity:1;filter:brightness(1)}14%{opacity:1;filter:brightness(1.65)}}
@keyframes lit{0%,98%,100%{opacity:0}3%,87%{opacity:1}}
${id === 'header' ? '.portrait{transform-box:fill-box;transform-origin:center;animation:portrait 12s ease-in-out infinite}@keyframes portrait{0%,100%{opacity:0;transform:scale(1.055)}8%,88%{opacity:1;transform:scale(1)}50%{opacity:1;transform:scale(1.025)}}' : ''}
@media(prefers-reduced-motion:reduce){g[class]{animation:none!important}}
</style>
${rect(1, 1, w - 2, h - 2, paper, 24, border)}${body}</svg>`
    fs.writeFileSync('profile/cards/' + id + '-' + mode + '.svg', svg)
    if (!dark) cards.push({ id, w, alt, href })
  }
  let body =
    `<defs><clipPath id="frame"><rect x="43" y="42" width="336" height="336" rx="22"/></clipPath></defs>
<g clip-path="url(#frame)"><g class="portrait"><image x="43" y="42" width="336" height="336" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${portrait}"/></g></g>` +
    rect(43, 42, 336, 336, 'none', 22, border)
  const cols = Math.max(29, 6 * name.length - 1),
    step = 780 / cols
  body += seq(cols * 7, (i) => {
    const x = i % cols,
      y = Math.floor(i / cols),
      letter = abc[name.charCodeAt(Math.floor(x / 6)) - 65]
    const on =
      letter &&
      x % 6 < 5 &&
      parseInt(letter.slice(y * 2, y * 2 + 2), 16) & (16 >> x % 6)
    const dot = (f) =>
      sq(
        450 + x * step,
        197 - 3.5 * step + y * step,
        step * 0.87,
        f,
        step * 0.14,
      )
    return (
      dot(p[rand(i) > 0.86 ? 1 : 0]) +
      (on ? anim(dot(red), 260 + (x * 950) / cols + y * 15, 'shine') : '')
    )
  })
  body +=
    t(450, 68, '@' + (c.username || 'username'), 23, muted) +
    t(1230, 68, c.fullName, 23, muted, 'end') +
    anim(t(450, 337, c.role, 26, ink, 'start', 780), 550, 'lit') +
    sq(451, 364, 13, red, 2) +
    t(477, 379, c.university + '  ·  ' + c.location, 22, muted, 'start', 740)
  await card(
    'header',
    1280,
    420,
    c.fullName + ' — ' + c.role + ' • ' + c.location,
    body,
  )
  body = heading('About Me') + anim(rect(50, 114, 4, 174, p[2]), 90, 'line')
  c.about.forEach(([label, msg], i) => {
    const y = 122 + 58 * i
    body += anim(
      sq(41, y - 19, 22, i ? p[2] : red, 4) +
        t(86, y, label, 22, p[4], 'start', 189) +
        t(295, y, msg, 23, ink, 'start', 941),
      i * 320 + 100,
      'lit',
    )
  })
  await card(
    'about',
    1280,
    339,
    'About — ' + c.about.map((x) => x.join(' • ')).join(' / '),
    body,
  )
  body =
    heading('Tech stack') +
    c.stack
      .map((s, i) => {
        const x = 40 + (i % 8) * 152,
          y = 89 + Math.floor(i / 8) * 151
        return anim(
          rect(x, y, 136, 136, paper, 15, border) +
            logo(s, x + 44, y + 24, 48) +
            t(x + 68, y + 109, s, 19, muted, 'middle', 120),
          i * 83,
          'flip',
        )
      })
      .join('')
  await card(
    'stack',
    1280,
    114 + 151 * Math.ceil(c.stack.length / 8),
    c.stack.join(', '),
    body,
  )
  const metrics = ['commits', 'prs', 'issues', 'stars', 'repos'],
    values = metrics.map((k) => data[k])
  body = heading('Activity', 630, true)
  values.forEach((v, i) => {
    const x = 91 + i * 112,
      n = v
        ? Math.max(
            1,
            Math.round((10 * Math.log1p(v)) / Math.log1p(Math.max(...values))),
          )
        : 0
    body +=
      seq(10, (j) =>
        seq(3, (k) => {
          const block = (f) => sq(x - 29 + 20 * k, 314 - j * 20, 17, f)
          return (
            block(p[0]) +
            (j < n
              ? anim(
                  block(p[2 + Math.floor((j * 3) / 10)]),
                  j * 93 + i * 79 + k * 31,
                  'fall',
                )
              : '')
          )
        }),
      ) +
      anim(
        t(x, 311 - n * 20, v, 25, ink, 'middle', 99),
        n * 93 + i * 79,
        'lit',
      ) +
      t(
        x,
        368,
        ['Commits', 'PRs', 'Issues', 'Stars', 'Repos'][i],
        19,
        muted,
        'middle',
      )
  })
  await card(
    'activity',
    630,
    410,
    (sample ? 'Sample data. ' : '') +
      metrics.map((k, i) => k + ' ' + values[i]).join(', '),
    body,
  )
  let langs = Object.entries(data.languages)
    .filter((e) => e[1] > 0)
    .sort((a, b) => b[1] - a[1])
  const sum = (a) => a.reduce((n, e) => n + e[1], 0)
  if (langs.length > 6)
    langs = [...langs.slice(0, 5), ['Other', sum(langs.slice(5))]]
  const exact = langs.map((e) => (100 * e[1]) / sum(langs)),
    pct = exact.map(Math.floor)
  exact
    .map((n, i) => [n - pct[i], i])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 100 - pct.reduce((a, b) => a + b, 0))
    .forEach(([, i]) => pct[i]++)
  const colors = [
    red,
    p[2],
    dark ? '#FF9891' : p[4],
    dark ? p[3] : p[1],
    muted,
    ink,
  ]
  const cells = pct.flatMap((n, i) => Array(n).fill(colors[i]))
  body =
    heading('Languages', 630, true) +
    seq(100, (i) =>
      anim(
        sq(
          40 + (i % 10) * 27,
          101 + Math.floor(i / 10) * 27,
          23,
          cells[i] || p[0],
          4,
        ),
        i * 14,
      ),
    )
  langs.forEach(([s], i) => {
    const y = 243 + (i - (langs.length - 1) / 2) * 46
    body +=
      sq(336, y - 16, 17, colors[i]) +
      t(366, y, s, 20, ink, 'start', 156) +
      t(591, y, pct[i] + '%', 20, muted, 'end')
  })
  if (!langs.length)
    body += t(460, 235, 'No language data', 20, muted, 'middle')
  await card(
    'languages',
    630,
    410,
    (sample ? 'Sample data. ' : '') +
      'Languages ' +
      langs.map(([s], i) => s + ' ' + pct[i] + '%').join(', '),
    body,
  )
  let best = [],
    run = []
  days.forEach(([date, count], i) => {
    if (count) {
      run.push(i)
      if (run.length > best.length) best = [...run]
    } else if (i < days.length - 1) run = []
  })
  const fmt = (i, year = false) =>
    new Date(days[i][0]).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year ? 'numeric' : undefined,
      timeZone: 'UTC',
    })
  const range = (a) =>
    a.length ? fmt(a[0]) + ' – ' + fmt(a.at(-1), true) : 'No active days'
  const offset = new Date(days[0][0]).getUTCDay()
  body = heading('Contribution streak', 1280, true)
  let prev = -5
  days.forEach(([, count, level], i) => {
    const col = Math.floor((i + offset) / 7),
      row = (i + offset) % 7,
      x = 40 + col * 16,
      y = 145 + row * 16
    if (
      ((!i && Number(days[i][0].slice(-2)) < 13) ||
        days[i][0].endsWith('-01')) &&
      col - prev >= 3 &&
      col <= 50
    ) {
      body += t(x, 123, fmt(i).split(' ')[0], 17, muted)
      prev = col
    }
    body += anim(sq(x, y, 13, p[level] || p[0], 2), col * 18 + row * 22)
    const j = best.indexOf(i)
    if (j >= 0)
      body += anim(
        rect(x, y, 13, 13, red, 2, ink),
        1100 + (950 * j) / best.length,
        'lit',
      )
  })
  body +=
    t(40, 305, 'Less', 17, muted) +
    seq(5, (i) => sq(100 + 21 * i, 290, 16, p[i])) +
    t(214, 305, 'More', 17, muted) +
    rect(664, 290, 16, 16, red, 2, ink) +
    t(692, 305, 'Longest streak', 17, muted)
  const total = days.reduce((n, e) => n + e[1], 0)
  ;[
    [total, 'contributions', fmt(0) + ' – ' + fmt(days.length - 1, true)],
    [run.length, 'current streak', range(run)],
    [best.length, 'longest streak', range(best)],
  ].forEach(([n, label, dates], i) => {
    const y = 106 + i * 88
    body += anim(
      t(929, y, n, 32, red, 'start', 93) +
        t(1239, y, label, 21, ink, 'end') +
        t(930, y + 30, dates, 18, muted),
      i * 450,
      'lit',
    )
  })
  await card(
    'streak',
    1280,
    354,
    (sample ? 'Sample data. ' : '') +
      total +
      ' contributions • Current streak ' +
      run.length +
      ' days • Longest ' +
      best.length +
      ' days',
    body,
  )
  await card(
    'projects',
    1280,
    89,
    'Featured projects',
    heading('Featured projects') +
      seq(16, (i) =>
        anim(sq(916 + i * 20, 38, 15, p[Math.floor(rand(i) * 5)]), 70 * i),
      ),
  )
  for (const [i, r] of c.projects.entries()) {
    const lines = ['']
    for (const word of r.description.split(' ')) {
      if (lines.at(-1).length + word.length > 39) lines.push(word)
      else lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word
    }
    const h = 256 + Math.max(0, lines.length - 3) * 32
    body =
      anim(
        t(36, 57, '0' + (i + 1), 22, red) +
          t(85, 58, r.name, 28, ink, 'start', 435) +
          t(592, 59, '↗', 34, red, 'end'),
        80,
        'lit',
      ) +
      lines
        .map((s, j) =>
          anim(
            t(36, 108 + j * 31, s, 22, muted, 'start', 555),
            250 + j * 120,
            'lit',
          ),
        )
        .join('')
    body +=
      sq(37, h - 52, 16, red) +
      t(64, h - 36, r.language || 'Security', 20, ink, 'start', 135)
    let x = 594
    for (const tag of [...r.tags].reverse()) {
      const w = Math.min(122, tag.length * 11 + 26)
      x -= w
      body += anim(
        rect(x, h - 63, w, 38, p[0], 7) +
          t(x + w / 2, h - 37, tag, 18, ink, 'middle', w - 14),
        900 - x,
      )
      x -= 9
    }
    await card(
      'repo' + i,
      630,
      h,
      r.name + ' — ' + r.description,
      body,
      r.url ||
        (c.username
          ? 'https://github.com/' + c.username + '/' + r.name
          : '#repo' + i),
    )
  }
  if (c.video) {
    const v = c.video
    body = `<clipPath id="clip"><rect x="2" y="2" width="1276" height="332" rx="22"/></clipPath><image width="1280" height="336" clip-path="url(#clip)" href="data:image/jpeg;base64,${read(v.poster).toString('base64')}"/>`
    body +=
      rect(32, 223, 1216, 85, '#140A0B', 14) +
      anim(
        sq(50, 240, 51, '#E1141A', 9) +
          '<path d="M70 253L88 266L70 279Z" fill="white"/>',
      ) +
      t(123, 275, v.title, 27, '#FBF3EC', 'start', 340) +
      seq(43, (i) =>
        anim(
          sq(483 + i * 14, 260, 10, i < 14 ? '#FF5A5E' : '#573C3D', 2),
          i * 34,
        ),
      ) +
      t(1213, 274, v.duration, 22, '#FBF3EC', 'end')
    await card(
      'video',
      1280,
      336,
      'Play ' + v.title + ' (' + v.duration + ')',
      body,
      'profile/' + v.file,
    )
  }
  for (const [i, [s, url]] of Object.entries(c.links).entries()) {
    const dest =
      s === 'Email' && url
        ? 'mailto:' + url
        : s === 'GitHub' && c.username && !url
          ? 'https://github.com/' + c.username
          : url
    await card(
      'link' + i,
      294,
      100,
      s,
      anim(
        logo(s, 29, 31, 38) +
          t(88, 59, s, 24) +
          t(262, 59, '↗', 24, red, 'end'),
        i * 140,
        'flip',
      ),
      dest || '#link' + i,
    )
  }
  await card(
    'footer',
    1280,
    100,
    'git push origin main — Everything up-to-date',
    t(37, 59, '$', 24, red) +
      t(66, 59, 'git push origin main', 22) +
      seq(33, (i) => anim(sq(373 + 17 * i, 43, 13, red, 2), i * 46)) +
      anim(t(1240, 59, 'Everything up-to-date', 22, muted, 'end'), 1650, 'lit'),
  )
}
const rows = []
for (const card of cards) {
  const { id, w, href, alt } = card
  const width = w === 1280 ? 100 : w === 630 ? 49 : 23
  const pic =
    id === 'video'
      ? `<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="profile/cards/video-dark.svg"><source media="(prefers-reduced-motion: reduce)" srcset="profile/cards/video-light.svg"><img width="100%" alt="${esc(alt)}" src="profile/${esc(c.video.loop)}"></picture>`
      : `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg"><img width="${width}%" alt="${esc(alt)}" src="profile/cards/${id}-light.svg"></picture>`
  if (
    !rows.length ||
    rows.at(-1).width !== width ||
    rows.at(-1).items.length === Math.floor(100 / width)
  )
    rows.push({ width, items: [] })
  rows.at(-1).items.push(href ? `<a href="${esc(href)}">${pic}</a>` : pic)
}
fs.writeFileSync(
  'README.md',
  rows
    .map((r) => '<p align="center">' + r.items.join(' ') + '</p>')
    .join('\n\n') + '\n',
)
writePreview()
