import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildCatalogue,
  JLPT_LEVELS,
  type CatalogueEntry,
  type CatalogueLesson,
} from "@/lib/lesson-catalogue";
import { getShadowingAttemptCounts } from "@/lib/progress";
import type { Database } from "@/types/database.types";

type Client = SupabaseClient<Database>;

export type LessonCatalogueResult =
  | {
      ok: true;
      /** Every Lesson, in the catalogue's order (see `compareLessons`). */
      entries: CatalogueEntry[];
      /** False when the Shadowing Attempt counts couldn't be loaded. */
      statusesKnown: boolean;
    }
  | { ok: false };

/**
 * Every Lesson with its Lesson Status, for the Learner `supabase` is signed
 * in as. If the Shadowing Attempt counts fail, the Lessons still load with
 * an unknown status.
 */
export async function loadLessonCatalogue(
  supabase: Client,
): Promise<LessonCatalogueResult> {
  const [lessons, shadowingAttemptCounts] = await Promise.all([
    loadLessons(supabase),
    getShadowingAttemptCounts(supabase).catch(() => null),
  ]);
  if (!lessons) return { ok: false };

  return {
    ok: true,
    entries: buildCatalogue(lessons, shadowingAttemptCounts),
    statusesKnown: shadowingAttemptCounts !== null,
  };
}

/**
 * A random Lesson's id, or null when there are no Lessons or they failed to
 * load.
 */
export async function pickRandomLessonId(
  supabase: Client,
): Promise<string | null> {
  const { data, error } = await supabase.from("sentences").select("id");
  if (error || !data?.length) return null;
  return data[Math.floor(Math.random() * data.length)].id;
}

const SENTENCE_COLUMNS =
  "id, japanese_text, kana_text, english_translation, jlpt_level, category";

/** Every Lesson in the catalogue's order, or null if they failed to load. */
async function loadLessons(
  supabase: Client,
): Promise<CatalogueLesson[] | null> {
  const { data, error } = await supabase
    .from("sentences")
    .select(SENTENCE_COLUMNS);
  if (error || !data) return null;
  return data.map(toCatalogueLesson).sort(compareLessons);
}

/** A `sentences` row, as selected from the database. */
type SentenceRow = {
  id: string;
  japanese_text: string;
  kana_text: string;
  english_translation: string;
  jlpt_level: string;
  category: string | null;
};

function toCatalogueLesson(row: SentenceRow): CatalogueLesson {
  return {
    id: row.id,
    sentence: row.japanese_text,
    kana: row.kana_text,
    translation: row.english_translation,
    jlptLevel: row.jlpt_level,
    category: row.category,
  };
}

/**
 * The one Lesson order: JLPT Level from N5 to N1, then Category (Lessons
 * without one last), then id. JLPT Level is stored as text, so the levels
 * are ranked by `JLPT_LEVELS` rather than by the database.
 */
function compareLessons(a: CatalogueLesson, b: CatalogueLesson): number {
  return (
    jlptRank(a.jlptLevel) - jlptRank(b.jlptLevel) ||
    compareCategories(a.category, b.category) ||
    compareText(a.id, b.id)
  );
}

function jlptRank(jlptLevel: string): number {
  const rank = (JLPT_LEVELS as readonly string[]).indexOf(jlptLevel);
  return rank === -1 ? JLPT_LEVELS.length : rank;
}

function compareCategories(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return compareText(a, b);
}

function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
