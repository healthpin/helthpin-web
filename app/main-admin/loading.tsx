export default function MainAdminLoading() {
  return (
    <div role="status" className="animate-pulse space-y-6">
      <div className="h-9 w-60 rounded-xl bg-line/60" />
      <div className="h-32 rounded-2xl border border-line bg-surface" />
      <div className="h-72 rounded-2xl border border-line bg-surface" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
