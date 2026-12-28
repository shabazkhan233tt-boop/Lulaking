import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  HelpCircle,
} from 'lucide-react';
import { CourseItem, LearningProgress, QuizResult } from '../types/trading';

interface LearnScreenProps {
  courses: CourseItem[];
  learningProgress: Record<string, LearningProgress>;
  quizResults: QuizResult[];
  initialCourseId?: string | null;
  onClearInitialCourse: () => void;
  onCompleteLesson: (course: CourseItem, lessonId: string) => Promise<void>;
  onSubmitQuiz: (
    course: CourseItem,
    correctAnswers: number,
    totalQuestions: number,
  ) => Promise<{ passed: boolean; score: number }>;
}

export function LearnScreen({
  courses,
  learningProgress,
  quizResults,
  initialCourseId,
  onClearInitialCourse,
  onCompleteLesson,
  onSubmitQuiz,
}: LearnScreenProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(initialCourseId || null);
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [inQuizMode, setInQuizMode] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizOutcome, setQuizOutcome] = useState<{ passed: boolean; score: number; correct: number; total: number } | null>(null);
  const [saving, setSaving] = useState(false);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || null,
    [courses, selectedCourseId],
  );

  const overallStats = useMemo(() => {
    const published = courses.filter((c) => c.published);
    const completed = published.filter((c) => learningProgress[c.id]?.completed).length;
    const totalLessons = published.reduce((s, c) => s + c.lessons.length, 0);
    const doneLessons = published.reduce(
      (s, c) => s + (learningProgress[c.id]?.completedLessons?.length ?? 0),
      0,
    );
    const bestQuiz = quizResults.reduce((max, r) => Math.max(max, r.score), 0);
    return {
      totalCourses: published.length,
      completed,
      pct: totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0,
      bestQuiz,
    };
  }, [courses, learningProgress, quizResults]);

  const handleOpenCourse = (id: string) => {
    setSelectedCourseId(id);
    setActiveLessonIdx(0);
    setInQuizMode(false);
    setAnswers({});
    setQuizOutcome(null);
  };

  const handleBackToList = () => {
    setSelectedCourseId(null);
    setInQuizMode(false);
    setQuizOutcome(null);
    onClearInitialCourse();
  };

  const handleQuizSubmit = async () => {
    if (!activeCourse) return;
    setSaving(true);
    let correct = 0;
    activeCourse.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const res = await onSubmitQuiz(activeCourse, correct, activeCourse.quiz.length);
    setQuizOutcome({
      passed: res.passed,
      score: res.score,
      correct,
      total: activeCourse.quiz.length,
    });
    setSaving(false);
  };

  if (activeCourse) {
    const prog = learningProgress[activeCourse.id];
    const completedSet = new Set(prog?.completedLessons ?? []);
    const lesson = activeCourse.lessons[activeLessonIdx];
    const lessonDone = lesson ? completedSet.has(lesson.id) : false;

    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBackToList}
            aria-label="Back to courses"
            className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl hover:bg-[#19132b] flex items-center justify-center text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">
              {activeCourse.title}
            </h1>
            <p className="text-xs text-zinc-400">
              {activeCourse.level} · {completedSet.size}/{activeCourse.lessons.length} lessons ·{' '}
              {prog?.quizPassed ? `Quiz Passed (${prog.quizScore}%)` : 'Quiz pending'}
            </p>
          </div>
        </div>

        {/* Lesson selector + Quiz button */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {activeCourse.lessons.map((l, idx) => {
            const done = completedSet.has(l.id);
            const active = !inQuizMode && activeLessonIdx === idx;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setInQuizMode(false);
                  setActiveLessonIdx(idx);
                }}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#12101c] border border-[#261f3b] text-zinc-300 hover:border-purple-500/40'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                Lesson {idx + 1}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setInQuizMode(true);
              setQuizOutcome(null);
            }}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              inQuizMode
                ? 'bg-emerald-500 text-[#04140a]'
                : 'bg-[#12101c] border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Course Quiz
          </button>
        </div>

        {!inQuizMode && lesson ? (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-5">
            <div>
              <p className="text-xs text-purple-300 font-medium">
                Lesson {activeLessonIdx + 1} · {lesson.duration}
              </p>
              <h2 className="font-display text-2xl font-bold text-white mt-1">{lesson.title}</h2>
            </div>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{lesson.summary}</p>

            <div className="rounded-2xl bg-[#0c0a13] border border-[#231b36] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-purple-300">Key Takeaways</p>
              <ul className="space-y-2">
                {lesson.keyTakeaways.map((tip, i) => (
                  <li key={i} className="text-sm text-zinc-200 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={saving || lessonDone}
                onClick={async () => {
                  setSaving(true);
                  await onCompleteLesson(activeCourse, lesson.id);
                  setSaving(false);
                }}
                className={`min-h-[46px] px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  lessonDone
                    ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 cursor-default'
                    : 'primum-cta-glow text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {lessonDone ? 'Lesson Completed' : saving ? 'Saving…' : 'Mark Lesson Complete'}
              </button>

              {activeLessonIdx < activeCourse.lessons.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveLessonIdx((i) => i + 1)}
                  className="min-h-[46px] px-5 rounded-xl bg-[#1a152a] border border-[#2e2449] text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:border-purple-500 cursor-pointer"
                >
                  Next Lesson
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setInQuizMode(true)}
                  className="min-h-[46px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04140a] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Take Course Quiz
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {activeCourse.title} Quiz
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Score 60% or higher to pass and mark this course complete.
              </p>
            </div>

            {quizOutcome && (
              <div
                className={`rounded-2xl p-4 border ${
                  quizOutcome.passed
                    ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-200'
                    : 'bg-red-500/12 border-red-500/35 text-red-200'
                }`}
              >
                <p className="font-display text-lg font-bold">
                  {quizOutcome.passed ? 'Quiz Passed!' : 'Keep Practicing'} — {quizOutcome.score}%
                </p>
                <p className="text-xs mt-1">
                  You answered {quizOutcome.correct} out of {quizOutcome.total} questions correctly.
                </p>
              </div>
            )}

            <div className="space-y-6">
              {activeCourse.quiz.map((q, qIdx) => {
                const picked = answers[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-semibold text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = picked === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        let style =
                          'bg-[#0c0a13] border-[#261f3b] text-zinc-200 hover:border-purple-500/50';
                        if (quizOutcome) {
                          if (isCorrect) style = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200';
                          else if (isSelected) style = 'bg-red-500/15 border-red-500/50 text-red-200';
                        } else if (isSelected) {
                          style = 'bg-purple-600/25 border-purple-500 text-white';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={Boolean(quizOutcome)}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizOutcome && (
                      <p className="text-xs text-zinc-400 pt-1">{q.explanation}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {!quizOutcome ? (
              <button
                type="button"
                disabled={saving || Object.keys(answers).length < activeCourse.quiz.length}
                onClick={handleQuizSubmit}
                className="w-full sm:w-auto min-h-[48px] px-7 rounded-xl primum-cta-glow text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Submitting score…' : 'Submit Quiz Answers'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setQuizOutcome(null);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#1b152c] border border-[#2f2549] text-white text-sm font-semibold cursor-pointer"
              >
                Retake Quiz
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Learning Centre
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Structured beginner courses, bite-sized lessons, and scored quizzes
        </p>
      </div>

      {/* Progress Overview Card */}
      <div className="primum-balance-card rounded-3xl border border-purple-500/35 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-300 font-medium">Your Learning Progress</p>
            <p className="font-display text-3xl font-extrabold text-white tabular-nums mt-1">
              {overallStats.pct}%
            </p>
            <p className="text-xs text-zinc-400 mt-1 tabular-nums">
              {overallStats.completed}/{overallStats.totalCourses} courses completed · Best Quiz{' '}
              {overallStats.bestQuiz}%
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center shrink-0">
            <GraduationCap className="w-7 h-7 text-purple-300" />
          </div>
        </div>
        <div className="h-2 rounded-full bg-[#1e1533] mt-4 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-400 transition-all"
            style={{ width: `${Math.max(3, overallStats.pct)}%` }}
          />
        </div>
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses
          .filter((c) => c.published)
          .map((course) => {
            const prog = learningProgress[course.id];
            const doneCount = prog?.completedLessons?.length ?? 0;
            const total = course.lessons.length;
            const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => handleOpenCourse(course.id)}
                className="rounded-3xl bg-[#12101c] border border-[#261f3b] hover:border-purple-500/50 p-5 text-left flex flex-col justify-between transition-all cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    <span className="text-purple-300 font-medium">
                      {course.level} · {course.durationMinutes} min
                    </span>
                    <span className={prog?.completed ? 'text-emerald-400 font-semibold' : ''}>
                      {prog?.completed ? 'Completed' : prog?.quizPassed ? `Quiz ${prog.quizScore}%` : course.category}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white mt-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
                    {course.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs text-zinc-400 mb-1.5 tabular-nums">
                    <span>{doneCount}/{total} lessons</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#221b35] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-purple-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
