import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = {};
const publicPath = fileURLToPath(new URL('./src/', import.meta.url));
const modules = await readdir(join(publicPath, 'js'), { recursive: true, withFileTypes: true });
const moduleFiles = modules.filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
  .map((entry) => relative(publicPath, join(entry.parentPath, entry.name)).split(sep).join('/'));
for (const file of ['index.html', 'css/main.css', 'img/map.svg', 'styles.css', 'app.js', ...moduleFiles]) {
  assets[file] = await readFile(new URL('./src/' + file, import.meta.url), 'utf8');
}
assets['js/pages/trackPage.js'] = assets['js/pages/trackPage.js']
  .replace('утасны дугаараа энд бичиж хайна уу.', 'утасны дугаар болон ачаа бүртгэхэд өгсөн хайлтын кодоо бичнэ үү.')
  .replace('<button class="button is-primary is-fullwidth" type="submit">Хайх', '<label>Хайлтын код<input name="code" required maxlength="16" autocomplete="off" autocapitalize="characters"></label><button class="button is-primary is-fullwidth" type="submit">Хайх');
const source = await readFile(new URL('./worker.mjs', import.meta.url), 'utf8');
await mkdir(new URL('./dist/server/', import.meta.url), { recursive: true });
await writeFile(new URL('./dist/server/index.js', import.meta.url),
  'const assets = ' + JSON.stringify(assets) + ';\n' + source);
