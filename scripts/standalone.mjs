// Optional Bun build. The regular Pages package still needs no bundler.
import {mkdir, readdir, readFile, writeFile} from 'node:fs/promises';

const text = path => readFile(path, 'utf8');
const svg = async path => 'data:image/svg+xml;base64,' + (await readFile(path)).toString('base64');
function replace(source, pattern, value) {
  if (!source.includes(pattern)) throw Error('Missing standalone build input ' + pattern);
  return source.replace(pattern, () => value);
}
const skins = {};
for (const file of (await readdir('assets/skins')).sort()) {
  if (file.endsWith('.svg')) skins[file] = await svg('assets/skins/' + file);
}

const build = await Bun.build({
  entrypoints:['./src/app.js'], target:'browser', format:'iife',
  plugins:[{
    name:'standalone',
    setup(builder) {
      builder.onLoad({filter:/\/src\/app\.js$/}, async ({path}) => {
        let code = replace(await text(path), '`./assets/skins/${group.prefix}-${id}.svg`',
          'swatches[`${group.prefix}-${id}.svg`]');
        code = replace(code, '\noffline();', "\n$('offline-status').textContent = '● STANDALONE / OFFLINE';");
        return {loader:'js', contents:'const swatches=' + JSON.stringify(skins) + ';\n' + code};
      });
    }
  }]
});
if (!build.success || build.outputs.length !== 1) throw new AggregateError(build.logs);
const script = await build.outputs[0].text();
if (/<\/script/i.test(script)) throw Error('Unsafe script terminator');
let html = replace(await text('index.html'), 'href="./icon.svg"', 'href="' + await svg('icon.svg') + '"');
html = replace(html, '<link rel="manifest" href="./manifest.webmanifest">', '');
html = replace(html, '<link rel="stylesheet" href="./style.css">', '<style>' + await text('style.css') + '</style>');
const licenses = await text('LICENSE') + '\n' + await text('NOTICE');
html = replace(html, '<script type="module" src="./src/app.js"></script>',
  '<pre hidden>' + Bun.escapeHTML(licenses) + '</pre>\n<script>' + script + '</script>');
const output = 'artifacts/Bullet-Time-Night-Circuit-Offline.html';
await mkdir('artifacts', {recursive:true});
await writeFile(output, html);
console.log(output);
