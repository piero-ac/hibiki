import Link from "next/link";
import { LessonPlayer } from "@/components/lesson-player/lesson-player";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { loadLesson } from "@/lib/lesson-catalogue/server";
import { createClient } from "@/lib/supabase/server";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ShadowingPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const result = await loadLesson(supabase, id);

  switch (result.kind) {
    case "not-found":
      return <LessonDeadEnd title="Lesson not found" />;
    case "unavailable":
      return <LessonDeadEnd title="Lesson unavailable" />;
    case "ready":
      return (
        <div className="flex flex-1 flex-col">
          <LessonPlayer
            key={result.lesson.id}
            lesson={result.lesson}
            naturalAudioUrl={result.naturalAudioUrl}
            slowAudioUrl={result.slowAudioUrl}
            shadowingAttemptCount={result.shadowingAttemptCount}
          />
        </div>
      );
  }
}

/** A Lesson that can't be practised, with a way back to the Lessons. */
function LessonDeadEnd({ title }: { title: string }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" shape="pill">
            <Link href="/lessons">Back to Lessons</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
