import Seo from "@/components/Seo";
import { useState, useCallback, useMemo } from "react";
import { useNavigate, Link } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { Chess } from "chess.js";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen, Target, Crown, Layout, Crosshair, Brain,
  ArrowLeft, ChevronRight, CheckCircle2, Lock, Star,
  Bookmark, BookmarkCheck, Flame, Trophy, BarChart3,
  Play, Video, Sparkles, Lightbulb, ChevronDown, ChevronUp,
  GraduationCap, Clock, Zap, Shield, Award, Swords,
} from "lucide-react";
import { COURSES, Course, Lesson, CourseCategory, CourseTier } from "@/lib/courses-data";
import { useAuth } from "@/contexts/AuthContext";

import type { MoveStep } from "@/components/learn/InteractiveBoard";

import VariationsExercise from "@/components/learn/VariationsExercise";
import AutoBoardPlayer from "@/components/learn/AutoBoardPlayer";
import { LESSON_MOVES, LessonVariation } from "@/lib/lesson-moves";
import { MASTERCLASS_VALIDATED_LINES } from "@/lib/masterclass-validated-lines";
import { useLessonProgress } from "@/hooks/use-lesson-progress";
import { toast } from "@/hooks/use-toast";

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen, Target, Crown, Layout, Crosshair, Brain,
};

