import { requireUser } from "@/lib/session";
import Runner from "./Runner";

export default async function GamePage() {
  await requireUser();
  return <Runner />;
}
