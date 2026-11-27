import test from "node:test";
import assert from "node:assert/strict";
import { withEditorial, mediaDefaults } from "../src/config/editorial.js";
import { defaultPortfolioContent } from "../src/config/portfolioDefaults.js";
import { portfolioContentSchema } from "../src/validators/portfolio.validator.js";
import Portfolio from "../src/models/portfolio.js";

test("Stage 13 category labels survive the first read and save", async () => {
  const legacy = {
    ...defaultPortfolioContent,
    projects: [{ title: "Packaging", category: "Print" }],
  };
  delete legacy.editorial;
  const draft = portfolioContentSchema.parse(withEditorial(legacy));
  assert.ok(draft.editorial.categories.includes("Print"));
  assert.equal(
    draft.editorial.heroImage.secureUrl,
    mediaDefaults.heroImage.secureUrl,
  );
  const model = new Portfolio({ draft });
  await model.validate();
  assert.deepEqual(
    model.toObject().draft.editorial.categories,
    draft.editorial.categories,
  );
});

test("deliberately cleared media, text, categories and visibility round trip", async () => {
  const raw = withEditorial(defaultPortfolioContent);
  Object.assign(raw.editorial, { categories: [], heroImage: {}, mark: "" });
  raw.sections = { ...raw.sections, header: false };
  const draft = portfolioContentSchema.parse(raw);
  const model = new Portfolio({ draft });
  await model.validate();
  const read = withEditorial(model.toObject().draft);
  assert.equal(read.sections.header, false);
  assert.equal(read.editorial.mark, "");
  assert.equal(read.editorial.heroImage.secureUrl, "");
  assert.deepEqual(read.editorial.categories, []);
});

test("invalid image paths, videos in image slots and duplicate filters are rejected", () => {
  for (const patch of [
    { heroImage: { secureUrl: "/unknown.webp" } },
    { heroImage: { resourceType: "video" } },
    { categories: ["Design", "Design"] },
  ]) {
    const raw = withEditorial(defaultPortfolioContent);
    Object.assign(raw.editorial, patch);
    assert.equal(portfolioContentSchema.safeParse(raw).success, false);
  }
});
