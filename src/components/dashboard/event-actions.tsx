"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { deleteEvent, duplicateEvent, unpublishEvent } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteUrl } from "@/lib/supabase/env";

export function ShareDialog({
  open,
  onOpenChange,
  slug,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  title: string;
}) {
  const url = `${siteUrl()}/invite/${slug}`;
  const [qr, setQr] = useState<string>("");

  async function ensureQr() {
    if (qr) return qr;
    const data = await QRCode.toDataURL(url, { width: 480, margin: 1 });
    setQr(data);
    return data;
  }

  async function copy() {
    await navigator.clipboard.writeText(url);
    toast.success("Invitation link copied.");
  }

  async function downloadQr() {
    const data = await ensureQr();
    const link = document.createElement("a");
    link.href = data;
    link.download = `${slug}-qr.png`;
    link.click();
  }

  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(`You're invited: ${title}`);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share invitation</DialogTitle>
        </DialogHeader>
        <p className="break-all text-sm text-muted-foreground">{url}</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={copy}>
            Copy link
          </Button>
          <Button size="sm" variant="outline" onClick={downloadQr}>
            Download QR
          </Button>
          <Button size="sm" variant="outline" render={<a href={`mailto:?subject=${text}&body=${encoded}`} />}>
            Email
          </Button>
          <Button size="sm" variant="outline" render={<a href={`sms:?&body=${text}%20${encoded}`} />}>
            SMS
          </Button>
          <Button
            size="sm"
            variant="outline"
            render={<a href={`https://wa.me/?text=${text}%20${encoded}`} target="_blank" rel="noreferrer" />}
          >
            WhatsApp
          </Button>
          <Button
            size="sm"
            variant="outline"
            render={
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            Facebook
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function EventActions({
  eventId,
  slug,
  title,
  status,
}: {
  eventId: string;
  slug: string | null;
  title: string;
  status: string;
}) {
  const router = useRouter();
  const [shareOpen, setShareOpen] = useState(false);

  async function onDuplicate() {
    const result = await duplicateEvent(eventId);
    if (result.error) return toast.error(result.error);
    toast.success("Event duplicated.");
    router.push(`/events/${result.id}/edit`);
  }

  async function onUnpublish() {
    const result = await unpublishEvent(eventId);
    if (result.error) return toast.error(result.error);
    toast.success("Invitation unpublished.");
    router.refresh();
  }

  async function onDelete() {
    if (!window.confirm("Delete this event? This cannot be undone.")) return;
    const result = await deleteEvent(eventId);
    if (result.error) return toast.error(result.error);
    toast.success("Event deleted.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => router.push(`/events/${eventId}/edit`)}>
        Edit
      </Button>
      {slug ? (
        <Button size="sm" variant="outline" render={<a href={`/invite/${slug}`} target="_blank" />}>
          Preview
        </Button>
      ) : null}
      <Button size="sm" variant="outline" onClick={() => router.push(`/events/${eventId}/guests`)}>
        Guests
      </Button>
      <Button size="sm" variant="outline" onClick={() => router.push(`/events/${eventId}/analytics`)}>
        Analytics
      </Button>
      <Button size="sm" variant="outline" onClick={() => (slug ? setShareOpen(true) : toast.error("Publish first to share."))}>
        Share
      </Button>
      <Button size="sm" variant="outline" onClick={onDuplicate}>
        Duplicate
      </Button>
      {status === "published" ? (
        <Button size="sm" variant="outline" onClick={onUnpublish}>
          Unpublish
        </Button>
      ) : null}
      <Button size="sm" variant="destructive" onClick={onDelete}>
        Delete
      </Button>
      {slug ? (
        <ShareDialog open={shareOpen} onOpenChange={setShareOpen} slug={slug} title={title} />
      ) : null}
    </div>
  );
}
