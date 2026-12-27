# Thirukkural API · திருக்குறள்

A free JSON API for all 1,330 couplets of the Thirukkural. Look up a kural by number, explore a chapter, or let the API pick one at random.

## Why I built it

I was learning web development and wanted to show a random Thirukkural on a website. I couldn't find an API I could use, so I decided to build one and make it free for anyone who wanted the same thing.

I found [tk120404/thirukkural](https://github.com/tk120404/thirukkural) on GitHub, which had the entire collection in JSON. I went through all 1,330 entries by hand, adapting them for the original database. Then I built a few endpoints around that edited collection and used the API myself to make a [small web demo](public/index.html).

## Try it

All routes use `GET`. You don't need an API key.

| Path | Result |
| --- | --- |
| `/random` | One random kural |
| `/1` | The first kural |
| `/select/7,1,42` | Three kurals in the order requested |
| `/from/1/to/10` | The first ten kurals, including both endpoints |
| `/topic/Katavul-Vaazhththu` | All ten kurals in the opening chapter |
| `/Araththuppaal` | A random kural from the first book |

Random and topic routes use redirects. Browser `fetch` follows them automatically. For more topic names, see the [chapter index](https://github.com/tk120404/thirukkural/blob/master/detail.json).

## Display a random kural

Run this on a page served from the API origin. For another website, use the full API URL in the call to `fetch`.

```js
const response = await fetch('/random');
if (!response.ok) throw new Error('Could not load a kural');
const { Number: number, Line1, Line2 } = await response.json();
console.log(number, Line1 + '\n' + Line2);
```

## Data and versions

The original [Express application](app.js) used MongoDB and served the web demo. The [serverless version](deploy/api/index.mjs) loads a [fixed revision of the original JSON dataset](https://github.com/tk120404/thirukkural/tree/cf3ff6c5a73c23b4092913156830457caab65fd4) and caches it in memory. It doesn't require database credentials. Some wording or formatting may differ from my hand-edited copy.

Thanks to [tk120404](https://github.com/tk120404) for making the collection available under the [Apache 2.0 license](https://github.com/tk120404/thirukkural/blob/cf3ff6c5a73c23b4092913156830457caab65fd4/LICENSE).
