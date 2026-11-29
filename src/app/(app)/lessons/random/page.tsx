import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { pickRandomLessonId } from "@/lib/lesson-catalogue/server";

export default async function RandomSentencePage() {
  const supabase = await createClient();

  const lessonId = await pickRandomLessonId(supabase);

  redirect(lessonId ? `/lessons/${lessonId}` : "/lessons");
}
