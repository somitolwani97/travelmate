import { getFallbackImage } from '../data/popularDestinations';

const mediaCache = new Map();

async function fetchWikiSummary(title, signal) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    title.replace(/\s+/g, '_')
  )}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.type === 'disambiguation') return null;

  return {
    image: data.originalimage?.source || data.thumbnail?.source || null,
    thumbnail: data.thumbnail?.source || data.originalimage?.source || null,
    extract: data.extract || '',
    wikiUrl: data.content_urls?.desktop?.page || '',
  };
}

export async function fetchDestinationMedia(
  { name, country = '', category = 'Destination', existingImage = '' },
  { signal } = {}
) {
  const key = `${name.toLowerCase()}::${country.toLowerCase()}`;
  if (mediaCache.has(key)) {
    return mediaCache.get(key);
  }

  const fallbackImg = existingImage || getFallbackImage(category, `${name}-${country}`);
  const fallbackDesc = `${name}${
    country ? `, ${country}` : ''
  } is a vibrant travel destination offering unique local character, scenic landmarks, and dynamic seasonal weather.`;

  try {
    let summary = null;
    if (country) {
      summary = await fetchWikiSummary(`${name}, ${country}`, signal);
    }
    if (!summary || (!summary.image && !summary.extract)) {
      summary = await fetchWikiSummary(name, signal);
    }

    const result = {
      image: existingImage || summary?.image || fallbackImg,
      thumbnail: existingImage || summary?.thumbnail || fallbackImg,
      description: summary?.extract || fallbackDesc,
      wikiUrl: summary?.wikiUrl || '',
    };

    mediaCache.set(key, result);
    return result;
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    const result = {
      image: fallbackImg,
      thumbnail: fallbackImg,
      description: fallbackDesc,
      wikiUrl: '',
    };
    mediaCache.set(key, result);
    return result;
  }
}
