import { copyDefaults, listDefaults, mediaDefaults } from "../config/editorial.js";
import mongoose from "mongoose";

const { Schema } = mongoose;

/* =========================================
   MEDIA ASSET
   Cloudinary references only
========================================= */

const assetSchema = new Schema(
  {
    publicId: {
      type: String,
      trim: true,
      default: "",
    },
    assetId: {
      type: String,
      trim: true,
      default: "",
    },
    secureUrl: {
      type: String,
      trim: true,
      default: "",
    },
    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      default: "image",
    },
    format: {
      type: String,
      default: "",
    },
    alt: {
      type: String,
      default: "",
    },
    bytes: {
      type: Number,
      default: null,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
  },
  { _id: false },
);

/* =========================================
   PROFILE
========================================= */

const profileSchema = new Schema(
  {
    name: { type: String, default: "", trim: true },
    role: { type: String, default: "", trim: true },
    introduction: { type: String, default: "" },
    // CV: either an uploaded file (cv) or an external link (cvUrl).
    cv: { type: assetSchema, default: () => ({}) },
    cvUrl: { type: String, default: "" },
  },
  { _id: false },
);

/* =========================================
   APPEARANCE
========================================= */

const appearanceSchema = new Schema(
  {
    ink: { type: String, default: "#24251D" },
    cream: { type: String, default: "#E8D7C5" },
    olive: { type: String, default: "#737660" },
    clay: { type: String, default: "#B58D70" },
  },
  { _id: false },
);

/* =========================================
   SECTION VISIBILITY
========================================= */

const sectionsSchema = new Schema(
  {
    header: { type: Boolean, default: true },
    hero: { type: Boolean, default: true },
    skills: { type: Boolean, default: true },
    about: { type: Boolean, default: true },
    projects: { type: Boolean, default: true },
    films: { type: Boolean, default: true },
    process: { type: Boolean, default: true },
    experience: { type: Boolean, default: true },
    education: { type: Boolean, default: true },
    achievements: { type: Boolean, default: true },
    contact: { type: Boolean, default: true },
  },
  { _id: false },
);

/* =========================================
   ABOUT
========================================= */

const aboutSchema = new Schema(
  {
    heading: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false },
);

/* =========================================
   PROJECTS
========================================= */

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "" },
    description: { type: String, default: "" },
    year: { type: String, default: "" },
    cover: {
      type: assetSchema,
      default: () => ({}),
    },
    gallery: {
      type: [assetSchema],
      default: [],
    },
    projectUrl: { type: String, default: "" },
    summary: { type: String, default: "" },
    client: { type: String, default: "" },
    role: { type: String, default: "" },
    tools: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* =========================================
   FILMS
========================================= */

const filmSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    role: { type: String, default: "" },
    description: { type: String, default: "" },
    year: { type: String, default: "" },
    video: {
      type: assetSchema,
      default: () => ({ resourceType: "video" }),
    },
    poster: {
      type: assetSchema,
      default: () => ({}),
    },
    summary: { type: String, default: "" },
    duration: { type: String, default: "" },
    tools: { type: String, default: "" },
    watchUrl: { type: String, default: "" },
    gallery: {
      type: [assetSchema],
      default: [],
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* =========================================
   PROCESS
========================================= */

const processItemSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* =========================================
   EXPERIENCE
========================================= */

const experienceSchema = new Schema(
  {
    company: { type: String, required: true },
    position: { type: String, default: "" },
    location: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* =========================================
   SKILLS
========================================= */

const skillSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: "" },
    level: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* =========================================
   CONTACT
========================================= */

const socialLinkSchema = new Schema({
  label:String, platform:String, icon:String, url:String, visible:Boolean, image:assetSchema
}, {_id:false});
const contactSchema = new Schema(
  {
    heading: { type: String, default: "" },
    description: { type: String, default: "" },
    email: { type: String, default: "" },
    location: { type: String, default: "" },
    phone: {type:String,default:""},
    socialLinks: {type:[socialLinkSchema],default:undefined},
    behance: { type: String, default: "" },
    youtube: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    instagram: { type: String, default: "" },
  },
  { _id: false },
);

/* =========================================
   PORTFOLIO CONTENT
========================================= */

const awardRow = new Schema({ title: String, label: String, description: String, image: assetSchema }, { _id: false });
const focusRow = new Schema({ title: String, icon: String, image: assetSchema }, { _id: false });
const editorialSchema = new Schema({
  awards: { type: [awardRow], default: undefined },
  serviceIcons: { type: [String], default: undefined },
  focusItems: { type: [focusRow], default: undefined },
  ...Object.fromEntries(Object.entries(copyDefaults).map(([key, value]) => [key, { type: String, default: value }])),
  ...Object.fromEntries(Object.entries(listDefaults).map(([key, value]) => [key, { type: [String], default: () => [...value] }])),
  ...Object.fromEntries(Object.entries(mediaDefaults).map(([key, value]) => [key, { type: assetSchema, default: () => ({ ...value }) }]))
}, { _id: false });

const contentSchema = new Schema(
  {
    sectionOrder: {type:[String],default:undefined},
    editorial: { type: editorialSchema, default: () => ({}) },
    profile: {
      type: profileSchema,
      default: () => ({}),
    },

    appearance: {
      type: appearanceSchema,
      default: () => ({}),
    },

    sections: {
      type: sectionsSchema,
      default: () => ({}),
    },

    about: {
      type: aboutSchema,
      default: () => ({}),
    },

    projects: {
      type: [projectSchema],
      default: [],
    },

    films: {
      type: [filmSchema],
      default: [],
    },

    process: {
      type: [processItemSchema],
      default: [],
    },

    experience: {
      type: [experienceSchema],
      default: [],
    },

    skills: {
      type: [skillSchema],
      default: [],
    },

    contact: {
      type: contactSchema,
      default: () => ({}),
    },
  },
  {
    _id: false,
    strict: "throw",
  },
);

/* =========================================
   PORTFOLIO DOCUMENT
========================================= */

const portfolioSchema = new Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
      immutable: true,
    },

    draft: {
      type: contentSchema,
      default: () => ({}),
    },

    published: {
      type: contentSchema,
      default: () => ({}),
    },

    historyLimit: Number,
    editorLabels: { type: Map, of: String, default: () => ({}) },
    editorLayoutVersion: { type: Number, default: 0 },

    draftVersion: {
      type: Number,
      default: 0,
    },

    publishedVersion: {
      type: Number,
      default: 0,
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    minimize: false,
    optimisticConcurrency: true,
  },
);

const Portfolio = mongoose.model("Portfolio", portfolioSchema);

export default Portfolio;
