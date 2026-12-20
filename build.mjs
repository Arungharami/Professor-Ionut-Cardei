import {cp, readFile, writeFile, rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
const photo = 'https://www.fau.edu/engineering/about/directory/images/cardei-i.jpg';
let html = await readFile('public/index.html', 'utf8');
try {
  const response = await fetch(photo,{signal:AbortSignal.timeout(8000)});
  const data = Buffer.from(await response.arrayBuffer());
  if (!response.ok || data[0] !== 255 || data[1] !== 216 || data.length > 5e6)
    throw Error('Unexpected response ' + response.status);
  await writeFile('dist/portrait.jpg',data);
  html = html.replace(photo,'/portrait.jpg');
  console.log('Cached FAU directory photograph',data.length);
} catch(e) { console.warn('Using directory URL directly.', e.message); }
await writeFile('dist/index.html', html);
