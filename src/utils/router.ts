export type AppRoute =
  | { type: "home" }
  | { type: "category"; slug: string; subcategory?: string }
  | { type: "product"; productId: string }
  | { type: "products" }
  | { type: "offers" }
  | { type: "search"; query: string }
  | { type: "catalogs" }
  | { type: "track" }
  | { type: "admin" };

export type NavRoute = Exclude<AppRoute, { type: "admin" }>;

function safeDecode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export function parseHash(rawHash: string): AppRoute {
  const hash = (rawHash || "").trim();
  if (!hash || hash === "#" || hash === "#/") {
    return { type: "home" };
  }
  if (hash === "#admin" || hash === "#/admin") {
    return { type: "admin" };
  }
  // Backwards compatibility with previously shared WhatsApp links (#product-<id>)
  if (hash.startsWith("#product-")) {
    const pid = safeDecode(hash.slice("#product-".length));
    return pid ? { type: "product", productId: pid } : { type: "home" };
  }

  const normalized = hash.startsWith("#/")
    ? hash.slice(2)
    : hash.startsWith("#")
    ? hash.slice(1)
    : hash;

  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return { type: "home" };

  const [head, arg1, ...rest] = segments;

  if (head === "product" && arg1) {
    return { type: "product", productId: safeDecode([arg1, ...rest].join("/")) };
  }
  if (head === "category" && arg1) {
    const slug = safeDecode(arg1);
    const subcategory = rest.length > 0 ? safeDecode(rest.join("/")) : undefined;
    return { type: "category", slug, subcategory };
  }
  if (head === "products") return { type: "products" };
  if (head === "offers") return { type: "offers" };
  if (head === "search") {
    const query = safeDecode([arg1, ...rest].filter(Boolean).join("/"));
    return { type: "search", query };
  }
  if (head === "catalogs") return { type: "catalogs" };
  if (head === "track") return { type: "track" };

  return { type: "home" };
}

export function formatRouteHash(route: NavRoute): string {
  switch (route.type) {
    case "home":
      return "#/";
    case "category": {
      const base = `#/category/${encodeURIComponent(route.slug)}`;
      return route.subcategory
        ? `${base}/${encodeURIComponent(route.subcategory)}`
        : base;
    }
    case "product":
      return `#/product/${encodeURIComponent(route.productId)}`;
    case "products":
      return "#/products";
    case "offers":
      return "#/offers";
    case "search":
      return route.query.trim()
        ? `#/search/${encodeURIComponent(route.query.trim())}`
        : "#/products";
    case "catalogs":
      return "#/catalogs";
    case "track":
      return "#/track";
  }
}

export function pushRoute(route: NavRoute, replace = false): void {
  if (typeof window === "undefined") return;
  const targetHash = formatRouteHash(route);
  const fullUrl = `${window.location.pathname}${window.location.search}${targetHash}`;
  if (replace || window.location.hash === targetHash) {
    window.history.replaceState({ route }, "", fullUrl);
  } else {
    window.history.pushState({ route }, "", fullUrl);
  }
}

export function buildProductUrl(productId: string): string {
  const hash = formatRouteHash({ type: "product", productId });
  if (typeof window !== "undefined") {
    return `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`;
  }
  return `https://aboody16.github.io/zawaya-furniture/${hash}`;
}
