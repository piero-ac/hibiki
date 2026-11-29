import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { groupByJlptLevel } from "@/lib/lesson-catalogue";
import { loadLessonCatalogue } from "@/lib/lesson-catalogue/server";
import { suggestNewLesson } from "@/lib/lesson-catalogue/suggest";
import { UpNextCard } from "@/components/home/up-next-card";
import { LessonStatusGrid } from "@/components/home/lesson-status-grid";

export default async function Home() {
  const supabase = await createClient();

  const { data: claims, error: authError } = await supabase.auth.getClaims();

  if (authError || !claims?.claims) {
    redirect("/auth/login");
  }

  const catalogue = await loadLessonCatalogue(supabase);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4 pt-2 pb-6 md:gap-7 md:px-9 md:pt-8 md:pb-10">
      <h1 lang="ja" className="mx-1 mt-1 text-headline md:mx-0 md:text-[38px]">
        おかえり。
      </h1>

      {catalogue.ok ? (
        <>
          <UpNextCard suggestion={suggestNewLesson(catalogue.entries)} />
          <LessonStatusGrid groups={groupByJlptLevel(catalogue.entries)} />
        </>
      ) : (
        <p className="px-1 text-sm text-muted-foreground">
          Lessons couldn&apos;t be loaded. Try refreshing the page.
        </p>
      )}
    </div>
  );
}
