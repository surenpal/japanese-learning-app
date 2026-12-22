import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** The signed-in learner's id, or null on pages that are also open without an account. */
export async function getUserId(): Promise<string | null> {
  return (await auth())?.user?.id ?? null;
}

/** The signed-in learner's id, or the login page. */
export async function requireUserId(): Promise<string> {
  const id = await getUserId();
  if (!id) redirect("/login");
  return id;
}
