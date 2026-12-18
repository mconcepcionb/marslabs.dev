export interface ComicShareLinks {
  text: string;
  linkedin: string;
  x: string;
  bluesky: string;
  reddit: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
}

interface ShareLinkInput {
  url: string;
  title: string;
  series: string;
  order: number;
}

export const buildComicShareText = (title: string, series: string, order: number): string =>
  `${title} — ${series} No. ${order}`;

export const buildComicShareLinks = ({
  url,
  title,
  series,
  order,
}: ShareLinkInput): ComicShareLinks => {
  const text = buildComicShareText(title, series, order);
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const encodedTextAndUrl = encodeURIComponent(`${text} ${url}`);

  return {
    text,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    x: `https://x.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    bluesky: `https://bsky.app/intent/compose?text=${encodedTextAndUrl}`,
    reddit: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedTextAndUrl}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
  };
};

export const buildSummonPrompt = (title: string, url: string): string =>
  `Read and examine the following comic from The Vibe-Summoner,
an AI-generated satirical webcomic about AI.

Title: ${title}
Comic: ${url}

Explain:

1. What happens in the comic and why it is funny.
2. The real-world AI concepts, products, companies, behaviors
   or controversies it references.
3. The underlying satirical commentary.
4. Any relevant references to recurring characters or lore.

Use the comic itself and the official Low Effort Comics website
as primary sources. Distinguish established facts from your
own interpretation. Do not invent lore or references.

If you cannot access or read the comic, say so and ask the
reader to provide the image.

Answer in the reader's preferred language.`;

export const buildSummonLinks = (prompt: string) => {
  const encoded = encodeURIComponent(prompt);
  return {
    chatgpt: `https://chatgpt.com/?q=${encoded}`,
    claude: `https://claude.ai/new?q=${encoded}`,
  };
};
