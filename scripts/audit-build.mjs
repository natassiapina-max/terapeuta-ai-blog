import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { topicGroups, categoryGuides } from '../src/data/articleTopics.mjs';

import { faqTopics } from '../src/data/faqTopics.mjs';

const root = resolve('dist');
const origin = 'https://blog.terapeutaai.com.br';
const failures = [];
const titles = new Map();
const checkedImages = new Set();
const files = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name);
  return entry.isDirectory() ? files(path) : [path];
});
const htmlFiles = files(root).filter((path) => path.endsWith('.html'));
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((match) => match[0]);
const decode = (value) => value.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const localPath = (pathname) => {
  const path = resolve(root, '.' + decodeURIComponent(pathname));
  if (!path.startsWith(root + '/') && path !== root) return null;
  return pathname.endsWith('/') ? join(path, 'index.html') :
    existsSync(path) && !pathname.endsWith('.html') && !pathname.split('/').at(-1).includes('.') ? join(path, 'index.html') : path;
};
const sitemap = readFileSync(join(root, 'sitemap-0.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]));
const sitemapDates = new Map([...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => [
  match[1].match(/<loc>([^<]+)<\/loc>/)?.[1],
  match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]
]));
const fail = (page, message) => failures.push(`${page}: ${message}`);

const authorEntities = new Map();
for (const slug of ['juliano-lima', 'natassia-pina', 'suely-rodrigues']) {
  const page = origin + '/autores/' + slug + '/';
  const html = readFileSync(join(root, 'autores', slug, 'index.html'), 'utf8');
  const profiles = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).filter(schema => schema['@type'] === 'ProfilePage');
  const person = profiles[0]?.mainEntity;
  if (profiles.length !== 1 || person?.['@type'] !== 'Person' || person?.['@id'] !== page + '#person' ||
      !person?.identifier?.propertyID || !person?.identifier?.value || person?.sameAs?.some(url => url.replace(/\/$/, '') === 'https://terapeutaai.com.br')) {
    fail(page, 'entidade Person ou identificador profissional inválido');
  } else {
    authorEntities.set(person.name, person);
    for (const url of person.sameAs ?? []) if (!tags(html, 'a').some(tag => attr(tag, 'href') === url)) fail(page, 'sameAs sem link visível na página: ' + url);
  }
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const pathname = '/' + file.slice(root.length + 1).replace(/index\.html$/, '');
  if (pathname.startsWith('/admin/')) continue;
  const page = new URL(pathname, origin);
  const meta = tags(html, 'meta');
  const robots = attr(meta.find((tag) => attr(tag, 'name') === 'robots') ?? '', 'content') ?? '';
  const indexable = !robots.includes('noindex');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  if (!title) fail(pathname, 'título ausente');
  if (indexable) {
    if (titles.has(title)) fail(pathname, `título duplicado com ${titles.get(title)}`);
    titles.set(title, pathname);
    if (tags(html, 'h1').length !== 1) fail(pathname, 'precisa de exatamente um H1');
    if (!attr(meta.find((tag) => attr(tag, 'name') === 'description') ?? '', 'content')) fail(pathname, 'descrição ausente');
    const canonical = attr(tags(html, 'link').find((tag) => attr(tag, 'rel') === 'canonical') ?? '', 'href');
    if (canonical !== page.href) fail(pathname, `canonical incorreto: ${canonical}`);
    if (!sitemapUrls.includes(page.href)) fail(pathname, 'página indexável ausente no sitemap');
  } else if (sitemapUrls.includes(page.href)) fail(pathname, 'página noindex incluída no sitemap');

  for (const tag of tags(html, 'img')) {
    if (attr(tag, 'alt') === undefined) fail(pathname, 'imagem sem atributo alt');
    for (const option of (attr(tag, 'srcset') ?? '').split(',').map(part => part.trim()).filter(Boolean)) {
      const url = new URL(option.split(/\s+/)[0], page);
      if (url.origin !== origin) continue;
      const path = localPath(url.pathname);
      if (!path || !existsSync(path)) { fail(pathname, 'imagem responsiva ausente: ' + url.pathname); continue; }
      if (path.endsWith('.webp') && !checkedImages.has(path)) {
        checkedImages.add(path);
        const bytes = readFileSync(path);
        if (bytes.toString('ascii',0,4) !== 'RIFF' || bytes.toString('ascii',8,12) !== 'WEBP' || bytes.readUInt32LE(4)+8 !== bytes.length) fail(pathname, 'WebP responsivo inválido: ' + url.pathname);
      }
    }
  }
  for (const tag of [...tags(html, 'img'), ...tags(html, 'script'), ...tags(html, 'link')]) {
    const value = attr(tag, 'src') ?? (attr(tag, 'rel') === 'stylesheet' ? attr(tag, 'href') : undefined);
    if (!value || value.startsWith('data:')) continue;
    const url = new URL(decode(value), page);
    if (url.origin !== origin) continue;
    const path = localPath(url.pathname);
    if (!path || !existsSync(path)) { fail(pathname, `recurso ausente: ${url.pathname}`); continue; }
    if (path.endsWith('.webp') && !checkedImages.has(path)) {
      checkedImages.add(path);
      const bytes = readFileSync(path);
      if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) fail(pathname, `WebP inválido ou truncado: ${url.pathname}`);
    }
  }
  for (const tag of tags(html, 'a')) {
    const href = attr(tag, 'href');
    if (!href || /^(mailto:|tel:)/.test(href)) continue;
    const url = new URL(decode(href), page);
    if (url.origin !== origin) continue;
    const path = localPath(url.pathname);
    if (!path || !existsSync(path)) { fail(pathname, `link interno quebrado: ${href}`); continue; }
    if (url.hash && path.endsWith('.html')) {
      const target = readFileSync(path, 'utf8');
      const ids = [...target.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
      if (!ids.includes(decodeURIComponent(url.hash.slice(1)))) fail(pathname, `âncora inexistente: ${href}`);
    }
  }
  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => {
    try { return JSON.parse(match[1]); } catch { fail(pathname, 'JSON-LD inválido'); return {}; }
  });
  const allSchemas = schemas.flatMap((schema) => schema['@graph'] ?? [schema]);
  for (const schema of allSchemas) {
    const images = [schema.image, schema.author?.image, schema.mainEntity?.image].flat().filter((value) => typeof value === 'string');
    for (const image of images) {
      const url = new URL(image, page);
      if (url.origin === origin && !existsSync(localPath(url.pathname) ?? '')) fail(pathname, `imagem do schema ausente: ${image}`);
    }
  }
  if (indexable && pathname.startsWith('/artigos/') && pathname !== '/artigos/') {
    const relatedLinks = tags(html, 'a').filter(tag => (attr(tag, 'class') ?? '').split(/\s+/).includes('related-card')).map(tag => new URL(attr(tag, 'href'), page).href);
    if (relatedLinks.length > 3 || new Set(relatedLinks).size !== relatedLinks.length || relatedLinks.includes(page.href)) fail(pathname, 'links relacionados duplicados, autorreferentes ou acima do limite');
    const articleId = pathname.split('/')[2];
    const curations = topicGroups.filter(group => group.includes(articleId)).flat().filter(id => id !== articleId);
    if (curations.length && !relatedLinks.some(href => curations.some(id => href === origin + '/artigos/' + id + '/'))) fail(pathname, 'nenhum artigo relacionado da curadoria temática');
    const article = allSchemas.find((schema) => ['BlogPosting', 'Article'].includes(schema['@type']));
    if (!article?.author?.name || !article?.datePublished || !article?.image?.length) fail(pathname, 'schema de artigo incompleto');
    if (article) {
      const expectedPerson = authorEntities.get(article.author?.name);
      if (expectedPerson && JSON.stringify(expectedPerson) !== JSON.stringify(article.author)) fail(pathname, 'entidade Person diverge do perfil de autoria');
      const modified = Date.parse(article.dateModified ?? article.datePublished);
      const published = Date.parse(article.datePublished);
      if (!Number.isFinite(modified) || !Number.isFinite(published) || modified < published) fail(pathname, 'datas editoriais inválidas');
      else if (sitemapDates.get(page.href) !== new Date(modified).toISOString().slice(0, 10)) fail(pathname, 'lastmod divergente da data editorial');
      if (article.author?.sameAs?.some(url => url.replace(/\/$/, '') === 'https://terapeutaai.com.br')) fail(pathname, 'site do produto não deve identificar Pessoa em sameAs');
    }
    if (!allSchemas.some((schema) => schema['@type'] === 'BreadcrumbList')) fail(pathname, 'breadcrumb estruturado ausente');
    if (html.includes('data-faq-fallback')) {
      const faqSchema = allSchemas.find((schema) => schema['@type'] === 'FAQPage');
      const visibleQuestions = tags(html, 'div').filter((tag) => (attr(tag, 'class') ?? '').split(/\s+/).includes('article-faq-item')).length;
      if (!visibleQuestions || visibleQuestions !== faqSchema?.mainEntity?.length) fail(pathname, 'FAQ visível e JSON-LD divergentes');
    }
  }
}
for (const value of sitemapUrls) {
  const url = new URL(value);
  if (url.origin !== origin || !existsSync(localPath(url.pathname) ?? '')) fail('sitemap', `URL inválida: ${value}`);
  if (/\/(preview|admin|404)(\/|$)/.test(url.pathname)) fail('sitemap', `URL privada ou de erro: ${value}`);
}
// All curated links must reference public articles; new articles can use the relevance fallback.
const curatedIds = new Set([...topicGroups.flat(), ...Object.values(categoryGuides).flat()]);
for (const id of curatedIds) if (!sitemapUrls.includes(origin + '/artigos/' + id + '/')) fail('topicGroups', 'artigo curado ausente ou não publicado: ' + id);
for (const [category, ids] of Object.entries(categoryGuides)) {
  const categoryHtml = readFileSync(join(root,category,'index.html'),'utf8');
  for(const id of ids) if(!categoryHtml.includes('/artigos/' + id + '/')) fail(category, 'guia temático ausente: ' + id);
}
// The LLM directory is generated on each build and must contain every
// canonical article exactly once, without draft, preview or tracking URLs.
const llmsPath = join(root, 'llms.txt');
if (!existsSync(llmsPath)) fail('llms.txt', 'arquivo ausente');
else {
  const directory = readFileSync(llmsPath, 'utf8');
  const links = [...directory.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((match) => match[1]);
  const articleLinks = links.filter((url) => url.startsWith(origin + '/artigos/') && url !== origin + '/artigos/');
  const expected = sitemapUrls.filter((url) => url.startsWith(origin + '/artigos/') && url !== origin + '/artigos/');
  if (new Set(articleLinks).size !== articleLinks.length) fail('llms.txt', 'URL de artigo duplicada');
  for (const url of expected) if (!articleLinks.includes(url)) fail('llms.txt', 'artigo ausente: ' + url);
  for (const url of articleLinks) if (!expected.includes(url)) fail('llms.txt', 'URL não canônica ou não indexável: ' + url);
  for (const href of links) {
    const url = new URL(href);
    if (url.origin === origin && !existsSync(localPath(url.pathname) ?? '')) fail('llms.txt', 'link interno ausente: ' + href);
  }
}
const faqUrl = origin + '/perguntas-frequentes/';
const faqFile = join(root, 'perguntas-frequentes', 'index.html');
if (!sitemapUrls.includes(faqUrl) || !existsSync(faqFile)) fail('FAQ', 'central ausente do sitemap ou build');
else {
  const faqHtml = readFileSync(faqFile, 'utf8');
  const entries = [...faqHtml.matchAll(/data-faq-source=["']([^"']+)["']/g)].map(match => match[1]);
  const expected = faqTopics.flatMap(([, , questions]) => questions.map(([id]) => id));
  if (entries.length !== expected.length || new Set(entries).size !== expected.length || expected.some(id => !entries.includes(id))) fail('FAQ', 'perguntas ausentes ou duplicadas');
  for (const id of expected) if (!faqHtml.includes('/artigos/' + id + '/') || !sitemapUrls.includes(origin + '/artigos/' + id + '/')) fail('FAQ', 'artigo fonte ausente: ' + id);
  if (!readFileSync(join(root, 'llms.txt'), 'utf8').includes(faqUrl)) fail('FAQ', 'central ausente do llms.txt');
}
const obsUrl = origin + '/observatorio/';
if (!sitemapUrls.includes(obsUrl) || !existsSync(join(root, 'observatorio', 'index.html'))) fail('Observatório', 'página ausente do sitemap ou build');
else if (!readFileSync(join(root, 'llms.txt'), 'utf8').includes(obsUrl)) fail('Observatório', 'página ausente do llms.txt');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`Auditoria aprovada: ${htmlFiles.length} páginas, ${sitemapUrls.length} URLs no sitemap e ${checkedImages.size} imagens WebP verificadas.`);
