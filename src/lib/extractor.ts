export interface ExtractedLink {
  url: string;
  text: string;
  type: 'url' | 'email' | 'markdown' | 'html';
  domain?: string;
}

export function extractLinks(text: string): ExtractedLink[] {
  const links: ExtractedLink[] = [];
  const seen = new Set<string>();

  // Extract URLs
  const urlRegex = /https?:\/\/[^\s<>"')\]]+/gi;
  let match;
  while ((match = urlRegex.exec(text)) !== null) {
    const url = match[0].replace(/[.,;:!?)]+$/, '');
    if (!seen.has(url)) {
      seen.add(url);
      try {
        const domain = new URL(url).hostname;
        links.push({ url, text: url, type: 'url', domain });
      } catch {
        links.push({ url, text: url, type: 'url' });
      }
    }
  }

  // Extract emails
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/gi;
  while ((match = emailRegex.exec(text)) !== null) {
    const email = match[0];
    if (!seen.has(email)) {
      seen.add(email);
      links.push({ url: `mailto:${email}`, text: email, type: 'email' });
    }
  }

  // Extract Markdown links [text](url)
  const mdRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  while ((match = mdRegex.exec(text)) !== null) {
    const url = match[2];
    const linkText = match[1];
    if (!seen.has(url)) {
      seen.add(url);
      try {
        const domain = new URL(url).hostname;
        links.push({ url, text: linkText, type: 'markdown', domain });
      } catch {
        links.push({ url, text: linkText, type: 'markdown' });
      }
    }
  }

  // Extract HTML links <a href="...">
  const htmlRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"[^>]*>([^<]*)<\/a>/gi;
  while ((match = htmlRegex.exec(text)) !== null) {
    const url = match[1];
    const linkText = match[2];
    if (!seen.has(url)) {
      seen.add(url);
      try {
        const domain = new URL(url).hostname;
        links.push({ url, text: linkText, type: 'html', domain });
      } catch {
        links.push({ url, text: linkText, type: 'html' });
      }
    }
  }

  return links;
}

export function groupByDomain(links: ExtractedLink[]): Map<string, ExtractedLink[]> {
  const groups = new Map<string, ExtractedLink[]>();
  for (const link of links) {
    const domain = link.domain || 'other';
    if (!groups.has(domain)) groups.set(domain, []);
    groups.get(domain)!.push(link);
  }
  return groups;
}

export function deduplicateByUrl(links: ExtractedLink[]): ExtractedLink[] {
  const seen = new Set<string>();
  return links.filter(l => {
    if (seen.has(l.url)) return false;
    seen.add(l.url);
    return true;
  });
}