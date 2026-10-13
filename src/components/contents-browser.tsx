"use client";

import { useState } from "react";
import { ContentCard } from "@/components/content-card";
import { chipButton } from "@/components/paper-ui";
import { layoutOf, type CategoryRow, type ContentRow } from "@/lib/posts";

/** The list with its category chips. All posts arrive from the server; the chips only hide some. */
export function ContentsBrowser({
  posts,
  categories,
}: {
  posts: ContentRow[];
  categories: CategoryRow[];
}) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? posts : posts.filter((p) => p.category === active);
  // A chip for a category with no posts would lead to an empty page.
  const options = [
    { slug: "all", label: "ทั้งหมด" },
    ...categories.filter((c) => posts.some((p) => p.category === c.slug)),
  ];

  return (
    <>
      <div role="group" aria-label="กรองตามหมวด" className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.slug}
            type="button"
            aria-pressed={active === o.slug}
            onClick={() => setActive(o.slug)}
            className={chipButton}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {shown.map((post) => (
          <li key={post.id} className="min-w-0">
            <ContentCard post={post} layout={layoutOf(post.category, categories)} />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        แสดง {shown.length} เรื่อง
      </p>
    </>
  );
}