const LEVEL_CONFIG = {
  Beginner: { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", icon: Shield, label: "Beginner" },
  Intermediate: { color: "text-primary", bg: "bg-primary/10", border: "border-primary/20", icon: Zap, label: "Intermediate" },
  Advanced: { color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", icon: Award, label: "Advanced" },
};

function buildPracticeLineVariation(lesson: Lesson): LessonVariation | null {
  const practice = lesson.practiceLine;
  if (!practice?.moves?.length) return null;

  const build = (startFen?: string) => {
    let chess: Chess;
    try {
      chess = new Chess(startFen);
    } catch {
      return [];
    }
    const out: MoveStep[] = [];
    const usedPlayer = new Set<number>();
    const usedResponse = new Set<number>();

    const tryMove = (san: string) => {
      try {
        const copy = new Chess(chess.fen());
        return !!copy.move(san);
      } catch {
        return false;
      }
    };

    const findNext = () => {
      for (let i = 0; i < practice.autoResponses.length; i++) {
        const san = practice.autoResponses[i]!;
        if (!usedResponse.has(i) && tryMove(san)) {
          return { type: "response" as const, idx: i, san, explanation: `${san} — keeps the main line going.` };
        }
      }
      for (let i = 0; i < practice.moves.length; i++) {
        const move = practice.moves[i]!;
        if (!usedPlayer.has(i) && tryMove(move.move)) {
          return { type: "player" as const, idx: i, san: move.move, explanation: move.explanation || `${move.move} — main course move.` };
        }
      }
      return null;
    };

    for (let guard = 0; guard < practice.moves.length + practice.autoResponses.length; guard++) {
      const next = findNext();
      if (!next) break;
      chess.move(next.san);
      if (next.type === "response") usedResponse.add(next.idx);
      else usedPlayer.add(next.idx);
      out.push({ san: next.san, explanation: next.explanation });
    }

    return out;
  };

  const candidates = [practice.startFen, undefined, lesson.fen].filter((fen, idx, arr) => arr.indexOf(fen) === idx);
  const best = candidates
    .map((startFen) => ({ startFen, moves: build(startFen) }))
    .sort((a, b) => b.moves.length - a.moves.length)[0];

  if (!best?.moves.length) return null;

  return {
    name: lesson.title,
    ...(best.startFen !== undefined ? { startFen: best.startFen } : {}),
    moves: best.moves,
  };
}




/* ──── Stats Dashboard ──── */
function StatsDashboard({ streak, totalCourses, completedCourses }: {
  streak: { current_streak: number; longest_streak: number; total_lessons_completed: number };
  totalCourses: number;
  completedCourses: number;
}) {
  const stats = [
    { icon: Flame, label: "Daily Streak", value: streak.current_streak, suffix: streak.current_streak === 1 ? "day" : "days", color: "text-orange-400", bg: "bg-orange-500/10" },
    { icon: Trophy, label: "Best Streak", value: streak.longest_streak, suffix: streak.longest_streak === 1 ? "day" : "days", color: "text-primary", bg: "bg-primary/10" },
    { icon: CheckCircle2, label: "Lessons Done", value: streak.total_lessons_completed, suffix: "", color: "text-green-400", bg: "bg-green-500/10" },
    { icon: GraduationCap, label: "Courses", value: `${completedCourses}/${totalCourses}`, suffix: "", color: "text-blue-400", bg: "bg-blue-500/10" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
      {stats.map(({ icon: Icon, label, value, suffix, color, bg }) => (
        <div key={label} className={`rounded-xl border border-border/30 ${bg} p-4 text-center`}>
          <Icon className={`w-5 h-5 ${color} mx-auto mb-2`} />
          <p className="text-2xl font-bold text-foreground font-mono">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
            {suffix ? `${label}` : label}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ──── Bookmarked Lessons ──── */
function BookmarkedPanel({ bookmarks, onGoToLesson }: {
  bookmarks: { lesson_id: string; course_id: string }[];
  onGoToLesson: (courseId: string, lessonId: string) => void;
}) {
  if (bookmarks.length === 0) return null;
  return (
    <div className="mb-8 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent p-5">
      <div className="flex items-center gap-2 mb-3">
        <BookmarkCheck className="w-4 h-4 text-primary" />
        <h3 className="font-display text-sm font-semibold text-foreground">Continue Where You Left Off</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {bookmarks.slice(0, 6).map((b) => {
          const course = COURSES.find((c) => c.id === b.course_id);
          const lesson = course?.lessons.find((l) => l.id === b.lesson_id);
          if (!course || !lesson) return null;
          return (
            <button
              key={b.lesson_id}
              onClick={() => onGoToLesson(b.course_id, b.lesson_id)}
              className="text-xs px-3 py-2 rounded-lg bg-card border border-border/50 hover:border-primary/40 hover:shadow-glow transition-all text-left group"
            >
              <span className="text-muted-foreground group-hover:text-foreground transition-colors">{course.title} →</span>{" "}
              <span className="text-foreground font-medium">{lesson.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ──── AI Feedback Panel ──── */
function AIFeedbackPanel({ lesson }: { lesson: Lesson }) {
  const [expanded, setExpanded] = useState(false);

  const feedback = useMemo(() => {
    const tips = [
      `In "${lesson.title}", focus on ${lesson.keyPoints[0]?.toLowerCase() || "the key concepts"}.`,
      `DailyChess_12 recommends practicing this position 3 times to build muscle memory.`,
      `Common mistake: ignoring ${lesson.keyPoints[1]?.toLowerCase() || "positional factors"}. Watch for this in your games.`,
    ];
    const suggestedMoves = lesson.practiceLine?.moves?.slice(0, 2).map(m => m.move) || ["e4", "d4"];
    return { tips, suggestedMoves };
  }, [lesson]);

  return (
    <div className="rounded-xl border border-border/50 bg-card p-5 mb-6">
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">DailyChess_12 AI Feedback</h4>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {expanded && (
        <div className="mt-3 space-y-3 animate-in slide-in-from-top-2 duration-200">
          {feedback.tips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Lightbulb className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{tip}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-muted/30 border border-border/30">
            <Target className="w-3.5 h-3.5 text-primary" />
            <span className="text-muted-foreground">Suggested moves:</span>
            <span className="font-mono font-bold text-foreground">{feedback.suggestedMoves.join(", ")}</span>
          </div>
        </div>
      )}
    </div>
  );
}




/* ──── Course Card ──── */
function CourseCard({ course, onClick, progress }: {
  course: Course;
  onClick: () => void;
  progress: { completed: number; total: number; percent: number };
}) {
  const Icon = ICON_MAP[course.icon] || BookOpen;
  const lvl = LEVEL_CONFIG[course.level];
  const isMasterclass = course.tier === "masterclass";
  // Detect repertoire side: BLACK for Najdorf/Caro-Kann/KID/Kalashnikov, WHITE for Jobava London,
  // BOTH (null badge) for Queen's Gambit and Ruy Lopez.
  const masterclassSide: "white" | "black" | "both" | null = isMasterclass
    ? (course.id.includes("kalashnikov") || course.id.includes("kid") || course.id.includes("najdorf") || course.id.includes("caro-kann"))
      ? "black"
      : (course.id.includes("jobava") || course.id.includes("london"))
        ? "white"
        : (course.id.includes("queens-gambit") || course.id.includes("ruy-lopez"))
          ? "both"
          : null
    : null;

  return (
    <motion.article
      onClick={onClick}
      className={`group relative rounded-xl border-2 overflow-hidden transition-all cursor-pointer h-full flex flex-col ${
        isMasterclass
          ? "border-primary/60 bg-gradient-to-br from-primary/15 via-card to-card shadow-[0_0_30px_hsl(43_90%_55%/0.2)] hover:shadow-[0_0_55px_hsl(43_90%_55%/0.4)]"
          : "border-border/50 hover:border-primary/40 bg-card"
      }`}
      whileHover={{ y: -4, boxShadow: isMasterclass ? "0 0 60px hsl(43 90% 55% / 0.45)" : "0 0 30px hsl(43 90% 55% / 0.1)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Animated shimmer for masterclass cards */}
      {isMasterclass && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100"
          initial={false}
          animate={{ x: ["-30%", "130%"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          style={{
            background:
              "linear-gradient(110deg, transparent 30%, hsl(var(--primary) / 0.18) 50%, transparent 70%)",
          }}
        />
      )}

      <div className={`h-1 w-full ${isMasterclass ? "bg-gradient-to-r from-primary via-primary/80 to-primary" : "bg-primary/50"}`} />

      {isMasterclass && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <Badge className="bg-primary text-primary-foreground border-primary/60 text-[9px] uppercase tracking-wider font-bold shadow-lg">
            <Crown className="w-2.5 h-2.5 mr-1 fill-current" /> MasterKurs
          </Badge>
          {masterclassSide && (
            <Badge
              variant="outline"
              className={`text-[9px] uppercase tracking-wider font-bold shadow-md ${
                masterclassSide === "white"
                  ? "bg-background text-foreground border-foreground/40"
                  : masterclassSide === "black"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-gradient-to-r from-background to-foreground text-primary border-primary/60"
              }`}
            >
              For {masterclassSide === "white" ? "White" : masterclassSide === "black" ? "Black" : "Both"}
            </Badge>
          )}
        </div>
      )}

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start gap-3 mb-3">
          <motion.div
            className={`rounded-lg ${isMasterclass ? "bg-primary/15" : lvl.bg} p-2.5 shrink-0`}
            whileHover={{ rotate: 10, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Icon className={`h-5 w-5 ${isMasterclass ? "text-primary" : lvl.color}`} />
          </motion.div>
          <div className="flex-1 min-w-0">
            <h2 className={`font-display text-base font-bold text-foreground leading-tight line-clamp-2 min-h-[2.5rem] ${isMasterclass ? "pr-32" : "pr-20"}`}>{course.title}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${lvl.color}`}>{course.level}</span>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[10px] text-muted-foreground">{course.lessons.length} chapters</span>
              {course.category && (
                <>
                  <span className="text-[10px] text-muted-foreground">·</span>
                  <span className="text-[10px] text-muted-foreground capitalize">{course.category}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed mb-4 break-words line-clamp-3 min-h-[3.6rem]">{course.description}</p>

        <div className="space-y-1.5 mt-auto">
          <div className="flex justify-between text-[10px]">
            <span className="text-muted-foreground">{progress.completed} of {progress.total} chapters</span>
            <span className="font-mono font-bold text-primary">{progress.percent}%</span>
          </div>
          <Progress value={progress.percent} className="h-1.5" />
        </div>

        <Button className="mt-4 w-full btn-neon" size="sm">
          {progress.completed > 0 ? (
            <>{progress.percent === 100 ? "Review" : "Continue"} <ChevronRight className="ml-1 h-3.5 w-3.5" /></>
          ) : (
            <>{isMasterclass ? "Enter MasterKurs" : "Start Course"} <ChevronRight className="ml-1 h-3.5 w-3.5" /></>
          )}
        </Button>
      </div>
    </motion.article>
  );
}

/* ──── Course List ──── */
const CORE_IDS = new Set(["core-beginner", "core-intermediate", "core-advanced"]);

type LearnTab = "openings" | "masters" | "training";

function CourseList({ tab, onSelectCourse, getCourseProgress }: {
  tab: LearnTab;
  onSelectCourse: (course: Course) => void;
  getCourseProgress: (courseId: string, total: number) => { completed: number; total: number; percent: number };
}) {
  const masterclassCourses = COURSES.filter((c) => c.tier === "masterclass");
  const openingsCourses = COURSES.filter(
    (c) => c.category === "openings" && c.tier !== "masterclass"
  );

  if (tab === "training") {
    return <TrainingTab />;
  }

  if (tab === "openings") {
    return (
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-primary/30" />
          <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" /> Openings · {openingsCourses.length} Courses
          </h2>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-primary/30" />
        </div>
        <p className="text-center text-muted-foreground text-sm mb-6 max-w-2xl mx-auto">
          Step-by-step opening repertoires. Open a course, navigate variations move-by-move, drag pieces freely.
        </p>
        {openingsCourses.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">More openings coming soon — check the Master Courses tab.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {openingsCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onClick={() => onSelectCourse(course)}
                progress={getCourseProgress(course.id, course.lessons.length)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // tab === "masters"
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute inset-x-0 -top-6 -bottom-6 pointer-events-none opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, hsl(var(--primary) / 0.18) 0%, transparent 70%)",
        }}
      />
      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/50 to-primary/70" />
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-foreground flex items-center gap-2.5 whitespace-nowrap">
            <Crown className="w-6 h-6 text-primary fill-primary drop-shadow-[0_0_8px_hsl(var(--primary)/0.7)]" />
            <span className="bg-gradient-to-r from-primary via-yellow-300 to-primary bg-clip-text text-transparent">
              Master Courses
            </span>
          </h2>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-primary/50 to-primary/70" />
        </div>
        <p className="text-center text-muted-foreground text-sm mb-6 max-w-2xl mx-auto">
          Premium deep-dives — 30+ annotated variations per course, interactive board, autoplay, drag-to-move.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {masterclassCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onClick={() => onSelectCourse(course)}
              progress={getCourseProgress(course.id, course.lessons.length)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ──── Training Tab — pure puzzle/tactic CTAs, NO courses ──── */
function TrainingTab() {
  const tiles = [
    { to: "/training", icon: Target, title: "Puzzles & Tactics", desc: "770+ Stockfish puzzles. Build streaks.", color: "text-primary", bg: "from-primary/15 to-primary/0", border: "border-primary/30" },
    { to: "/training?theme=mateIn1", icon: Crosshair, title: "Mate in 1", desc: "Spot the killer move instantly.", color: "text-emerald-400", bg: "from-emerald-500/15 to-transparent", border: "border-emerald-500/30" },
    { to: "/training?theme=mateIn2", icon: Crosshair, title: "Mate in 2", desc: "Two-move forced mates.", color: "text-blue-400", bg: "from-blue-500/15 to-transparent", border: "border-blue-500/30" },
    { to: "/training?theme=mateIn3", icon: Crosshair, title: "Mate in 3", desc: "Three-move calculation drills.", color: "text-purple-400", bg: "from-purple-500/15 to-transparent", border: "border-purple-500/30" },
    { to: "/training?theme=endgame", icon: Brain, title: "Endgame Drills", desc: "K+P, R+P, opposition, zugzwang.", color: "text-orange-400", bg: "from-orange-500/15 to-transparent", border: "border-orange-500/30" },
    { to: "/training?mode=survival", icon: Flame, title: "Combo Trainer", desc: "Chain solves. 3 mistakes and out.", color: "text-red-400", bg: "from-red-500/15 to-transparent", border: "border-red-500/30" },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-primary/30" />
        <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" /> Training
        </h2>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-primary/30" />
      </div>
      <p className="text-center text-muted-foreground text-sm mb-6 max-w-2xl mx-auto">
        Pure tactical drills — no courses, no theory. Solve, streak, level up.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t, i) => (
          <motion.div
            key={t.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
          >
            <Link
              to={t.to}
              className={`group block rounded-xl border ${t.border} bg-gradient-to-br ${t.bg} p-5 hover:shadow-[0_0_30px_hsl(var(--primary)/0.18)] transition-all`}
            >
              <div className="flex items-start gap-3">
                <div className={`shrink-0 w-11 h-11 rounded-xl bg-card/60 border border-border/40 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <t.icon className={`w-5 h-5 ${t.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-sm font-bold text-foreground mb-0.5">{t.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{t.desc}</p>
                </div>
                <ChevronRight className={`w-4 h-4 ${t.color} shrink-0 group-hover:translate-x-1 transition-transform`} />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ──── Course Detail (Chapter Overview) ──── */
function CourseDetail({ course, onBack, onSelectLesson, isCompleted, isBookmarked, getCourseProgress }: {
  course: Course;
  onBack: () => void;
  onSelectLesson: (idx: number) => void;
  isCompleted: (id: string) => boolean;
  isBookmarked: (id: string) => boolean;
  getCourseProgress: (courseId: string, total: number) => { completed: number; total: number; percent: number };
}) {
  const Icon = ICON_MAP[course.icon] || BookOpen;
  const lvl = LEVEL_CONFIG[course.level];
  const prog = getCourseProgress(course.id, course.lessons.length);
  const isMasterclass = course.tier === "masterclass";

  const getLessonStatus = (idx: number) => {
    const completed = isCompleted(course.lessons[idx]!.id);
    // All courses now use browse-anywhere card grid (no sequential locks)
    return { completed, premiumLocked: false, sequentialLocked: false, locked: false };
  };

  // Difficulty tag — distributes Easy/Medium/Advanced across the lesson list
  const variationDifficulty = (idx: number): { label: string; color: string; bg: string; border: string } => {
    const total = course.lessons.length;
    const ratio = total <= 1 ? 0 : idx / (total - 1);
    if (ratio < 0.34) return { label: "Easy", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" };
    if (ratio < 0.67) return { label: "Medium", color: "text-primary", bg: "bg-primary/10", border: "border-primary/30" };
    return { label: "Advanced", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" };
  };

  const hasVideo = (_id: string) => false;
  const hasExercise = (id: string) => !!(LESSON_MOVES[id] || course.lessons.find(l => l.id === id)?.fen || course.lessons.find(l => l.id === id)?.practiceLine);

  // Find next uncompleted lesson
  const nextLessonIdx = course.lessons.findIndex((l) => !isCompleted(l.id));
  const allCompleted = nextLessonIdx === -1;

  // Render a single lesson card (shared between flat & chapter-grouped layouts)
  const renderLessonCard = (lesson: typeof course.lessons[number], idx: number) => {
    const status = getLessonStatus(idx);
    const diff = variationDifficulty(idx);
    const bookmarked = isBookmarked(lesson.id);
    const exercise = hasExercise(lesson.id);
    const cleanTitle = lesson.title.replace(/^(Variation|Chapter|Lesson|Line)\s+\d+:\s*/i, "");
    const moveLine =
      lesson.content.match(/Sequence:\s*(.*?)\. Play through/)?.[1] ||
      lesson.keyPoints[0]?.replace(/^Memorize the line:\s*/i, "") ||
      "";

    return (
      <motion.button
        key={lesson.id}
        onClick={() => onSelectLesson(idx)}
        className={`group relative rounded-xl border p-5 text-left transition-all overflow-hidden ${
          status.completed
            ? "border-green-500/30 bg-card hover:border-green-500/50"
            : "border-border/50 bg-card hover:border-primary/50 hover:shadow-[0_0_25px_hsl(var(--primary)/0.2)]"
        }`}
        whileHover={{ y: -3 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <div className={`absolute top-0 left-0 right-0 h-0.5 ${
          status.completed ? "bg-green-500/60" : "bg-primary/60"
        }`} />
        <div className="flex items-center justify-between mb-3">
          <span className={`flex items-center justify-center h-8 w-8 rounded-full text-xs font-bold ${
            status.completed ? "bg-green-500/20 text-green-400" : "bg-primary/15 text-primary"
          }`}>
            {status.completed ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
          </span>
          <Badge variant="outline" className={`text-[10px] ${diff.color} ${diff.bg} ${diff.border}`}>
            {diff.label}
          </Badge>
        </div>
        <h4 className="font-display text-sm font-bold text-foreground leading-tight mb-3 line-clamp-2 min-h-[2.4rem]">
          {cleanTitle}
        </h4>
        <p className="mb-4 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
          {moveLine}
        </p>
        <div className="flex items-center gap-1.5 mb-3 min-h-[18px]">
          {exercise && (
            <span className="inline-flex items-center gap-0.5 text-[9px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded-full">
              <Play className="w-2.5 h-2.5" /> Interactive
            </span>
          )}
          {bookmarked && (
            <span className="inline-flex items-center gap-0.5 text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
              <Bookmark className="w-2.5 h-2.5 fill-primary" /> Saved
            </span>
          )}
        </div>
        <Button size="sm" className="w-full" variant={status.completed ? "outline" : "default"}>
          <Play className="w-3 h-3 mr-1.5" />
          {status.completed ? "Review" : "Start"}
        </Button>
      </motion.button>
    );
  };


  return (
    <div className="max-w-6xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> All Courses
      </button>

      {/* Course Header Card */}
      <div className="rounded-xl border border-border/50 bg-gradient-to-br from-card via-card to-muted/20 overflow-hidden mb-8">
        {/* Accent bar */}
        <div className={`h-1.5 w-full ${course.tier === "free" ? "bg-green-500/60" : "bg-primary/60"}`} />

        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4 mb-5">
            <div className={`rounded-xl ${lvl.bg} p-3.5 shrink-0`}>
              <Icon className={`h-7 w-7 ${lvl.color}`} />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight">{course.title}</h2>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider ${lvl.color}`}>
                  <lvl.icon className="w-3 h-3" /> {course.level}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> {course.lessons.length} chapters
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> ~{Math.ceil(course.lessons.length * 5)} min
                </span>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground text-sm leading-relaxed mb-5">{course.description}</p>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{prog.completed} of {prog.total} chapters completed</span>
              <span className="font-mono font-bold text-primary">{prog.percent}%</span>
            </div>
            <Progress value={prog.percent} className="h-2.5" />
          </div>

          {/* Quick action */}
          {!allCompleted && nextLessonIdx >= 0 && (
            <Button
              className="mt-5"
              onClick={() => onSelectLesson(nextLessonIdx)}
            >
              <Play className="w-4 h-4 mr-2" />
              {prog.completed > 0 ? "Continue Learning" : "Start Chapter 1"}
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          )}
          {allCompleted && (
            <div className="mt-5 flex items-center gap-2 text-green-400 text-sm font-medium">
              <Trophy className="w-5 h-5" /> Course completed! 🏆
            </div>
          )}
        </div>
      </div>

      {/* Chapter List */}
      <h3 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        {isMasterclass ? "Variations" : "Chapters"}
      </h3>

      {/* Group lessons by chapter (if defined). Otherwise: single flat grid. */}
      {(() => {
        const hasChapters = course.lessons.some((l) => l.chapter);
        if (!hasChapters) {
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {course.lessons.map((lesson, idx) => renderLessonCard(lesson, idx))}
            </div>
          );
        }
        // Build ordered list of chapters preserving lesson order
        const chapters: { name: string; items: { lesson: typeof course.lessons[number]; idx: number }[] }[] = [];
        course.lessons.forEach((lesson, idx) => {
          const name = lesson.chapter || "Other";
          let group = chapters.find((c) => c.name === name);
          if (!group) {
            group = { name, items: [] };
            chapters.push(group);
          }
          group.items.push({ lesson, idx });
        });
        return (
          <div className="space-y-10">
            {chapters.map((ch, ci) => (
              <section key={ch.name}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/15 text-primary text-xs font-bold">
                    {ci + 1}
                  </span>
                  <h4 className="font-display text-base sm:text-lg font-semibold text-foreground">
                    {ch.name}
                  </h4>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {ch.items.length} line{ch.items.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ch.items.map(({ lesson, idx }) => renderLessonCard(lesson, idx))}
                </div>
              </section>
            ))}
          </div>
        );
      })()}

    </div>
  );
}

/* ──── Lesson View ──── */
function LessonView({ course, lessonIdx, onBack, onNext, onPrev, isCompleted: isCompletedFn, isBookmarked: isBookmarkedFn, onMarkComplete, onToggleBookmark }: {
  course: Course;
  lessonIdx: number;
  onBack: () => void;
  onNext: () => void;
  onPrev: () => void;
  isCompleted: (id: string) => boolean;
  isBookmarked: (id: string) => boolean;
  onMarkComplete: (courseId: string, lessonId: string) => void;
  onToggleBookmark: (courseId: string, lessonId: string) => void;
}) {
  
  const [showVideo, setShowVideo] = useState(false);
  const lesson = course.lessons[lessonIdx]!;
  const totalLessons = course.lessons.length;
  const completed = isCompletedFn(lesson.id);
  const bookmarked = isBookmarkedFn(lesson.id);
  const videoUrl = null;

  const lessonData = LESSON_MOVES[lesson.id];
  const isMasterclass = course.tier === "masterclass";
  const variations: LessonVariation[] = useMemo(() => {
    // 1. Validated MasterKurs lines — ALWAYS start from the initial chess position.
    const validated = MASTERCLASS_VALIDATED_LINES[lesson.id];
    if (validated?.sans?.length) {
      const moves: MoveStep[] = validated.sans.map((san) => ({
        san,
        explanation: `${san} — main course move.`,
      }));
      // startFen undefined → board opens from move 0 every time.
      return [{ name: lesson.title, moves }];
    }
    // 2. PracticeLine reconstructed
    const practiceVariation = buildPracticeLineVariation(lesson);
    if (practiceVariation?.moves.length) return [practiceVariation];
    // 3. Explicit lesson variations
    if (lessonData?.variations && lessonData.variations.length > 0) return lessonData.variations;
    if (lessonData?.moves?.length) return [{ name: "", ...(lessonData.startFen !== undefined ? { startFen: lessonData.startFen } : {}), moves: lessonData.moves }];
    // 4. Static FEN fallback (non-MasterKurs only)
    if (!isMasterclass && lesson.fen) return [{ name: "Position", startFen: lesson.fen, moves: [] }];
    return [{ name: "Starting position", moves: [] }];
  }, [lesson, lessonData, isMasterclass]);

  const hasExercise = variations.length > 0;

  return (
    <div className="max-w-3xl lg:max-w-6xl xl:max-w-7xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to {course.title}
      </button>

      {/* Chapter header */}
      <div className="rounded-xl border border-border/50 bg-card p-5 mb-6">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={`rounded-full px-2 py-0.5 font-medium text-[10px] uppercase tracking-wider ${LEVEL_CONFIG[course.level].bg} ${LEVEL_CONFIG[course.level].color}`}>
              {course.level}
            </span>
            <span>Chapter {lessonIdx + 1} / {totalLessons}</span>
            {completed && (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" /> Done
              </Badge>
            )}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(course.id, lesson.id); }}
            className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark chapter"}
          >
            {bookmarked ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5 text-muted-foreground hover:text-primary" />}
          </button>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground mb-2">{lesson.title}</h2>

        {/* Chapter progress */}
        <Progress value={((lessonIdx + 1) / totalLessons) * 100} className="h-1.5" />
      </div>

      {/* Video lesson (auto-playing board) */}
      {(variations[0]?.moves?.length ?? 0) > 0 && (
        <div className="mb-6">
          <AutoBoardPlayer
            startFen={variations[0]!.startFen}
            moves={variations[0]!.moves}
            orientation={["masterkurs-najdorf", "masterkurs-caro-kann", "masterkurs-kid", "masterkurs-kalashnikov"].includes(course.id) ? "black" : "white"}
            onTryIt={() => document.getElementById("exercise-section")?.scrollIntoView({ behavior: "smooth" })}
          />
        </div>
      )}

      {/* Lesson content */}
      <div className="rounded-xl border border-border/50 bg-card p-6 mb-6">
        <h3 className="font-display text-base font-semibold text-foreground mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" /> Lesson Content
        </h3>
        <p className="text-foreground leading-relaxed text-base">{lesson.content}</p>
      </div>

      {/* Key points */}
      {lesson.keyPoints.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-card p-6 mb-6">
          <h3 className="font-display text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-primary" /> Key Takeaways
          </h3>
          <ul className="space-y-2">
            {lesson.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0 mt-0.5" /> {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Interactive board exercise */}
      {hasExercise && (() => {
        // Color side this course is taught from. Black-side openings flip the board.
        const blackSideCourses = new Set([
          "masterkurs-najdorf",
          "masterkurs-caro-kann",
          "masterkurs-kid",
          "masterkurs-kalashnikov",
        ]);
        const orientation: "white" | "black" = blackSideCourses.has(course.id) ? "black" : "white";
        return (
          <div id="exercise-section" className="mb-6">
            <h3 className="font-display text-base font-semibold text-foreground mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" /> Interactive Exercise
            </h3>
            <VariationsExercise variations={variations} {...(!isMasterclass && lesson.fen !== undefined ? { fallbackFen: lesson.fen } : {})} orientation={orientation} courseId={course.id} courseTitle={course.title} />
          </div>
        );
      })()}

      {/* AI Feedback */}
      <AIFeedbackPanel lesson={lesson} />

      {/* Mark as Complete + Navigation */}
      <div className="space-y-3 mt-8">
        {!completed && (
          <Button
            onClick={() => {
              onMarkComplete(course.id, lesson.id);
              toast({ title: "Chapter completed! 🎉", description: `"${lesson.title}" marked as complete.` });
            }}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
            size="lg"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" /> Mark as Complete
          </Button>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={onPrev} disabled={lessonIdx === 0} className="flex-1">
            <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Previous
          </Button>
          <Button
            onClick={() => {
              if (!completed) onMarkComplete(course.id, lesson.id);
              onNext();
            }}
            disabled={lessonIdx === totalLessons - 1}
            className="flex-1"
          >
            {lessonIdx === totalLessons - 1 ? "Course Complete! 🏆" : "Next Chapter"}
            {lessonIdx < totalLessons - 1 && <ChevronRight className="ml-1 h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ──── Main Page ──── */
type View = "list" | "course" | "lesson";

const Learn = () => {
  const { user } = useAuth();
  const [view, setView] = useState<View>("list");
  const [tab, setTab] = useState<LearnTab>("masters");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [lessonIdx, setLessonIdx] = useState(0);
  const {
    streak, bookmarks: bookmarkData, loading,
    markComplete, toggleBookmark, isCompleted, isBookmarked, getCourseProgress,
  } = useLessonProgress();

  const goToLesson = useCallback((courseId: string, lessonId: string) => {
    const course = COURSES.find((c) => c.id === courseId);
    if (!course) return;
    const idx = course.lessons.findIndex((l) => l.id === lessonId);
    if (idx < 0) return;
    setSelectedCourse(course);
    setLessonIdx(idx);
    setView("lesson");
  }, []);

  // Calculate completed courses
  const completedCourses = useMemo(() => {
    return COURSES.filter(c => {
      const prog = getCourseProgress(c.id, c.lessons.length);
      return prog.percent === 100;
    }).length;
  }, [getCourseProgress]);

  const TABS: { key: LearnTab; label: string; icon: React.ElementType }[] = [
    { key: "masters",  label: "Master Courses", icon: Crown },
  ];

  return (
    <div className="min-h-screen bg-background grid-bg">
      <Seo title={"Learn Chess — Master Courses, Openings & Training | MasterChess"} description={"Master courses, opening trees, and tactical training drills. Learn chess by playing — no static lessons."} path="/learn" type="website" jsonLd={{ "@context": "https://schema.org", "@type": "Course", name: "MasterChess Learn", description: "Master courses, openings and training drills covering tactics, strategy and endgames.", provider: { "@type": "Organization", name: "MasterChess", sameAs: "https://masterchess-live.lovable.app" } }} />
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 pt-24 pb-16">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground text-center mb-2 uppercase tracking-wider">
          Learn <span className="text-gradient-neon">Chess</span>
        </h1>
        <p className="text-center text-muted-foreground mb-6 max-w-md mx-auto text-sm">
          {view === "list" && "Openings, Master Courses & Training — pick your path."}
          {view === "course" && selectedCourse && `${selectedCourse.title} — ${selectedCourse.lessons.length} chapters`}
          {view === "lesson" && selectedCourse && `${selectedCourse.title} — Chapter ${lessonIdx + 1}`}
        </p>

        {view === "list" && user && !loading && (
          <>
            <StatsDashboard streak={streak} totalCourses={COURSES.length} completedCourses={completedCourses} />
            <BookmarkedPanel bookmarks={bookmarkData} onGoToLesson={goToLesson} />
          </>
        )}

        {view === "list" && (
          <div className="mb-8 flex justify-center">
            <div className="inline-flex rounded-xl border border-border/50 bg-card/60 p-1 shadow-sm backdrop-blur-sm overflow-x-auto max-w-full">
              {TABS.map(({ key, label, icon: TabIcon }) => {
                const active = tab === key;
                return (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                      active
                        ? "bg-gradient-to-r from-primary to-yellow-400 text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === "list" && (
          <CourseList
            tab={tab}
            onSelectCourse={(course) => { setSelectedCourse(course); setView("course"); }}
            getCourseProgress={getCourseProgress}
          />
        )}
        {view === "course" && selectedCourse && (
          <CourseDetail
            course={selectedCourse}
            onBack={() => setView("list")}
            onSelectLesson={(idx) => { setLessonIdx(idx); setView("lesson"); }}
            isCompleted={isCompleted}
            isBookmarked={isBookmarked}
            getCourseProgress={getCourseProgress}
          />
        )}
        {view === "lesson" && selectedCourse && (
          <LessonView
            course={selectedCourse}
            lessonIdx={lessonIdx}
            onBack={() => setView("course")}
            onNext={() => setLessonIdx((i) => Math.min(i + 1, selectedCourse.lessons.length - 1))}
            onPrev={() => setLessonIdx((i) => Math.max(i - 1, 0))}
            isCompleted={isCompleted}
            isBookmarked={isBookmarked}
            onMarkComplete={markComplete}
            onToggleBookmark={toggleBookmark}
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Learn;
