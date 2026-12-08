import test from "node:test";
import assert from "node:assert/strict";
import { remarkObsidian } from "../src/utils/remarkObsidian.js";

test("remarkObsidian converts ![[img.png]] embeds into /image/ image nodes", () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [{ type: "text", value: "Before ![[git-flow.png]] after" }],
      },
    ],
  };
  remarkObsidian()(tree);
  assert.deepEqual(tree.children[0].children, [
    { type: "text", value: "Before " },
    { type: "image", url: "/image/git-flow.png", title: null, alt: "git-flow" },
    { type: "text", value: " after" },
  ]);
});

test("remarkObsidian handles custom alt, width hint, and resource/image paths", () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            value:
              "![[resource/image/demo pic.png|架构示意图]] and ![[shot.jpg|600]]",
          },
        ],
      },
      {
        type: "paragraph",
        children: [
          {
            type: "image",
            url: "../../resource/image/diagram.svg",
            alt: "diagram",
          },
        ],
      },
    ],
  };
  remarkObsidian()(tree);
  assert.deepEqual(tree.children[0].children, [
    {
      type: "image",
      url: "/image/demo%20pic.png",
      title: null,
      alt: "架构示意图",
    },
    { type: "text", value: " and " },
    { type: "image", url: "/image/shot.jpg", title: null, alt: "shot" },
  ]);
  assert.equal(tree.children[1].children[0].url, "/image/diagram.svg");
});

test("remarkObsidian ignores code blocks, inline code, and non-image wikilinks", () => {
  const tree = {
    type: "root",
    children: [
      { type: "code", value: "![[ignored.png]]" },
      {
        type: "paragraph",
        children: [
          { type: "inlineCode", value: "![[inline.png]]" },
          { type: "text", value: " [[ ${ret} ]] [[双向链接]]" },
        ],
      },
    ],
  };
  remarkObsidian()(tree);
  assert.equal(tree.children[0].value, "![[ignored.png]]");
  assert.equal(tree.children[1].children[0].value, "![[inline.png]]");
  assert.equal(tree.children[1].children[1].value, " [[ ${ret} ]] [[双向链接]]");
});
