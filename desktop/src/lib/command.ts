/**
 * A command as the Tools page takes it, typed on one line, and as the core keeps it, a list of words
 * (app/lib/desktop/tools.ts): words are separated by spaces, and a word with spaces in it is written
 * in double or single quotes. A backslash is an ordinary character, so a Windows path is typed as
 * it is. No shell reads the words: `$HOME`, `~` and `*` reach the program as typed.
 */
export function splitCommand(line: string): { words: string[] } | { problem: string } {
  const words: string[] = [];
  let word: string | undefined;
  let quote: '"' | "'" | undefined;
  for (const char of line) {
    if (quote) {
      if (char === quote) quote = undefined;
      else word += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      word ??= '';
    } else if (/\s/.test(char)) {
      if (word !== undefined) words.push(word);
      word = undefined;
    } else {
      word = (word ?? '') + char;
    }
  }
  if (quote) return { problem: `A ${quote === '"' ? 'double' : 'single'} quote is not closed` };
  if (word !== undefined) words.push(word);
  return { words };
}

/** The words as one line again, a word quoted when it has a space or a quote in it, for showing a command. */
export function joinCommand(words: readonly string[]): string {
  return words
    .map((word) => {
      if (word !== '' && !/[\s"']/.test(word)) return word;
      return word.includes('"') ? `'${word}'` : `"${word}"`;
    })
    .join(' ');
}
