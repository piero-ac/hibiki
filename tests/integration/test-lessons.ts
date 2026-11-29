import { randomUUID } from "node:crypto";
import { adminClient } from "./test-learners";

const createdLessonIds: string[] = [];

/**
 * Inserts extra Lessons with the service role key (Learners can only read
 * Lessons). Their Native Audio paths point at objects that don't exist in
 * storage. Call `deleteTestLessons()` in `afterAll` to remove them again.
 */
export async function createTestLessons(
  lessons: { id?: string; jlptLevel: string; category: string | null }[],
): Promise<string[]> {
  const { data, error } = await adminClient()
    .from("sentences")
    .insert(
      lessons.map((lesson) => {
        const path = `test-lessons/${randomUUID()}`;
        return {
          // A bulk insert sends every row the same columns, so always set id.
          id: lesson.id ?? randomUUID(),
          japanese_text: "テストの文です。",
          kana_text: "てすとのぶんです。",
          english_translation: "This is a test sentence.",
          jlpt_level: lesson.jlptLevel,
          category: lesson.category,
          audio_prompt_url: `${path}/natural.mp3`,
          slow_audio_prompt_url: `${path}/slow.mp3`,
        };
      }),
    )
    .select("id");
  if (error) throw error;
  const ids = data.map((row) => row.id);
  createdLessonIds.push(...ids);
  return ids;
}

export async function deleteTestLessons() {
  const ids = createdLessonIds.splice(0);
  if (ids.length === 0) return;
  const { error } = await adminClient()
    .from("sentences")
    .delete()
    .in("id", ids);
  if (error) throw error;
}
