import fs from 'node:fs'
import assert from 'node:assert/strict'
import { SaxesParser } from 'saxes'
const md = fs.readFileSync('README.md', 'utf8')
const files = fs.readdirSync('profile/cards').filter((x) => x.endsWith('.svg'))
assert.equal(files.length, 2 * (md.match(/<picture>/g) || []).length)
for (const file of files) {
  const xml = fs.readFileSync('profile/cards/' + file, 'utf8')
  new SaxesParser({ xmlns: true }).write(xml).close()
  assert(md.includes('profile/cards/' + file))
  assert(
    xml.includes('data:font/woff2;base64,') &&
      xml.includes('prefers-reduced-motion'),
  )
  assert(
    !/<script|:hover|href="(?!data:)|url\((?!data:|#)|NaN|undefined/.test(
      xml.replace(/base64,[a-zA-Z0-9+\/=]+/g, ''),
    ),
    file,
  )
}
assert.equal(
  (md.match(/<img width="\d+%" alt="[^"]+"/g) || []).length,
  files.length / 2,
)
console.log(files.length + ' SVGs validated')
