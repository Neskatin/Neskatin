/**
 * Builds ../assets/*.svg, ../README.md and a local preview.html from profile.ts.
 * Fonts are subset and embedded because GitHub blocks external files in SVG images.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import * as fontkit from 'fontkit';
import subsetFont from 'subset-font';

import { profile } from './profile.ts';
import type { Color, Icon, Project } from './types.ts';

const SRC = import.meta.dirname;
const ROOT = join(SRC, '..');
const OUT = join(ROOT, 'assets');

// ---------- Look ----------
const INK = '#0d0f1a';
const CREAM = '#f4ead5';
const COLORS: Record<Color, { fill: string; text: string }> = {
  red: { fill: '#d62839', text: '#fff' },
  amber: { fill: '#ffc43d', text: INK },
  blue: { fill: '#2f5d9e', text: '#fff' },
  purple: { fill: '#6b3f7f', text: '#fff' },
  green: { fill: '#2b7350', text: '#fff' },
};
const RED = COLORS.red.fill;
const AMBER = COLORS.amber.fill;

const THEMES = {
  dark: {
    bg: '#0e1530',
    surface: '#1a2550',
    text: CREAM,
    line: CREAM,
    shadow: RED,
    first: RED,
    last: AMBER,
    dot: '#ffffff',
    dotOpacity: 0.07,
    ray: RED,
    rayOpacity: 0.16,
    redShadow: CREAM,
  },
  light: {
    bg: '#f6efe0',
    surface: '#fffaf0',
    text: '#15172a',
    line: '#15172a',
    shadow: '#15172a',
    first: AMBER,
    last: RED,
    dot: '#15172a',
    dotOpacity: 0.1,
    ray: AMBER,
    rayOpacity: 0.38,
    redShadow: INK,
  },
};
type Theme = (typeof THEMES)['dark'];

/** Line icons, drawn around 0,0 in a box of roughly 100x100. */
const ICONS: Record<Icon, string> = {
  fork: '<path d="M0 44V12M0 12L-30 -14M0 12L30 -14"/><path d="M-42 -32L-32 -22L-14 -44"/><path d="M20 -44L42 -22M42 -44L20 -22"/>',
  shield: '<path d="M0 -48L38 -34V-4Q38 30 0 48Q-38 30 -38 -4V-34Z"/><path d="M-17 0L-4 14L19 -15"/>',
  pulse: '<path d="M-52 4H-28L-14 -36L8 38L22 4H52"/>',
  mail: '<rect x="-46" y="-32" width="92" height="64" rx="5"/><path d="M-44 -28L0 8L44 -28"/>',
  code: '<path d="M-24 -28L-50 0L-24 28M24 -28L50 0L24 28M10 -38L-10 38"/>',
  box: '<path d="M0 -46L40 -24V24L0 46L-40 24V-24ZM-40 -24L0 -2L40 -24M0 -2V46"/>',
  clock: '<circle r="44"/><path d="M0 -26V0L18 14"/>',
  bolt: '<path d="M10 -48L-30 8H-2L-10 48L30 -10H2Z"/>',
  list: '<path d="M-14 -28H44M-14 0H44M-14 28H44M-42 -28H-40M-42 0H-40M-42 28H-40"/>',
  layers: '<path d="M0 -42L46 -18L0 6L-46 -18ZM-46 4L0 28L46 4M-46 24L0 48L46 24"/>',
  window: '<rect x="-46" y="-36" width="92" height="72" rx="5"/><path d="M-46 -14H46M-30 -25H-28"/>',
  equals: '<path d="M-36 -16H36M-36 16H36"/>',
};

// ---------- Fonts ----------
const FONTS = {
  Bangers: loadFont('Bangers.ttf'),
  Inter: loadFont('Inter.ttf', { wght: 650, opsz: 14 }),
  JetBrainsMono: loadFont('JetBrainsMono.ttf', { wght: 700 }),
};
type FontName = keyof typeof FONTS;

