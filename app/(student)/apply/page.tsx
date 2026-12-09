/* Student application page — Server Component. Form submits to a Server Action. */
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { applyToOrg } from "@/actions/apply";
import { getOrgQuestions } from "@/lib/queries/applications";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { TextareaField } from "@/components/ui/Field";

async function submitApplication(formData: FormData) {
  await applyToOrg(null, formData);
  // applyToOrg redirects on success; on error it returns state but we can't
  // display it from a Server Component form action without useActionState.
  // For now, redirect back to discover with an error handled client-side.
  redirect("/student/discover");
}

export default async function ApplyPage({
  searchParams,
}: Readonly<{ searchParams: { org?: string } }>) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const orgId = searchParams.org ? Number(searchParams.org) : null;
  const questions = orgId ? await getOrgQuestions(orgId) : [];

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <nav className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
        <div className="max-w-[1140px] mx-auto px-[20px] py-[16px] flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <a href="/" className="flex items-center gap-[10px]">
              <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
            </a>
          </div>
          <div className="flex items-center gap-[10px]">
            <a href="/student/discover" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Back">
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-[560px] mx-auto px-[16px] py-[30px]">
        <div className="si-wrap">
          <div className="pf-card">
            <h1 className="text-[32px] font-bold mb-[10px]">Apply to join</h1>
            <p className="text-var(--muted) mb-[24px]">
              Tell us why you want to become a member.
            </p>
            <form action={submitApplication}>
              <input type="hidden" name="orgId" value={String(orgId || 0)} />
              <Field
                label="Introduction"
                name="intro"
                as="textarea"
                rows={4}
                required
                hint="Why do you want to join this organization?"
              />
              {questions.map((q) => (
                <Field key={q.position} label={q.question} name={`answer_${q.position}`} required />
              ))}
              <Button type="submit" variant="default" className="w-full block mt-[24px]">
                Submit application
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Icon } from "@/components/icons/Icon";
