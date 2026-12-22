"use client";
import DashboardError from "./(dashboard)/error";

export default function RootError(props: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return <main className="flex min-h-dvh items-center px-4"><DashboardError {...props} /></main>;
}
