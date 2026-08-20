export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function withUniqueSuffix(slug: string) {
  const suffix = Math.random().toString(36).slice(2, 6);
  const base = slug.replace(/-?[a-z0-9]{4}$/, "") || slug;
  return `${base.slice(0, 54)}-${suffix}`;
}
