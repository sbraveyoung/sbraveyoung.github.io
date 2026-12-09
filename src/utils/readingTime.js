/**
 * Deterministic reading time estimator for mixed Chinese/English Markdown.
 * Rates: 400 CJK characters/min, 200 Latin words/min, minimum 1 minute.
 * @param {string | undefined} body
 * @returns {{ minutes: number; wordCount: number }}
 */
export function estimateReadingTime(body) {
  if (!body) return { minutes: 1, wordCount: 0 };

  const withoutCode = body.replace(/```[\s\S]*?```/g, " ");
  const codeBlocks = body.match(/```[\s\S]*?```/g) ?? [];
  const codeLines = codeBlocks.reduce(
    (sum, blk) => sum + blk.split("\n").length,
    0
  );

  const plain = withoutCode
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/!\[\[[^\]]+\]\]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ");

  const cjkMatches = plain.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const latinMatches = plain
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ")
    .match(/[A-Za-z0-9_]+/g);
  const latinCount = latinMatches ? latinMatches.length : 0;

  const totalUnits = cjkCount + latinCount;
  const rawMinutes = cjkCount / 400 + latinCount / 200 + codeLines / 45;
  return {
    minutes: Math.max(1, Math.round(rawMinutes)),
    wordCount: totalUnits,
  };
}
