// Data by tk120404/thirukkural (Apache-2.0). Pin both files to one revision.
const source = 'https://raw.githubusercontent.com/tk120404/thirukkural/cf3ff6c5a73c23b4092913156830457caab65fd4/';
const key = str => str.toLowerCase().replace(/[\s_-]/g, '');
async function read(file) {
  const response = await fetch(source + file, {signal: AbortSignal.timeout(10000)});
  if (!response.ok) throw Error('Dataset unavailable');
  return response.json();
}

async function loadData() {
  const [{kural}, details] = await Promise.all([read('thirukkural.json'), read('detail.json')]);
  if (kural.length !== 1330 || !kural.every((v,i) => v.Number === i+1)) throw Error('Incomplete data');
  const topics = new Map();
  function index(node) {
    const children = (node.chapterGroup || node.chapters)?.detail;
    const ranges = children?.map(index);
    const range = ranges ? [ranges[0][0], ranges.at(-1)[1]] : [node.start, node.end];
    for (const name of [node.name, node.transliteration]) topics.set(key(name), range);
    return range;
  }
  details[0].section.detail.forEach(index);
  return {kural, topics};
}

let cached;
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!['GET','HEAD'].includes(req.method)) return res.status(405).end();
  let path;
  try {
    path = decodeURIComponent(req.url.split('?')[0]).replace(/^\/|\/$/g,'');
  } catch { return res.status(400).json({error:'Invalid path'}); }
  if (!path) return res.json({title:'திருக்குறள் • Thirukkural API', examples:['/1','/random','/select/1,5,10','/from/1/to/10','/topic/Araththuppaal','/Katavul-Vaazhththu'], data:'https://github.com/tk120404/thirukkural', license:source+'LICENSE'});
  cached ??= loadData().catch(error => { cached = undefined; throw error; });
  let data;
  try { data = await cached; }
  catch { return res.status(503).json({error:'Dataset temporarily unavailable'}); }
  const {kural, topics} = data;
  const get = n => /^\d+$/.test(n) && kural[Number(n)-1];
  const random = (a,b) => res.redirect(302, '/' + (a + Math.floor(Math.random()*(b-a+1))));
  const missing = () => res.status(404).json({error:'Kural or topic not found'});
  if (get(path)) return res.json(get(path));
  if (key(path) === 'random') return random(1,1330);
  if (topics.has(key(path))) return random(...topics.get(key(path)));
  if (/^topic\/[^/]+$/.test(path)) {
    const range = topics.get(key(path.slice(6)));
    return range ? res.redirect(302, '/from/'+range[0]+'/to/'+range[1]) : missing();
  }
  if (/^select\/[^/]+$/.test(path)) {
    const rows = [...new Set(path.slice(7).split(',').map(get).filter(Boolean))];
    return rows.length ? res.json(rows) : missing();
  }
  const range = path.match(/^from\/(\d+)\/to\/(\d+)$/);
  if (range) {
    const [,a,b] = range.map(Number);
    if (a < 1 || b > 1330 || a > b) return res.status(400).json({error:'Expected 1 ≤ start ≤ end ≤ 1330'});
    return res.json(kural.slice(a-1,b));
  }
  return missing();
}
