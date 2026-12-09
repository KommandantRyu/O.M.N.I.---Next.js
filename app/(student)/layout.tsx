/* (student) route group layout — student portal shell. Guards run per page. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { PortalShell } from "@/components/layout/PortalShell";
import { getNotifications, countUnread } from "@/lib/queries/notifications";
import { getFlash } from "@/lib/flash";

export default async function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const [notifications, unread, flash] = await Promise.all([
    getNotifications(user.id, 8),
    countUnread(user.id),
    getFlash(),
  ]);

  return (
    <PortalShell
      nav="student"
      user={{ name: user.name, avatar: user.avatar, role: user.role, org_id: user.org_id }}
      unread={unread}
      badge={0}
      flash={flash}
      notifications={notifications}
      onMarkRead={() => {}}
      onLogout={() => {}}
    >
      {children}
    </PortalShell>
  );
}
