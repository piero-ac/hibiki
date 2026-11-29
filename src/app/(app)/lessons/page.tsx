import { TriangleAlert } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { LessonPicker } from "@/components/sentences/lesson-picker";
import { createClient } from "@/lib/supabase/server";
import { loadLessonCatalogue } from "@/lib/lesson-catalogue/server";

export default async function Lessons() {
  const supabase = await createClient();

  const catalogue = await loadLessonCatalogue(supabase);

  if (!catalogue.ok) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 lg:px-9">
        <Empty className="border border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>Lessons couldn&apos;t be loaded</EmptyTitle>
            <EmptyDescription>
              Something went wrong loading the Lessons. Try again in a moment.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  return (
    <LessonPicker
      catalogue={catalogue.entries}
      statusesAvailable={catalogue.statusesKnown}
    />
  );
}
