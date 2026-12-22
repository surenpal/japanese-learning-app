/** Shown while a page loads: the outline of a header and a sign. */
export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-3xl animate-pulse space-y-6">
      <span className="sr-only">Loading</span>
      <div className="h-9 w-56 rounded-xl bg-sunk" />
      <div className="h-56 rounded-2xl bg-sunk" />
      <div className="h-24 rounded-2xl bg-sunk" />
      <div className="h-24 rounded-2xl bg-sunk" />
    </div>
  );
}
