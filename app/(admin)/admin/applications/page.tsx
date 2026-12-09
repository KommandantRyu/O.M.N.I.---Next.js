"use client";

import { useActionState, useEffect, useState } from "react";
import { reviewApplicationAction } from "@/actions/admin";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface Application {
  id: number;
  org_id: number;
  user_id: number;
  intro: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  applicant_name: string;
  applicant_email: string;
  answers: Array<{ position: number; question: string; answer: string | null }>;
}

export default function AdminApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewState, reviewAction, reviewPending] = useActionState(
    reviewApplicationAction,
    { error: null },
  );

  useEffect(() => {
    loadApps();
  }, []);

  async function loadApps() {
    const res = await fetch("/api/admin/applications");
    if (!res.ok) return;
    const data = (await res.json()) as Application[];
    setApps(data);
    setLoading(false);
  }

  async function handleAction(appId: number, action: "approve" | "reject") {
    if (action === "approve") {
      if (!confirm("Approve this application?")) return;
    } else {
      if (!confirm("Reject this application?")) return;
    }
    const fd = new FormData();
    fd.append("appId", String(appId));
    fd.append("action", action);
    await reviewAction(fd);
    loadApps();
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Applications</h1>
          <p className="text-var(--muted) text-[14px]">Review and decide on membership applications.</p>
        </div>
      </div>

      {reviewState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{reviewState.error}</div>
      )}

      <div className="card flush">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-1px border-var(--line)">
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Applicant</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Application</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Submitted</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold text-right">Decision</th>
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 && (
              <tr>
                <td colSpan={4} className="py-[24px] text-center text-var(--muted)">No pending applications.</td>
              </tr>
            )}
            {apps.map((a) => (
              <tr key={a.id} className="border-b-1px border-var(--line)">
                <td className="py-[16px] text-[14px]">
                  <div className="flex items-center gap-[10px]">
                    <div className="w-[36px] h-[36px] rounded-full bg-var(--tan) text-var(--green) font-bold text-[14px] grid place-items-center">
                      {a.applicant_name.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[14px] font-semibold">{a.applicant_name}</div>
                      <div className="text-[12px] text-var(--muted)">{a.applicant_email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-[16px] text-[14px]">
                  <p className="text-[14px] mb-[4px]">{a.intro}</p>
                  {a.answers.length > 0 && (
                    <div className="text-[12px] text-var(--muted)">
                      {a.answers.map((ans) => (
                        <div key={ans.position} className="mb-[2px]">
                          <span className="font-semibold">{ans.question}:</span>{" "}
                          {ans.answer}
                        </div>
                      ))}
                    </div>
                  )}
                </td>
                <td className="py-[16px] text-[14px] text-var(--muted)">{a.created_at}</td>
                <td className="py-[16px] text-right">
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => handleAction(a.id, "approve")}
                    disabled={reviewPending}
                    className="border-var(--lime) text-var(--lime) hover:bg-var(--lime) hover:text-var(--ink)"
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => handleAction(a.id, "reject")}
                    disabled={reviewPending}
                    className="ml-[8px] border-[#a33a28] text-[#a33a28] hover:bg-[#a33a28] hover:text-white"
                  >
                    Reject
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
