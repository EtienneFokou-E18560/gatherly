import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <main className="px-6 py-24">
      <EmptyState
        title="Page not found"
        description="That link may be incorrect, or the invitation may have been unpublished."
        actionHref="/"
        actionLabel="Back to Gatherly"
      />
    </main>
  );
}
