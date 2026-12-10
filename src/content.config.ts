import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro:schema";

const schema = z.object({
  title: z.string(),
  category: z.string(),
  author: z.string(),
  displayDate: z.coerce.date(),
  pubDate: z.coerce.date(),
  tags: z.string(),
  draft: z.boolean().default(false),
}).transform((data) => ({
  ...data,
  title: data.category === "update" ? `[UPDATE] ${data.title}` : data.title,
}));

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
    schema,
  }),
};
