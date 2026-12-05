import { requireUser } from "@/lib/session";
import Chat from "./Chat";

export default async function LearnPage() {
  const user = await requireUser();
  return <Chat firstName={user.name?.split(" ")[0] ?? "there"} />;
}
