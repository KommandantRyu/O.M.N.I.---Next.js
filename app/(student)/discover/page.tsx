"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";

interface Org {
  id: number;
  name: string;
  description: string | null;
  category: string;
  tags: string;
  color: string;
  logo_img: string;
  logo_style: string;
  meeting_schedule: string;
  bookmarked?: boolean;
}

export default function DiscoverPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [cats, setCats] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/orgs?category=all").then((r) => r.json()),
      fetch("/api/orgs/categories").then((r) => r.json()),
    ])
      .then(([orgsRes, catsRes]) => {
        setOrgs(orgsRes as Org[]);
        setCats(catsRes as string[]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = orgs.filter((o) => {
    const matchSearch =
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.description?.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "all" || o.category === catFilter;
    return matchSearch && matchCat;
  });

  if (loading) {
    return (
      <div className="min-h-svh bg-var(--bg) text-var(--ink) flex items-center justify-center">
        <div className="round animate-spin" />
      </div>
    );
  }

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
            <a href="/" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Home">
              <Icon name="grid" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-[1140px] mx-auto px-[16px] py-[30px]">
        <div className="block-head mb-[30px]">
          <div>
            <p className="eyebrow">Discover communities</p>
            <h1 className="text-[38px] font-bold">Organizations</h1>
          </div>
        </div>

        <div className="flex flex-col gap-[20px]">
          <div className="search wide" role="search">
            <Icon name="search" size={18} className="mr-[8px]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search organizations…"
              className="border-none bg-transparent outline-none h-full w-full px-0 text-[14px] text-var(--ink)"
            />
          </div>
          <div className="chips" data-filter>
            <button
              onClick={() => setCatFilter("all")}
              className={catFilter === "all" ? "on" : ""}
            >
              All
            </button>
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={catFilter === c ? "on" : ""}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="org-grid">
            {filtered.length === 0 && (
              <p className="empty pad">No organizations match your filters.</p>
            )}
            {filtered.map((o) => (
              <OrgCard key={o.id} org={o} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrgCard({ org }: { org: Org }) {
  const [bookmarked, setBookmarked] = useState(org.bookmarked || false);
  const initials = org.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <article className="org-card">
      <div className="org-top">
        <span className={`badge c-${org.color}`}>{org.color}</span>
        <button
          onClick={() => setBookmarked(!bookmarked)}
          className={`round ${bookmarked ? "bg-var(--green) text-white" : ""}`}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
        >
          <Icon name="bookmark" size={18} />
        </button>
      </div>
      <div className="org-body">
        <h3 className="text-[20px] font-bold">{org.name}</h3>
        <p className="text-var(--muted) text-[13px]">{org.category}</p>
        <p className="text-[14px] mb-0">{org.description}</p>
      </div>
      <div className="org-bottom">
        <span className="muted text-[12px]">{org.meeting_schedule}</span>
        <a href="#" className="btn btn-outline small">
          Visit
        </a>
      </div>
    </article>
  );
}
