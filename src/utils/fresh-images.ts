import type { AstroIntegration } from "astro";

// astro dev lets browsers keep /_image responses for a year under a URL that ignores file changes.
export const freshImages = (): AstroIntegration => ({
  name: "fresh-images",
  hooks: {
    "astro:server:setup": ({ server }) => {
      server.middlewares.use("/_image", (_request, response, next) => {
        const writeHead = response.writeHead.bind(response) as (...args: unknown[]) => typeof response;
        response.writeHead = (...args: unknown[]) => {
          response.setHeader("Cache-Control", "no-store");
          const headers = args.at(-1);
          if (headers && typeof headers === "object")
            for (const name of Object.keys(headers))
              if (name.toLowerCase() === "cache-control") delete (headers as Record<string, unknown>)[name];
          return writeHead(...args);
        };
        next();
      });
    },
  },
});
