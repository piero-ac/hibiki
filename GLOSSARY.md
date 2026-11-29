# Hibiki

Hibiki is a Japanese shadowing app: Learners listen to native speakers and speak along with them to improve their pronunciation. Lessons can be at any JLPT level, though the focus is N2 and N1.

## Language

### Lessons

**Lesson**:
The unit a Learner practices. It is one Japanese Sentence together with its kana reading, its English translation, and its Native Audio.
_Avoid_: Item, card, exercise

**Sentence**:
The Japanese text of a Lesson.
_Avoid_: Using "sentence" for the whole Lesson

**JLPT Level**:
The difficulty of a Lesson, from N5 (easiest) to N1 (hardest).

**Category**:
A loose theme label on a Lesson (e.g. Travel, Everyday Life), used for browsing. No rules depend on it.
_Avoid_: Topic, tag

### Audio

**Native Audio**:
A native speaker's reference recording of a Lesson's Sentence. Every Lesson has Native Audio at both Natural and Slow speed.
_Avoid_: Audio prompt, lesson audio, original audio

**Natural** / **Slow**:
The two speeds of Native Audio.

**Recording**:
The audio a Learner captures in the Final Recording Step. Recordings are never stored.
_Avoid_: User audio, attempt audio

### Steps

**Step**:
One of the seven stages a Learner goes through in a Lesson, in order. A Learner moves forward one Step at a time and can go back only to Steps they have already reached.
_Avoid_: Stage, phase, screen

**Slow Round** / **Natural Round**:
Steps 1–3 use Slow Native Audio and Steps 4–6 use Natural Native Audio. Each Round has the same three Steps: Listen, Shadow with Transcript, Shadow without Transcript.
_Avoid_: Pass, cycle

**Listen**:
The first Step of a Round. The Learner hears the Native Audio with the Sentence, its kana reading and its translation on screen.

**Shadow with Transcript**:
The second Step of a Round. The Learner speaks along with the Native Audio while reading the Sentence and its kana reading. Nothing is recorded.

**Shadow without Transcript**:
The third Step of a Round. The Learner speaks along with the Native Audio with no text on screen. Nothing is recorded.

**Final Recording**:
Step 7. The Learner shadows the Natural Native Audio while making a Recording, can play the Recording back together with the Native Audio, and can Mark Done.
_Avoid_: Final step, test

**Mark Done**:
The Learner's action in the Final Recording Step that creates a Shadowing Attempt. It doesn't require a Recording.

### Practice

**Learner**:
A person who practices Lessons in Hibiki.
_Avoid_: User, profile, student

**Shadowing Attempt**:
A Learner marking a Lesson as done, which is their own claim that they shadowed it. A Learner can mark the same Lesson done again, and each time is a new Shadowing Attempt. Shadowing Attempts measure practice activity.
_Avoid_: Completion, session

**Lesson Status**:
How much a particular Learner has practiced a Lesson, counted only from their Shadowing Attempts on it. The values are **New** (no Shadowing Attempts), **Shadowed** (one or two), and **Shadowed 3×+** (three or more). AI Grading Attempts and Accuracy Scores never affect it.
_Avoid_: Progress (for a single Lesson), completion status, mastery

**Lesson Catalogue**:
Every Lesson, each with the Learner's Lesson Status, in one fixed order: by JLPT Level from N5 to N1, then by Category, then by id. Lessons without a Category come last within their JLPT Level. Home and the Lessons page both show it.
_Avoid_: Library, lesson list, sentence list

**AI Grading Attempt**:
A submission of a Recording for automatic grading. It produces a transcript and an Accuracy Score. It is independent of Shadowing Attempts: grading doesn't mark a Lesson done, and marking a Lesson done doesn't require grading. AI Grading Attempts measure scores. AI grading is currently switched off, so Learners can't make new AI Grading Attempts. The code and the `ai_grading_attempts` table remain, unused.
_Avoid_: Attempt (unqualified), practice attempt

**Accuracy Score**:
A score from 0 to 100 for how closely the transcript of a Recording matches the Lesson's Sentence. Accuracy Scores are not shown anywhere while AI grading is switched off.
_Avoid_: Pronunciation score, similarity score

**Progress**:
A Learner's practice history. **Activity** comes from Shadowing Attempts and is what the Progress page shows. **Scores** would come from AI Grading Attempts. They are hidden while AI grading is switched off.
_Avoid_: Stats, analytics
