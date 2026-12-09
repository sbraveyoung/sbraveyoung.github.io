import test from "node:test";
import assert from "node:assert/strict";
import { selectHomepagePosts } from "../src/utils/selectHomepagePosts.js";

test("selectHomepagePosts caps consecutive multi-part series posts on homepage", () => {
  const posts = [
    { id: "p1", group: "" },
    { id: "ai-10", group: "AI入门到精通系列" },
    { id: "ai-09", group: "AI入门到精通系列" },
    { id: "ai-08", group: "AI入门到精通系列" },
    { id: "ai-07", group: "AI入门到精通系列" },
    { id: "git", group: "" },
    { id: "av-1", group: "音视频系列" },
    { id: "av-2", group: "音视频系列" },
    { id: "av-3", group: "音视频系列" },
    { id: "offer-1", group: "剑指offer系列" },
  ];

  const picked = selectHomepagePosts(posts, p => p.group, 6, 2);
  assert.deepEqual(
    picked.map(p => p.id),
    ["p1", "ai-10", "ai-09", "git", "av-1", "av-2"]
  );
});

test("selectHomepagePosts backfills from overflow when fewer diverse posts exist", () => {
  const posts = [
    { id: "ai-1", group: "AI" },
    { id: "ai-2", group: "AI" },
    { id: "ai-3", group: "AI" },
  ];
  const picked = selectHomepagePosts(posts, p => p.group, 3, 1);
  assert.deepEqual(
    picked.map(p => p.id),
    ["ai-1", "ai-2", "ai-3"]
  );
});
