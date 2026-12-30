// Gives an SVG that Archify exported the colours and the font of the platform: restyle.mjs <in.svg> <light|dark> <out.svg>
// Archify decides where everything goes. Its styles, embedded fonts and viewer attributes are left out.
import { readFileSync, writeFileSync } from 'node:fs';

const THEMES = {
  light: { page: '#ffffff', panel: '#f7f7f8', line: '#dfe2e6', edge: '#8a9099', text: '#1b1d21', soft: '#646a73', brand: '#e2562a', brandText: '#b8401a', brandPanel: '#fdf1ec', sand: '#b89b6a', sandPanel: '#faf6ee', stop: '#646a73' },
  dark: { page: '#131518', panel: '#1d2024', line: '#30343a', edge: '#6d747e', text: '#e4e6e9', soft: '#969ca6', brand: '#e2562a', brandText: '#f0835e', brandPanel: '#2a1d19', sand: '#a8906a', sandPanel: '#25221c', stop: '#969ca6' },
};
const FONT = "Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
// Archify measures a monospaced font and shrinks what does not fit. Inter is narrower: one size for each kind of text.
const SIZES = { 't-primary': 17, 't-muted': 13.5, 't-edge': 13.5 };

const styles = (c) => `
svg { font-family: ${FONT}; }
path { fill: none; }
.c-mask { fill: ${c.page}; }
.c-frontend, .c-external { fill: ${c.sandPanel}; stroke: ${c.sand}; }
.c-backend, .c-messagebus { fill: ${c.panel}; stroke: ${c.edge}; }
.c-database, .c-cloud { fill: ${c.brandPanel}; stroke: ${c.brand}; }
.c-security { fill: ${c.page}; stroke: ${c.stop}; stroke-dasharray: 5 4; }
.c-region, .c-security-group { fill: none; stroke: ${c.line}; stroke-width: 1.5; }
.c-lane { fill: none; stroke: ${c.line}; }
.c-lane-wash { fill: ${c.panel}; opacity: .5; }
.c-lane-rule, .phase-rule, .grid-footer-rule { stroke: ${c.line}; }
.a-default, .a-dashed, .a-security { stroke: ${c.edge}; }
.a-dashed, .a-security { stroke-dasharray: 6 5; }
.a-emphasis { stroke: ${c.brand}; stroke-width: 2; }
.m-default, .m-dashed, .m-security { fill: ${c.edge}; }
.m-emphasis { fill: ${c.brand}; }
text { fill: ${c.soft}; }
.t-primary { fill: ${c.text}; }
.t-edge-default, .t-edge-dashed, .t-edge-security { fill: ${c.soft}; }
.t-edge-emphasis { fill: ${c.brandText}; }
`;

const [input, theme, output] = process.argv.slice(2);
const colours = THEMES[theme];
if (!input || !output || !colours) throw new Error('usage: restyle.mjs <in.svg> <light|dark> <out.svg>');

const svg = readFileSync(input, 'utf8')
  .replace(/<style>[\s\S]*?<\/style>/g, '')
  .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<pattern id="grid"[\s\S]*?<\/pattern>/, '')
  .replace(/<rect width="100%" height="100%" fill="url\(#grid\)" \/>/, '')
  .replace(/<path data-graph-role="automatic-crossover-underlay"[^>]*\/>/g, '')
  .replace(/<title>[^<]*<\/title>/g, '')
  .replace(/<desc[^>]*>[^<]*<\/desc>/, '')
  .replace(/ aria-labelledby="[^"]*"/, ' aria-labelledby="archify-diagram-title"')
  .replace(/<g data-legend=""/, '<g transform="translate(-20 -22)"')
  .replace(/ (?:data-[a-z-]+|tabindex|aria-label|aria-pressed|aria-hidden|style|pointer-events)="[^"]*"/g, '')
  .replace(/(<g id="[^"]*") role="button"/g, '$1')
  .replace(/(class="archify-bake-background"[^>]*fill=")[^"]*"/, `$1${colours.page}"`)
  .replace(/ (?:textLength|lengthAdjust)="[^"]*"/g, '')
  .replace(/class="(t-primary|t-muted|t-edge)([^"]*)" font-size="[0-9.]+"/g, (_, kind, rest) => `class="${kind}${rest}" font-size="${SIZES[kind]}"`)
  .replace(/<text[^>]*>Legend<\/text>/, '')
  .replace(/viewBox="0 0 ([0-9]+) ([0-9]+)"/, (_, width, height) => `viewBox="0 0 ${width - 20} ${height - 28}"`)
  .replace(/(<svg[^>]*) width="[0-9]+" height="[0-9]+"/, '$1')
  .replace(/<defs>/, `<style>${styles(colours)}</style>\n<defs>`)
  .replace(/^\s*\n/gm, '')
  .replace(/^\s+/gm, '');
writeFileSync(output, svg);
