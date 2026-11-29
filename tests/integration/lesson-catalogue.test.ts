import { createClient } from "@supabase/supabase-js";
import { afterAll, describe, expect, inject, it } from "vitest";
import {
  loadLesson,
  loadLessonCatalogue,
  pickRandomLessonId,
  type LessonCatalogueResult,
} from "@/lib/lesson-catalogue/server";
import { recordShadowingAttempt } from "@/lib/progress";
import type { Database } from "@/types/database.types";
import {
  createTestLearner,
  deleteTestLearners,
  getSeededLessons,
} from "./test-learners";
import { createTestLessons, deleteTestLessons } from "./test-lessons";

afterAll(async () => {
  await deleteTestLearners();
  await deleteTestLessons();
});

describe("loadLessonCatalogue", () => {
  it("lists Lessons from N5 to N1, then by Category, then by id", async () => {
    const lessons = await createTestLessons([
      { jlptLevel: "N1", category: "Food" },
      { jlptLevel: "N5", category: "Travel" },
      { jlptLevel: "N3", category: null },
      { jlptLevel: "N3", category: "Food" },
      {
        id: "ffffffff-0000-4000-8000-000000000002",
        jlptLevel: "N4",
        category: "Food",
      },
      {
        id: "ffffffff-0000-4000-8000-000000000001",
        jlptLevel: "N4",
        category: "Food",
      },
      { jlptLevel: "N5", category: "Food" },
    ]);
    const [n1, n5Travel, n3NoCategory, n3Food, n4Second, n4First, n5Food] =
      lessons;
    const learner = await createTestLearner();

    const result = await loadLessonCatalogue(learner.client);

    expectCatalogueLoaded(result);
    const testLessonIds = new Set(lessons);
    expect(
      result.entries
        .map((entry) => entry.lesson.id)
        .filter((id) => testLessonIds.has(id)),
    ).toEqual([n5Food, n5Travel, n4First, n4Second, n3Food, n3NoCategory, n1]);
  });

  it("shows every Lesson as New to a new Learner", async () => {
    const learner = await createTestLearner();

    const result = await loadLessonCatalogue(learner.client);

    expectCatalogueLoaded(result);
    expect(result.statusesKnown).toBe(true);
    expect(result.entries.length).toBeGreaterThanOrEqual(3);
    for (const entry of result.entries) {
      expect(entry).toMatchObject({ status: "new", shadowingAttemptCount: 0 });
    }
  });

  it("shows a Lesson as Shadowed after one Mark Done, and Shadowed 3×+ after three", async () => {
    const [lessonA, lessonB] = await getSeededLessons();
    const learner = await createTestLearner();
    await recordShadowingAttempt(learner.client, lessonA.id);
    for (let i = 0; i < 3; i++) {
      await recordShadowingAttempt(learner.client, lessonB.id);
    }

    const result = await loadLessonCatalogue(learner.client);

    expect(statusOf(result, lessonA.id)).toBe("shadowed");
    expect(statusOf(result, lessonB.id)).toBe("shadowed-3-plus");
  });

  it("never shows another Learner's Shadowing Attempts", async () => {
    const [lessonA] = await getSeededLessons();
    const otherLearner = await createTestLearner();
    await recordShadowingAttempt(otherLearner.client, lessonA.id);
    const learner = await createTestLearner();

    const learnerResult = await loadLessonCatalogue(learner.client);
    const otherResult = await loadLessonCatalogue(otherLearner.client);

    expect(statusOf(learnerResult, lessonA.id)).toBe("new");
    expect(statusOf(otherResult, lessonA.id)).toBe("shadowed");
  });
});

describe("pickRandomLessonId", () => {
  it("picks an existing Lesson", async () => {
    const seededIds = (await getSeededLessons()).map((lesson) => lesson.id);
    const learner = await createTestLearner();

    const id = await pickRandomLessonId(learner.client);

    expect(seededIds).toContain(id);
  });
});

describe("loadLesson", () => {
  it("loads an existing Lesson with both Native Audio links and the Learner's attempt count", async () => {
    const [seeded] = await getSeededLessons();
    const learner = await createTestLearner();
    await recordShadowingAttempt(learner.client, seeded.id);
    await recordShadowingAttempt(learner.client, seeded.id);

    const result = await loadLesson(learner.client, seeded.id);

    if (result.kind !== "ready") throw new Error("Expected a ready Lesson.");
    expect(result.lesson).toMatchObject({
      id: seeded.id,
      sentence: seeded.japanese_text,
      jlptLevel: seeded.jlpt_level,
      category: seeded.category,
    });
    expect(result.shadowingAttemptCount).toBe(2);
    for (const url of [result.naturalAudioUrl, result.slowAudioUrl]) {
      const response = await fetch(url);
      expect(response.ok).toBe(true);
    }
    expect(result.naturalAudioUrl).not.toBe(result.slowAudioUrl);
  });

  it("finds no Lesson for an unknown id", async () => {
    const learner = await createTestLearner();

    const result = await loadLesson(
      learner.client,
      "00000000-0000-4000-8000-000000000000",
    );

    expect(result).toEqual({ kind: "not-found" });
  });

  it("finds no Lesson for an id that isn't a Lesson id at all", async () => {
    const learner = await createTestLearner();

    const result = await loadLesson(learner.client, "not-a-lesson-id");

    expect(result).toEqual({ kind: "not-found" });
  });

  it("makes a Lesson unavailable when the database can't be read", async () => {
    const [seeded] = await getSeededLessons();
    // A client with a key the database rejects, so every read fails.
    const brokenClient = createClient<Database>(
      inject("supabaseUrl"),
      "not-a-valid-key",
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    const result = await loadLesson(brokenClient, seeded.id);

    expect(result).toEqual({ kind: "unavailable" });
  });

  it("makes a Lesson unavailable when its Native Audio isn't in storage", async () => {
    // Learners can only read Lessons, so the Lesson is inserted with the
    // service role key and deleted again in afterAll.
    const [lessonId] = await createTestLessons([
      { jlptLevel: "N5", category: "Food" },
    ]);
    const learner = await createTestLearner();

    const result = await loadLesson(learner.client, lessonId);

    expect(result).toEqual({ kind: "unavailable" });
  });
});

function statusOf(result: LessonCatalogueResult, lessonId: string) {
  expectCatalogueLoaded(result);
  return result.entries.find((entry) => entry.lesson.id === lessonId)?.status;
}

function expectCatalogueLoaded(
  result: LessonCatalogueResult,
): asserts result is Extract<LessonCatalogueResult, { ok: true }> {
  if (!result.ok) throw new Error("Expected the catalogue to load.");
}
