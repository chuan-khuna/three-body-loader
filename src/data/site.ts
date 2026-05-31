/**
 * Central site + registry configuration for the Astro showcase.
 *
 * This is the single source of truth for site metadata (title, description) and
 * the shadcn registry namespace / hosting URL. Astro pages and layouts read from
 * here instead of hardcoding strings.
 *
 * The generated `public/r/*.json` and the root `registry.json` are static files
 * and cannot import this module, so the `homepage` there must be kept in sync
 * with `site.url` by hand when the deploy domain is finalized.
 */

export interface RegistryConfig {
  /** Namespace users type, e.g. `@altr/broucke-a12`. Matches the git author. */
  namespace: string;
  /**
   * URL template the consumer adds to their `components.json` `registries` map.
   * `{name}` is substituted by the shadcn CLI with the item id.
   */
  url: string;
}

export interface SiteConfig {
  /** Package / project name. */
  name: string;
  /** Browser title and primary heading. */
  title: string;
  /** One-line description used for the tagline and meta description. */
  description: string;
  /**
   * Canonical deploy origin (no trailing slash). Also used as the registry
   * `homepage`. TODO: confirm the production domain — placeholder for now.
   */
  url: string;
  /** Default document language. */
  locale: string;
  registry: RegistryConfig;
}

const url = "https://three-body-loader.pages.dev";

export const site: SiteConfig = {
  name: "three-body-loader",
  title: "three-body-loader",
  description:
    "Loading animations from periodic solutions of the three-body problem",
  url,
  locale: "en",
  registry: {
    namespace: "@altr",
    url: `${url}/r/{name}.json`,
  },
} as const;

export default site;
