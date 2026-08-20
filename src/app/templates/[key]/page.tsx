import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvitationRenderer } from "@/components/invitation/invitation-renderer";
import { buttonVariants } from "@/components/ui/button";
import { INVITATION_FONTS_HREF } from "@/lib/constants";
import { getTemplateByKey } from "@/lib/templates/catalog";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}): Promise<Metadata> {
  const { key } = await params;
  const template = getTemplateByKey(key);
  if (!template) return { title: "Template" };
  return {
    title: `${template.name} preview`,
    description: template.description,
    openGraph: { images: [template.previewUrl] },
  };
}

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  const template = getTemplateByKey(key);
  if (!template) notFound();

  return (
    <>
      <link rel="stylesheet" href={INVITATION_FONTS_HREF} />
      <div className="sticky top-0 z-40 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur">
        <div>
          <p className="text-sm text-muted-foreground">Template preview</p>
          <h1 className="text-lg">{template.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/templates" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            Back
          </Link>
          <Link href={`/events/new?template=${template.id}`} className={cn(buttonVariants({ size: "sm" }))}>
            Use template
          </Link>
        </div>
      </div>
      <div className="mx-auto max-w-3xl shadow-2xl">
        <InvitationRenderer config={template.configuration} branded />
      </div>
    </>
  );
}
