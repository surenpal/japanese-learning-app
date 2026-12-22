import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** The signed-in learner's id, or the login page. */
export async function requireUserId(): Promise<string> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/login");
  return id;
}
