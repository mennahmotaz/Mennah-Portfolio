export const educationCopy = {
  educationTitle: "Education",
  educationLabel: "Education",
  educationRoles: "Learn • Create • Grow",
  educationIntro: "Knowledge is the first step towards a greater impact.",
  educationAction: "Explore My Educational Journey",
  learnerLabel: "About Me",
  learnerHeading: "A Lifelong Learner",
  learnerIntro: "Education has always been a cornerstone of my journey — a space where curiosity turns into skills, and ideas into impact.",
  focusHeading: "My Focus Areas",
  worksHeading: "My Educational Works",
  worksIntro: "Projects, studies, and initiatives that reflect my passion for learning and knowledge.",
  worksAction: "View All Projects",
  educationQuote: "Education is not just about gaining knowledge, but about using it to make a difference.",
};

export const achievementCopy = {
  achievementsTitle: "Achievements",
  achievementPrefix: "My",
  achievementIntro: "A journey of passion, dedication, and continuous growth.",
  awardOneTitle: "Cairo Film Festival",
  awardOneLabel: "Best Short Film",
  awardOneIntro: "A remarkable recognition for my short film at the Cairo International Film Festival.",
  awardTwoTitle: "Arab Media Awards",
  awardTwoLabel: "Creative Excellence Award",
  awardTwoIntro: "Honored for outstanding creativity in media and storytelling.",
  awardThreeTitle: "Global Film Awards",
  awardThreeLabel: "Outstanding Visual Storytelling",
  awardThreeIntro: "Recognized for exceptional visual storytelling and unique perspective.",
  achievementFooter: "Turning Ideas into Impact",
  achievementAction: "Let’s Create Together",
};

// Convert older drafts and published documents on read. An empty array is intentional.
export function chapterCollections(edit) {
  return {
    awards: edit.awards ?? ["awardOne", "awardTwo", "awardThree"].map(key => ({
      title: edit[key + "Title"], label: edit[key + "Label"],
      description: edit[key + "Intro"], image: edit[key + "Image"],
    })).filter(row => row.title),
    focusItems: edit.focusItems ?? edit.focusAreas.map((title, index) => ({
      title, icon: ["book", "bulb", "cap", "people"][index % 4], image: {},
    })),
  };
}