function loadFont(file: string, axes?: Record<string, number>) {
  const data = readFileSync(join(SRC, 'fonts', file));
  const base = fontkit.create(data) as fontkit.Font;
  return { data, axes, metrics: axes ? base.getVariation(axes) : base };
}

function textWidth(font: FontName, text: string, size: number, spacing = 0): number {
  const { metrics } = FONTS[font];
  const units = metrics.glyphsForString(text).reduce((sum, glyph) => sum + glyph.advanceWidth, 0);
  return (units / metrics.unitsPerEm) * size + spacing * [...text].length;
}

/** Largest font size up to `max` at which the text fits into `width`. */
function fitSize(font: FontName, text: string, max: number, width: number, spacing = 0): number {
  let size = max;
  while (size > 8 && textWidth(font, text, size, spacing) > width) size -= 0.5;
  return size;
}

function wrap(font: FontName, text: string, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const candidate = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && textWidth(font, candidate, size) <= width) lines[lines.length - 1] = candidate;
    else lines.push(word);
  }
  return lines;
}

// ---------- SVG helpers ----------
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const round = (value: number) => +value.toFixed(1);

class Svg {
  css = '';
  defs = '';
  private body = '';
  private used = new Map<FontName, Set<string>>();
  private width: number;
  private height: number;
  private title: string;

  constructor(width: number, height: number, title: string) {
    this.width = width;
    this.height = height;
    this.title = title;
  }

  add(markup: string) {
    this.body += markup;
  }

  text(x: number, y: number, text: string, size: number, fill: string, font: FontName = 'Bangers', extra = '') {
    const chars = this.used.get(font) ?? new Set();
    for (const char of text) {
      if (!FONTS[font].metrics.hasGlyphForCodePoint(char.codePointAt(0) ?? 0)) {
        throw new Error(`The font ${font} has no "${char}" (used in "${text}")`);
      }
      chars.add(char);
    }
    this.used.set(font, chars);
    this.add(
      `<text x="${round(x)}" y="${round(y)}" font-family="${font}" font-size="${size}" fill="${fill}" ${extra}>${escape(text)}</text>`,
    );
  }

  async save(name: string) {
    const faces = await Promise.all(
      [...this.used].map(async ([font, chars]) => {
        const { data, axes } = FONTS[font];
        const woff = await subsetFont(data, [...chars].toSorted().join(''), {
          targetFormat: 'woff2',
          variationAxes: axes,
        });
        return `@font-face{font-family:${font};src:url(data:font/woff2;base64,${woff.toString('base64')}) format('woff2')}`;
      }),
    );
    writeFileSync(
      join(OUT, name),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" width="${this.width}" height="${this.height}" role="img">` +
        `<title>${escape(this.title)}</title><style>${faces.join('')}${this.css}</style><defs>${this.defs}</defs>${this.body}</svg>\n`,
    );
  }
}

const dots = (color: string, opacity: number, step = 10, radius = 1.3) =>
  `<pattern id="d" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="${radius}" fill="${color}" fill-opacity="${opacity}"/></pattern>`;

function rays(cx: number, cy: number, radius: number, count: number, color: string, opacity: number, share: number) {
  const point = (angle: number) =>
    `${Math.round(cx + radius * Math.cos(angle))} ${Math.round(cy + radius * Math.sin(angle))}`;
  let path = '';
  for (let i = 0; i < count; i++) {
    path += `M${cx} ${cy}L${point((2 * Math.PI * i) / count)}L${point((2 * Math.PI * (i + share)) / count)}Z`;
  }
  return `<path d="${path}" fill="${color}" fill-opacity="${opacity}"/>`;
}

