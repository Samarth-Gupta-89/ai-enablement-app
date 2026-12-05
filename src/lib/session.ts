import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";

/** Use in server pages that need a signed-in user. */
export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/");
  return session.user;
}
