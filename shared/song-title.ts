const smallWords = new Set([
  "a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of",
  "on", "or", "so", "the", "to", "up", "via", "with", "yet",
]);
const acronyms = new Set(["AI", "DJ", "EDM", "UK", "USA", "TV"]);

export function formatSongTitle(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  return words.map((word, index) => {
    // Preserve non-ASCII spelling and intentional mixed case such as iPhone.
    if (/[^\x20-\x7e]/.test(word) || /[a-z][A-Z]/.test(word)) return word;
    const core = word.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    if (!core || acronyms.has(core)) return word;
    const lower = word.toLowerCase();
    if (index > 0 && index < words.length - 1 && smallWords.has(core.toLowerCase())) return lower;
    return lower.replace(/[a-z]/, (letter) => letter.toUpperCase());
  }).join(" ");
}
