export const RESERVED = new Set([
  "login","signup","sign-up","dashboard","api","admin","logout","register",
  "settings","account","new","edit","delete","preview","about","contact",
  "privacy","terms","help","support","pagelink","www","app","static",
  "favicon.ico","robots.txt","sitemap.xml","_next","health","me","sites",
]);

export function validateSlug(slug) {
  if (!slug || typeof slug !== "string") return "Link name is required.";
  const s = slug.trim().toLowerCase();
  if (s.length < 3 || s.length > 40) return "Link name must be 3 to 40 characters.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))
    return "Use only lowercase letters, numbers and single hyphens. No spaces.";
  if (RESERVED.has(s)) return "That link name is reserved. Choose another.";
  return null;
}

const A = ["bright","happy","golden","swift","royal","fresh","prime","smart","grand","sunny","urban","velvet","crystal","modern","elite","nova"];
const B = ["salon","studio","shop","store","clinic","cafe","hub","point","house","corner","zone","works","space","mart","care","style"];

export function generateSlug() {
  const a = A[Math.floor(Math.random() * A.length)];
  const b = B[Math.floor(Math.random() * B.length)];
  const n = Math.floor(10 + Math.random() * 90);
  return `${a}-${b}-${n}`;
}

export function slugifyTitle(title) {
  return (title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