function burst(cx: number, cy: number, outer: number, inner: number, spikes: number, fill: string) {
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const radius = i % 2 ? inner : i % 4 ? outer * 0.88 : outer;
    const angle = (Math.PI * i) / spikes - Math.PI / 2;
    return `${round(cx + radius * Math.cos(angle))},${round(cy + radius * Math.sin(angle))}`;
  });
  return `<polygon points="${points.join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
}

// ---------- Images ----------
/** Start of the typing animation for the letter at `index`. */
const typingDelay = (index: number) => `style="animation-delay:${(0.8 + index * 0.07).toFixed(2)}s"`;

function hero(theme: Theme): Svg {
  const { caption, name, role, slogan } = profile.hero;
  const svg = new Svg(1200, 500, `${name}. ${slogan}.`);
  const portrait = readFileSync(join(SRC, 'portrait.jpg')).toString('base64');
  svg.defs =
    dots(theme.dot, theme.dotOpacity) +
    '<clipPath id="p"><rect x="6" y="6" width="1176" height="476" rx="6"/></clipPath>' +
    '<clipPath id="a"><polygon points="800,6 1182,6 1182,482 722,482"/></clipPath>';
  svg.css =
    '.c{animation:in .01s both}@keyframes in{from{opacity:0}}' +
    '.k{animation:blink 1s step-end infinite}@keyframes blink{50%{opacity:0}}' +
    '.q{opacity:0;animation:flash .07s step-end}@keyframes flash{from{opacity:1}to{opacity:0}}' +
    '@media(prefers-reduced-motion:reduce){.c,.k,.q{animation:none}}';

  svg.add(`<rect x="16" y="16" width="1176" height="476" rx="6" fill="${theme.shadow}"/>`);
  svg.add(`<g clip-path="url(#p)"><rect width="1200" height="500" fill="${theme.bg}"/>`);
  svg.add(rays(930, 230, 1100, 44, theme.ray, theme.rayOpacity, 0.3));
  svg.add('<rect width="1200" height="500" fill="url(#d)"/>');
  svg.add(
    `<image href="data:image/jpeg;base64,${portrait}" x="690" y="0" width="500" height="500" clip-path="url(#a)"/>`,
  );
  svg.add(
    `<path d="M800 0L721 488" stroke="${INK}" stroke-width="20"/><path d="M800 0L721 488" stroke="${CREAM}" stroke-width="12"/></g>`,
  );
  svg.add(`<rect x="6" y="6" width="1176" height="476" rx="6" fill="none" stroke="${theme.line}" stroke-width="5"/>`);

  const captionText = caption.toUpperCase();
  const captionSize = fitSize('Bangers', captionText, 25, 650, 1.5);
  const captionWidth = Math.round(textWidth('Bangers', captionText, captionSize, 1.5) + 34);
  svg.add(
    `<g transform="rotate(-1.5 48 60)"><rect x="53" y="41" width="${captionWidth}" height="42" fill="${INK}"/>` +
      `<rect x="48" y="36" width="${captionWidth}" height="42" fill="${AMBER}" stroke="${INK}" stroke-width="3"/>`,
  );
  svg.text(65, 66, captionText, captionSize, INK, 'Bangers', 'letter-spacing="1.5"');
  svg.add('</g>');

  const [firstName, ...rest] = name.toUpperCase().split(' ');
  const nameLines = [
    { y: 192, text: firstName, fill: theme.text, shadow: theme.first },
    { y: 298, text: rest.join(' '), fill: theme.last, shadow: INK },
  ];
  for (const { y, text, fill, shadow } of nameLines) {
    const size = fitSize('Bangers', text, 118, 660, 3);
    svg.text(53, y + 5, text, size, shadow, 'Bangers', 'letter-spacing="3"');
    svg.text(
      48,
      y,
      text,
      size,
      fill,
      'Bangers',
      `letter-spacing="3" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"`,
    );
  }
  svg.text(50, 342, role, fitSize('JetBrainsMono', role, 23, 660), theme.text, 'JetBrainsMono');

  // Speech bubble with its tail pointing at the portrait, typed letter by letter.
  svg.add(
    '<path d="M66 374H662Q684 374 684 394L742 384L684 422V430Q684 450 662 450H66Q44 450 44 430V394Q44 374 66 374Z" ' +
      `fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  );
  const size = fitSize('JetBrainsMono', slogan, 25.5, 602);
  const advance = textWidth('JetBrainsMono', 'M', size);
  const cursor = (index: number, css: string) =>
    `<rect class="${css}" x="${round(66 + index * advance + 2)}" y="398" width="4" height="29" fill="${RED}"`;
  const letters = [...slogan];
  letters.forEach((letter, i) => {
    if (letter !== ' ')
      svg.text(66 + i * advance, 421, letter, size, INK, 'JetBrainsMono', `class="c" ${typingDelay(i)}`);
    svg.add(`${cursor(i + 1, 'q')} ${typingDelay(i)}/>`);
  });
  svg.add(`<g class="c" ${typingDelay(letters.length)}>${cursor(letters.length, 'k')}/></g>`);
  return svg;
}

const titleOf = (project: Project) => project.title ?? project.repo;

function cover(theme: Theme, project: Project, issue: number): Svg {
  const title = titleOf(project);
  const { fill, text } = COLORS[project.color];
  const svg = new Svg(600, 290, title);
  svg.defs =
    dots('#000', 0.16, 9, 2) + '<clipPath id="p"><rect x="5" y="5" width="580" height="270" rx="6"/></clipPath>';
  svg.add(`<rect x="14" y="14" width="580" height="270" rx="6" fill="${theme.shadow}"/>`);
  svg.add(`<g clip-path="url(#p)"><rect width="600" height="290" fill="${fill}"/>`);
  svg.add(rays(478, 150, 620, 30, '#fff', 0.13, 0.45));
  svg.add('<rect x="330" width="270" height="290" fill="url(#d)"/></g>');
  svg.add(`<rect x="5" y="5" width="580" height="270" rx="6" fill="none" stroke="${theme.line}" stroke-width="5"/>`);

  const label = `ISSUE #${issue}`;
  svg.add(
    `<rect x="28" y="28" width="${Math.round(textWidth('Bangers', label, 23, 1) + 24)}" height="36" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>`,
  );
  svg.text(40, 54, label, 23, INK, 'Bangers', 'letter-spacing="1"');
  svg.add(burst(478, 158, 98, 72, 14, project.color === 'amber' ? CREAM : AMBER));
  svg.add(
    `<g transform="translate(478 158) scale(.92)" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${ICONS[project.icon]}</g>`,
  );

  const highlight = project.highlight ?? '';
  const parts = [{ word: title.slice(0, title.length - highlight.length), color: text }];
  if (highlight) parts.push({ word: highlight, color: project.color === 'amber' ? RED : AMBER });
  const titleSize = fitSize('Bangers', title.toUpperCase(), 62, 345, 2);
  for (const shadow of [true, false]) {
    let x = shadow ? 32 : 28;
    for (const { word, color } of parts) {
      const upper = word.toUpperCase();
      if (!shadow || text !== INK) {
        svg.text(x, shadow ? 133 : 129, upper, titleSize, shadow ? INK : color, 'Bangers', 'letter-spacing="2"');
      }
      x += textWidth('Bangers', upper, titleSize, 2) + 3;
    }
  }
  wrap('Inter', project.description, 23, 300).forEach((line, i) => svg.text(29, 170 + i * 30, line, 23, text, 'Inter'));
  const tags = project.tags.join(' · ').toUpperCase();
  svg.text(29, 247, tags, fitSize('JetBrainsMono', tags, 18, 340), text, 'JetBrainsMono');
  return svg;
}

