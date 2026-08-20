import { createClient } from "@supabase/supabase-js";
import { TEMPLATES } from "../src/lib/templates/catalog";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRole) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRole, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const rows = TEMPLATES.map((template) => ({
    id: template.id,
    name: template.name,
    category: template.category,
    description: template.description,
    preview_url: template.previewUrl,
    tags: template.tags,
    is_premium: template.isPremium,
    is_active: true,
    configuration: template.configuration,
    theme: template.configuration.theme,
  }));

  const { error } = await supabase.from("templates").upsert(rows, {
    onConflict: "id",
  });

  if (error) {
    console.error(error);
    process.exit(1);
  }

  console.log(`Seeded ${rows.length} templates.`);
}

main();
