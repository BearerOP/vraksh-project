const axios = require('axios');
const net = require('net');

// The tags read here sit in <head>. Some sites put a lot of inline script in
// front of them (YouTube's title starts past 800 KB), so read a generous part.
const MAX_HTML_LENGTH = 2 * 1024 * 1024;

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const fromCodePoint = (code, original) => {
  try {
    return String.fromCodePoint(code);
  } catch {
    return original;
  }
};

const decodeEntities = (text = '') =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] !== '#') return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    const isHex = entity[1] === 'x' || entity[1] === 'X';
    return fromCodePoint(parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10), match);
  });

const clean = (text = '') => decodeEntities(text).replace(/\s+/g, ' ').trim();

// One tag's attributes, lower-cased names, first occurrence wins.
const parseAttributes = (tag) => {
  const attributes = {};
  const pattern = /([^\s"'<>\/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match;
  while ((match = pattern.exec(tag))) {
    const name = match[1].toLowerCase();
    if (!(name in attributes)) {
      attributes[name] = clean(match[2] ?? match[3] ?? match[4] ?? '');
    }
  }
  return attributes;
};

// Every <name ...> tag, allowing ">" inside quoted attribute values.
const findTags = (html, name) =>
  html.match(new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi')) || [];

const absoluteUrl = (value, base) => {
  if (!value) return '';
  try {
    const resolved = new URL(value, base);
    return resolved.protocol === 'http:' || resolved.protocol === 'https:' ? resolved.href : '';
  } catch {
    return '';
  }
};

const iconSize = (sizes = '') => {
  const match = /(\d+)x(\d+)/i.exec(sizes);
  return match ? Number(match[1]) : 0;
};

// Prefer the touch icon (it is the largest square one), then the biggest
// declared icon, then the address browsers try by default.
const findLogo = (head, base) => {
  const icons = findTags(head, 'link')
    .map(parseAttributes)
    .filter((link) => link.href && /(^|\s)(apple-touch-icon|icon)(\s|$)/i.test(link.rel || ''))
    .map((link) => ({
      href: absoluteUrl(link.href, base),
      touch: /apple-touch-icon/i.test(link.rel),
      size: iconSize(link.sizes),
    }))
    .filter((icon) => icon.href);

  icons.sort((a, b) => Number(b.touch) - Number(a.touch) || b.size - a.size);
  return icons[0]?.href || absoluteUrl('/favicon.ico', base);
};

const extractMetadata = (html, base) => {
  const page = html.slice(0, MAX_HTML_LENGTH);
  const headEnd = page.search(/<\/head\s*>/i);
  // Scripts and styles can contain text that looks like tags; leave them out.
  const head = (headEnd === -1 ? page : page.slice(0, headEnd))
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, '');

  const meta = {};
  for (const tag of findTags(head, 'meta')) {
    const attributes = parseAttributes(tag);
    const key = (attributes.property || attributes.name || attributes.itemprop || '').toLowerCase();
    if (key && attributes.content && !(key in meta)) meta[key] = attributes.content;
  }

  const titleTag = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(head);
  const hostname = new URL(base).hostname.replace(/^www\./, '');

  return {
    title: meta['og:title'] || meta['twitter:title'] || clean(titleTag?.[1]) || '',
    description: meta['og:description'] || meta['twitter:description'] || meta.description || '',
    logo: findLogo(head, base),
    image: absoluteUrl(
      meta['og:image'] || meta['og:image:url'] || meta['og:image:secure_url'] || meta['twitter:image'] || meta['twitter:image:src'],
      base
    ),
    publisher: meta['og:site_name'] || meta['application-name'] || hostname,
  };
};

// A first line of defence only: it stops requests to this server's own network
// by literal address. It does not resolve names.
const isPrivateHost = (hostname = '') => {
  const host = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === 'localhost' || /\.(localhost|local|internal)$/.test(host)) return true;
  if (net.isIPv4(host)) {
    const [a, b] = host.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  if (net.isIPv6(host)) {
    return host === '::' || host === '::1' || /^(fc|fd|fe8|fe9|fea|feb)/.test(host) || host.startsWith('::ffff:');
  }
  return false;
};

// Reads the page's own title, description, Open Graph and icon tags. It used to
// ask a hosted language model to do this, and stopped working for every link
// the day that model was retired.
const scrapePage = async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });

  let target;
  try {
    target = new URL(url);
  } catch {
    return res.status(400).json({ error: 'URL is not valid' });
  }
  if (!['http:', 'https:'].includes(target.protocol) || isPrivateHost(target.hostname)) {
    return res.status(400).json({ error: 'URL is not valid' });
  }

  const hostname = target.hostname.replace(/^www\./, '');
  let metadata = {
    title: '',
    description: '',
    logo: absoluteUrl('/favicon.ico', target.href),
    image: '',
    publisher: hostname,
  };

  try {
    const response = await axios.get(target.href, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en',
      },
      timeout: 10000,
      maxRedirects: 5,
      maxContentLength: 5 * 1024 * 1024,
      responseType: 'text',
      beforeRedirect: (options) => {
        if (isPrivateHost(options.hostname)) throw new Error('Redirect to a private address');
      },
    });

    if (typeof response.data === 'string') {
      const finalUrl = response.request?.res?.responseUrl || target.href;
      metadata = extractMetadata(response.data, finalUrl);
    }
  } catch (error) {
    // Some sites refuse automated requests or are slow. The link is still worth
    // adding, so answer with what the address alone tells us.
    console.error('Scrape Error:', target.hostname, error.message);
  }

  return res.json({
    title: metadata.title || hostname,
    description: metadata.description.slice(0, 240),
    logo: metadata.logo,
    url,
    image: metadata.image,
    publisher: metadata.publisher,
  });
};

module.exports = {
  scrapePage,
};