function tools(theme: Theme): Svg {
  const { heading, groups } = profile.tools;
  const pitch = 1200 / groups.length;
  const width = pitch - 22;
  const height = 98 + 38 * Math.max(...groups.map((group) => group.items.length));
  const svg = new Svg(1200, height + 20, heading);
  svg.defs = dots(theme.dot, theme.dotOpacity);
  groups.forEach((group, i) => {
    const x = round(5 + i * pitch);
    const { fill, text } = COLORS[group.color];
    const box = (dx: number, dy: number, attributes: string) =>
      `<rect x="${x + dx}" y="${5 + dy}" width="${round(width)}" height="${height}" rx="6" ${attributes}/>`;
    const right = round(x + width);
    svg.add(
      box(8, 8, `fill="${theme.shadow}"`) +
        box(0, 0, `fill="${theme.surface}"`) +
        box(0, 0, 'fill="url(#d)"') +
        `<path d="M${x} 5H${right}V56L${x} 72Z" fill="${fill}"/><path d="M${x} 72L${right} 56" stroke="${theme.line}" stroke-width="4"/>` +
        box(0, 0, `fill="none" stroke="${theme.line}" stroke-width="5"`),
    );
    const title = group.title.toUpperCase();
    svg.text(x + 20, 49, title, fitSize('Bangers', title, 38, width - 40, 2), text, 'Bangers', 'letter-spacing="2"');
    group.items.forEach((item, j) => {
      svg.text(x + 22, 112 + j * 38, item, fitSize('Inter', item, 25, width - 40), theme.text, 'Inter');
    });
  });
  return svg;
}

