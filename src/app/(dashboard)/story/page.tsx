import { redirect } from "next/navigation";

/** Stories are listed on the Play page. */
export default function StoriesPage() {
  redirect("/play#stories");
}
