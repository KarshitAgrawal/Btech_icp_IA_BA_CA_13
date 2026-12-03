import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyPage, publishIssue, mediaIssue, countIssue, themes } from "../shared/rules.js";
import { samples } from "../shared/samples.js";
test("drafts start incomplete and do not share arrays", () => {
  const a = emptyPage();
  a.messages.push("Hi");
  assert.equal(emptyPage().messages.length, 1);
  assert.ok(publishIssue(a));
});
test("three publishable samples cover all themes, birthdays, anniversaries and all languages", () => {
  assert.equal(new Set(samples.map(s => s.theme.templateId)).size, themes.length);
  assert.equal(new Set(samples.map(s => s.language)).size, 3);
  for (const s of samples) {
    assert.equal(publishIssue(s), "");
    assert.ok(readFileSync("public" + s.media[0].url).length > 1000);
  }
  assert.ok(samples.some(p => p.occasion === "ANNIVERSARY"));
});
test("required content is checked independently", () => {
  for (const patch of [{
    recipient: {
      name: "  "
    }
  }, {
    messages: []
  }, {
    messages: ["OK", " "]
  }, {
    media: [{
      type: "video"
    }]
  }, {
    theme: {
      templateId: "missing"
    }
  }, {
    occasion: "CUSTOM",
    customOccasionLabel: ""
  }]) assert.ok(publishIssue({
    ...samples[0],
    ...patch
  }));
});
test("upload bounds include exact limits", () => {
  const mb = 1024 ** 2;
  assert.equal(mediaIssue("image", 8 * mb), "");
  assert.ok(mediaIssue("image", 8 * mb + 1));
  assert.equal(mediaIssue("video", 50 * mb, 60), "");
  assert.ok(mediaIssue("video", 50 * mb + 1, 60));
  assert.ok(mediaIssue("video", 1, 60.01));
  assert.ok(mediaIssue("pdf", 100));
});
test("media counts are per type", () => {
  const imgs = Array(15).fill({
      type: "image"
    }),
    vids = Array(2).fill({
      type: "video"
    });
  assert.equal(countIssue([...imgs, ...vids]), "");
  assert.ok(countIssue([...imgs, imgs[0]]));
  assert.ok(countIssue([...vids, vids[0]]));
});
test("all three dictionaries cover the same user-facing keys", () => {
  const dictionaries = ["en", "hi", "hinglish"].map(l => JSON.parse(readFileSync("locales/" + l + ".json", "utf8")));
  for (const d of dictionaries) {
    assert.deepEqual(Object.keys(d), Object.keys(dictionaries[0]));
    assert.ok(Object.values(d).every(Boolean));
  }
  assert.match(dictionaries[1].birthday, /[\u0900-\u097f]/);
});
