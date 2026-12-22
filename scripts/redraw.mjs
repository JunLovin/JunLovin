// Redraws assets/fine-print.svg with today's numbers from Letra Chica.
import { readFileSync, writeFileSync } from 'node:fs';

const DATA = 'https://junlovin.github.io/letra-chica/countries.json';
const PANEL = new URL('../assets/fine-print.svg', import.meta.url);
const { glyphs } = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

const source = process.argv[2];
const data = source ? JSON.parse(readFileSync(source, 'utf8')) : await load();
const open = data.countries?.EC?.remote;
const total = data.remote;
if (!(open > 0 && total >= open)) throw new Error('Unexpected data, panel left as it was');

async function load() {
  const response = await fetch(DATA);
  if (!response.ok) throw new Error(`${DATA} answered ${response.status}`);
  return response.json();
}

function write(text, font, x, y, fill) {
  let out = '';
  for (const char of text) {
    const [path, width] = glyphs[font][char];
    out += `<path transform="translate(${x.toFixed(1)} ${y})" d="${path}" fill="${fill}"/>`;
    x += width;
  }
  return out;
}

function grid(lit) {
  let out = '';
  for (let i = 0; i < 100; i++) {
    const x = 204 + (i % 10) * 11;
    const y = 16 + Math.floor(i / 10) * 11;
    out += `<rect x="${x}" y="${y}" width="8.5" height="8.5" rx="1.5" fill="#2b2520"/>`;
    if (i < lit)
      out += `<rect x="${x}" y="${y}" width="8.5" height="8.5" rx="1.5" fill="#f0764a" class="on" style="animation-delay:${(i * 0.12).toFixed(2)}s"/>`;
  }
  return out;
}

const number = (value) => value.toLocaleString('en-US');
const parts = {
  number: write(number(open), 'serif', 18, 78, '#f3ece2'),
  total: `<path d="M23.4 106.1Q22.7 106.1 22.1 105.8Q21.6 105.5 21.3 105Q21 104.4 21 103.7V102Q21 101.2 21.3 100.7Q21.6 100.2 22.1 99.9Q22.7 99.6 23.4 99.6Q24.2 99.6 24.8 99.9Q25.3 100.2 25.6 100.7Q25.9 101.2 25.9 102V103.7Q25.9 104.4 25.6 105Q25.3 105.5 24.8 105.8Q24.2 106.1 23.4 106.1ZM23.4 105.2Q24.1 105.2 24.5 104.8Q24.9 104.4 24.9 103.7V102Q24.9 101.3 24.5 100.9Q24.1 100.5 23.4 100.5Q22.8 100.5 22.4 100.9Q22 101.3 22 102V103.7Q22 104.4 22.4 104.8Q22.8 105.2 23.4 105.2ZM29.4 106V101.3H27.6V100.3H29.4V99.2Q29.4 98.5 29.9 98Q30.4 97.6 31.2 97.6H33.1V98.5H31.2Q30.8 98.5 30.7 98.7Q30.5 98.9 30.5 99.2V100.3H33.1V101.3H30.5V106Z" fill="#a39a8f"/>${write(number(total), 'mono', 20 + 20.7, 106, '#a39a8f')}`,
  grid: grid(Math.max(1, Math.round((100 * open) / total))),
};

let svg = readFileSync(PANEL, 'utf8');
for (const [name, content] of Object.entries(parts))
  svg = svg.replace(new RegExp(`<!--${name}-->.*?<!--/${name}-->`, 's'), () => `<!--${name}-->${content}<!--/${name}-->`);
writeFileSync(PANEL, svg);
console.log(`${number(open)} of ${number(total)}`);
