import { requireUser } from "@/lib/session";
import Result from "./Result";

export default async function ResultPage() {
  await requireUser();
  return <Result />;
}
