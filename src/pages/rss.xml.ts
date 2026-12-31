import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { site } from "../site.config";
import { getPosts } from "../utils/content";

export async function GET(context: APIContext) {
  const posts = await getPosts();

  return rss({
    title: site.title,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map(({ title, description, publishedAt, href }) => ({
      title,
      description,
      pubDate: publishedAt,
      link: href,
    })),
  });
}
