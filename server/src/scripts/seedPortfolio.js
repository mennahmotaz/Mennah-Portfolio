import mongoose from "mongoose";

import { connectDatabase } from "../config/database.js";
import Portfolio from "../models/portfolio.js";
import { defaultPortfolioContent } from "../config/portfolioDefaults.js";
import { sampleContent } from "../config/sampleContent.js";

// `npm run seed:sample` fills a brand-new portfolio with the demo content from the design.
const initial = process.argv.includes("--sample") ? sampleContent : defaultPortfolioContent;

const seedPortfolio = async () => {
  await connectDatabase();

  const result = await Portfolio.updateOne(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        draft: initial,
        published: initial,
        draftVersion: 0,
        publishedVersion: 0,
        publishedAt: null,
      },
    },
    {
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  if (result.upsertedCount > 0) {
    console.log("Portfolio document created successfully.");
  } else {
    console.log("Portfolio document already exists. No changes made.");
  }
};

seedPortfolio()
  .catch((error) => {
    console.error("Portfolio seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
