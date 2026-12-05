import { requireUser } from "@/lib/session";
import Quiz from "./Quiz";

export default async function QuizPage() {
  const user = await requireUser();
  return <Quiz firstName={user.name?.split(" ")[0] ?? "there"} />;
}
