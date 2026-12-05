import { copyDefaults, listDefaults, mediaDefaults } from "../config/editorial.js";
import { studioMedia } from "../config/editorial.js";
import { z } from "zod";

const text = (max = 5000) => z.string().max(max).default("");

const urlOrEmpty = z
  .union([z.string().max(2048).url(), z.literal("")])
  .default("");

const iconName = z.string().max(80).regex(/^[a-z0-9-]*$/);

const itemId = z
  .string()
  .regex(/^[a-f\d]{24}$/i)
  .optional();

const itemMeta = {
  _id: itemId,
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
};

const assetSchema = z
  .object({
    publicId: text(500),
    assetId: text(200),
    secureUrl: z.union([urlOrEmpty, z.enum(studioMedia.map(asset => asset.secureUrl))]),
    resourceType: z.enum(["image", "video", "raw"]).default("image"),
    format: text(30),
    alt: text(500),
    bytes: z.number().int().nonnegative().nullable().default(null),
    width: z.number().int().positive().nullable().default(null),
    height: z.number().int().positive().nullable().default(null),
  })
  .default({});

const projectSchema = z.object({
  ...itemMeta,
  title: z.string().trim().min(1).max(200),
  category: text(100),
  description: text(10000),
  year: text(20),
  cover: assetSchema,
  gallery: z.array(assetSchema).max(30).default([]),
  projectUrl: urlOrEmpty,
  summary: text(500),
  client: text(200),
  role: text(200),
  tools: text(300),
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
});

const filmSchema = z.object({
  ...itemMeta,
  title: z.string().trim().min(1).max(200),
  role: text(200),
  description: text(10000),
  year: text(20),
  video: assetSchema,
  poster: assetSchema,
  summary: text(500),
  duration: text(50),
  tools: text(300),
  watchUrl: urlOrEmpty,
  gallery: z.array(assetSchema).max(30).default([]),
  order: z.number().int().default(0),
});

const processSchema = z.object({
  ...itemMeta,
  title: z.string().trim().min(1).max(200),
  description: text(5000),
  order: z.number().int().default(0),
});

const experienceSchema = z.object({
  ...itemMeta,
  company: z.string().trim().min(1).max(200),
  position: text(200),
  location: text(200),
  startDate: text(50),
  endDate: text(50),
  description: text(5000),
  order: z.number().int().default(0),
});

const skillSchema = z.object({
  ...itemMeta,
  name: z.string().trim().min(1).max(100),
  category: text(100),
  level: text(100),
  order: z.number().int().default(0),
});

const chapterImage = assetSchema.removeDefault().refine(asset => asset.resourceType === "image").prefault({});
const editorialSchema = z.object({
  serviceIcons: z.array(iconName).max(100).optional(),
  awards: z.array(z.object({ title: text(200), label: text(200), description: text(2000), image: chapterImage })).max(100).optional(),
  focusItems: z.array(z.object({ title: text(100), icon: iconName.default("book"), image: chapterImage })).max(100).optional(),
  ...Object.fromEntries(Object.entries(copyDefaults).map(([key, value]) => [key, z.string().max(2000).default(value)])),
  ...Object.fromEntries(Object.entries(listDefaults).map(([key, value]) => [key, z.array(z.string().trim().min(1).max(100)).max(100).refine(items => key !== "categories" || new Set(items).size === items.length, "Use a unique name for each category").default(value)])),
  ...Object.fromEntries(Object.entries(mediaDefaults).map(([key, value]) => [key, assetSchema.removeDefault().refine(asset => asset.resourceType === "image").prefault(value)]))
});
export const portfolioContentSchema = z.object({
  sectionOrder: z.array(z.enum(["hero","about","projects","films","process","skills","experience","education","achievements","contact"]))
    .max(10).refine(rows=>new Set(rows).size===rows.length,"Duplicate section").optional(),
  editorial: editorialSchema.prefault({}),
  profile: z
    .object({
      name: text(200),
      role: text(200),
      introduction: text(5000),
      cv: assetSchema,
      cvUrl: urlOrEmpty,
    })
    .default({}),

  appearance: z
    .object({
      ink: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#24251D"),
      cream: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#E8D7C5"),
      olive: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#737660"),
      clay: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#B58D70"),
    })
    .default({}),

  sections: z
    .object({
      header: z.boolean().default(true),
      hero: z.boolean().default(true),
      skills: z.boolean().default(true),
      about: z.boolean().default(true),
      projects: z.boolean().default(true),
      films: z.boolean().default(true),
      process: z.boolean().default(true),
      experience: z.boolean().default(true),
      education: z.boolean().default(true),
      achievements: z.boolean().default(true),
      contact: z.boolean().default(true),
    })
    .default({}),

  about: z
    .object({
      heading: text(300),
      description: text(10000),
    })
    .default({}),

  projects: z.array(projectSchema).max(100).default([]),
  films: z.array(filmSchema).max(100).default([]),
  process: z.array(processSchema).max(50).default([]),
  experience: z.array(experienceSchema).max(100).default([]),
  skills: z.array(skillSchema).max(100).default([]),

  contact: z
    .object({
      heading: text(300),
      description: text(5000),
      email: z.union([z.string().email(), z.literal("")]).default(""),
      location: text(200),
      phone:z.string().max(40).regex(/^(?:$|[+()0-9 .-]*[0-9][+()0-9 .-]*)$/).default(""),
      socialLinks:z.array(z.object({platform:text(80),label:text(100),icon:iconName.optional(),visible:z.boolean().default(true),
        url:z.union([z.string().url().max(2048).regex(/^https?:\/\//i),z.literal("")]),image:chapterImage})).max(100).optional(),
      behance: urlOrEmpty,
      youtube: urlOrEmpty,
      linkedin: urlOrEmpty,
      instagram: urlOrEmpty,
    })
    .default({}),
});

export const saveDraftSchema = z.object({
  expectedVersion: z.number().int().nonnegative(),
  content: portfolioContentSchema,
});

export const publishSchema = z.object({
  expectedDraftVersion: z.number().int().nonnegative(),
});
