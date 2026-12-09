/* Student directory page — member-gated. Mirrors student/directory.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { getDirectory } from "@/lib/queries/members";
import { Icon } from "@/components/icons/Icon";
import { initials } from "@/lib/utils";

export default async function DirectoryPage({
  params,
}: Readonly<{ params: { id: string } }>) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const orgId = Number(params.id);
  const result = await getDirectory(orgId, user.id);
  if (!result) redirect("/student/organizations");

  const { org, members } = result;
  const officers = members.filter((m) => m.is_officer);
  const plain = members.filter((m) => !m.is_officer);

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
            <a href="/student/organizations" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Back">
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-[1140px] mx-auto px-[16px] py-[30px]">
        <div className="block-head mb-[24px]">
          <div>
            <p className={`eyebrow c-${org.color}`} style={{ color: "inherit", opacity: 0.75 }}>
              {org.name}
            </p>
            <h1 className="text-[38px] font-bold">{org.name} directory</h1>
          </div>
        </div>

        <div className="space-y-[32px]">
          {officers.length > 0 && (
            <section>
              <h2 className="text-[24px] font-bold mb-[12px]">Officers</h2>
              <div className="role-grid">
                {officers.map((m) => (
                  <MemberCard key={m.user_id} m={m} />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-[24px] font-bold mb-[12px]">Members</h2>
            <div className="role-grid">
              {plain.map((m) => (
                <MemberCard key={m.user_id} m={m} />
              ))}
              {plain.length === 0 && (
                <p className="empty pad">No members yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function MemberCard({ m }: { m: any }) {
  const initialsText = m.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="role">
      <div className="role-ic">{initialsText}</div>
      <div>
        <strong>{m.full_name}</strong>
        <small>{m.role_title}</small>
      </div>
      <p className="text-var(--muted) text-[12px] mt-[4px]">
        {m.program} · Year {m.year_level}
      </p>
    </div>
  );
}
