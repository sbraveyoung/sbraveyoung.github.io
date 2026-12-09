import test from "node:test";
import assert from "node:assert/strict";
import { estimateReadingTime } from "../src/utils/readingTime.js";

test("estimateReadingTime returns minimum 1 minute for empty or short content", () => {
  assert.deepEqual(estimateReadingTime(""), { minutes: 1, wordCount: 0 });
  assert.equal(estimateReadingTime("一段简短的中文测试").minutes, 1);
});

test("estimateReadingTime estimates CJK long-form articles accurately", () => {
  const cjk2000 = "中文测试文章内容".repeat(250); // 2000 CJK chars -> ~5 minutes
  const result = estimateReadingTime(cjk2000);
  assert.equal(result.minutes, 5);
  assert.equal(result.wordCount, 2000);
});

test("estimateReadingTime strips markdown image embeds from word count", () => {
  const text = "![[git-flow.png]] ![alt](/image/foo.png) hello world";
  const result = estimateReadingTime(text);
  assert.equal(result.wordCount, 2); // hello + world
  assert.equal(result.minutes, 1);
});