const buttonWidth = (label: string) => Math.round(textWidth('Bangers', label.toUpperCase(), 27, 1.5) + 52);

function button(theme: Theme, label: string, color: Color): Svg {
  const width = buttonWidth(label);
  const { fill, text } = COLORS[color];
  const svg = new Svg(width + 10, 62, label);
  svg.add(
    `<rect x="8" y="8" width="${width}" height="52" rx="6" fill="${color === 'red' ? theme.redShadow : theme.shadow}"/>` +
      `<rect x="2" y="2" width="${width}" height="52" rx="6" fill="${fill}" stroke="${INK}" stroke-width="3"/>`,
  );
  svg.text(28, 38, label.toUpperCase(), 27, text, 'Bangers', 'letter-spacing="1.5"');
  return svg;
}

// ---------- README and preview ----------
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const projectFile = (project: Project) => `project-${slug(project.repo)}`;
const buttonFile = (label: string) => `button-${slug(label)}`;

const picture = (file: string, alt: string, width: number | string) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${file}-dark.svg">` +
  `<img src="assets/${file}-light.svg" alt="${escape(alt)}" width="${width}"></picture>`;
const link = (url: string, content: string) => `<a href="${escape(url)}">${content}</a>`;
const section = (heading: string, content: string) => `<h2>${escape(heading)}</h2>\n\n${content}`;
const paragraphs = (texts: string[]) =>
  texts
    .map((text) => `<p>${escape(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')}</p>`)
    .join('\n\n');

function readme(): string {
  const { buttons, intro, projects, outro, website, githubUser } = profile;
  const { name, role, slogan } = profile.hero;
  const { heading, groups } = profile.tools;
  const toolList = groups.map((group) => `${group.title}: ${group.items.join(', ')}`).join('; ');
  const parts = [link(website, picture('hero', `${name}, ${role}. ${slogan}.`, '100%'))];
  if (buttons.length) {
    const items = buttons.map(({ label, url }) =>
      link(url, picture(buttonFile(label), label, Math.round((buttonWidth(label) + 10) * 0.8))),
    );
    parts.push(`<p align="center">\n${items.join('\n&nbsp;\n')}\n</p>`);
  }
  parts.push(section(intro.heading, paragraphs(intro.text)));
  if (projects.items.length) {
    const items = projects.items.map((project) =>
      link(
        `https://github.com/${githubUser}/${project.repo}`,
        picture(projectFile(project), `${titleOf(project)}: ${project.description}`, 410),
      ),
    );
    parts.push(section(projects.heading, `<p align="center">\n${items.join('\n')}\n</p>`));
  }
  if (groups.length) parts.push(section(heading, picture('tools', toolList, '100%')));
  parts.push(section(outro.heading, paragraphs(outro.text)));
  return parts.join('\n\n') + '\n';
}

