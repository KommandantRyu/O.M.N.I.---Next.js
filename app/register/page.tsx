/* /register — renders the same auth form in register mode. */
import { redirect } from "next/navigation";

export default function RegisterPage() {
  redirect("/login");
}