const preview = (body: string) => `<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Profile preview</title>
<style>
body{margin:0;font:16px/1.5 -apple-system,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;background:var(--b);color:var(--f)}
body.light{--b:#fff;--f:#1f2328;--l:#d1d9e0;--a:#0969da}body.dark{--b:#0d1117;--f:#f0f6fc;--l:#3d444d;--a:#4493f8}
main{box-sizing:border-box;max-width:896px;margin:24px auto;padding:24px;border:1px solid var(--l);border-radius:6px}
h2{font-size:1.5em;margin:24px 0 16px;padding-bottom:.3em;border-bottom:1px solid var(--l)}p{margin:0 0 16px}a{color:var(--a)}img{max-width:100%;vertical-align:middle}
button{position:fixed;right:16px;bottom:16px;padding:10px 16px;font:inherit;cursor:pointer}
</style>
<body><main>${body.replaceAll('"assets/', '"../assets/')}</main><button>Switch light / dark</button>
<script>
let dark = location.hash ? location.hash === '#dark' : matchMedia('(prefers-color-scheme: dark)').matches;
document.querySelectorAll('source').forEach((s) => s.remove());
function show() {
  document.body.className = dark ? 'dark' : 'light';
  document.querySelectorAll('main img').forEach((i) => (i.src = i.getAttribute('src').replace(/-(dark|light)\\.svg/, dark ? '-dark.svg' : '-light.svg')));
}
document.querySelector('button').onclick = () => { dark = !dark; show(); };
show();
</script></body></html>
`;

// ---------- Build ----------
const oneOf = (value: string, allowed: object, where: string) => {
  if (!Object.hasOwn(allowed, value))
    throw new Error(`${where}: "${value}" is not one of ${Object.keys(allowed).join(', ')}`);
};
const unique = (names: string[], where: string) => {
  const twice = names.find((name, i) => names.indexOf(name) !== i);
  if (twice) throw new Error(`${where}: "${twice}" is listed twice`);
};

/** Node does not check types, so catch typos in profile.ts with a readable message. */
function validate() {
  for (const { label, color } of profile.buttons) oneOf(color, COLORS, `Button "${label}"`);
  for (const { title, color } of profile.tools.groups) oneOf(color, COLORS, `Tools "${title}"`);
  for (const project of profile.projects.items) {
    const where = `Project "${project.repo}"`;
    oneOf(project.color, COLORS, where);
    oneOf(project.icon, ICONS, where);
    if (!titleOf(project).endsWith(project.highlight ?? ''))
      throw new Error(`${where}: the title does not end with "${project.highlight}"`);
    if (wrap('Inter', project.description, 23, 300).length > 2)
      throw new Error(`${where}: the description is too long, it has to fit on two lines`);
  }
  unique(profile.projects.items.map(projectFile), 'Projects');
  unique(
    profile.buttons.map(({ label }) => buttonFile(label)),
    'Buttons',
  );
}

async function build() {
  validate();
  mkdirSync(OUT, { recursive: true });
  const images: [string, Svg][] = [];
  for (const [name, theme] of Object.entries(THEMES)) {
    images.push([`hero-${name}.svg`, hero(theme)]);
    if (profile.tools.groups.length) images.push([`tools-${name}.svg`, tools(theme)]);
    for (const { label, color } of profile.buttons) {
      images.push([`${buttonFile(label)}-${name}.svg`, button(theme, label, color)]);
    }
    for (const [i, project] of profile.projects.items.entries()) {
      images.push([`${projectFile(project)}-${name}.svg`, cover(theme, project, i + 1)]);
    }
  }
  await Promise.all(images.map(([file, svg]) => svg.save(file)));

  // Remove covers and buttons that are no longer in profile.ts.
  const current = new Set(images.map(([file]) => file));
  for (const file of readdirSync(OUT)) {
    if (/^(project|button)-.+-(dark|light)\.svg$/.test(file) && !current.has(file)) rmSync(join(OUT, file));
  }
  const body = readme();
  writeFileSync(join(ROOT, 'README.md'), body);
  writeFileSync(join(SRC, 'preview.html'), preview(body));
  console.log(`Built README.md and ${images.length} images.`);
}

try {
  await build();
} catch (error) {
  console.error(`Build failed. ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
