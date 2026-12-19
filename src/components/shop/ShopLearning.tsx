import { useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { ArrowLeft, ArrowRight, BookOpen, Check, Download, RotateCcw } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import ChessBoard from "@/components/chess/ChessBoard";
import { SHOP_LESSONS, PGN_PACKS, packPgn, type ShopLesson } from "@/lib/shop-learning";

function downloadPgn(id: string, ids: string[]) {
  const url = URL.createObjectURL(new Blob([packPgn(ids)], { type: "application/x-chess-pgn" }));
  const link = document.createElement("a"); link.href = url; link.download = `masterchess-${id}.pgn`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ShopLearning({ view }: { view: "courses" | "pgn" }) {
  const [active, setActive] = useState<ShopLesson | null>(null);
  return <section className="space-y-6" aria-label={view === "courses" ? "Free courses" : "Free PGN library"}>
    <div><h2 className="font-display text-3xl font-bold">{view === "courses" ? "Your free PGN courses." : "Your free chess library."}</h2><p className="mt-2 text-sm text-muted-foreground">Four original introductory lessons with move-by-move notes: openings, knight forks, back-rank mate and promotion. Included in your free shop collection and available now, without waiting for your Token. Download standard PGN files for ChessBase or other PGN readers. These are MasterChess lessons, not commercial ChessBase courses.</p>
      <Button className="mt-4" variant="outline" onClick={() => downloadPgn("all-courses", SHOP_LESSONS.map(lesson => lesson.id))}><Download />Download all courses · PGN</Button>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      {view === "courses" ? SHOP_LESSONS.map(lesson => <article key={lesson.id} className="rounded-lg border border-border bg-card p-5">
        <div className="flex justify-between gap-3"><BookOpen className="h-6 w-6 text-accent" /><span className="text-xs font-bold text-secondary">FREE</span></div>
        <h3 className="mt-4 text-lg font-bold">{lesson.title}</h3><p className="mt-2 text-sm text-muted-foreground">{lesson.theme}</p>
        <div className="mt-5 flex flex-wrap gap-2"><Button onClick={() => setActive(lesson)}>Start practice<ArrowRight /></Button><Button variant="outline" size="icon" aria-label={`Download ${lesson.title} PGN`} title="Download PGN" onClick={() => downloadPgn(lesson.id, [lesson.id])}><Download /></Button></div>
      </article>) : PGN_PACKS.map(pack => <article key={pack.id} className="flex flex-col rounded-lg border border-border bg-card p-5">
        <div className="flex justify-between"><Download className="h-6 w-6 text-primary" /><span className="text-xs font-bold text-secondary">FREE · PGN</span></div>
        <h3 className="mt-4 text-lg font-bold">{pack.title}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{pack.description}</p>
        <div className="mt-5 flex flex-wrap gap-2"><Button onClick={() => downloadPgn(pack.id, pack.lessonIds)}><Download />Download PGN</Button><Button variant="outline" asChild><Link to="/analysis">Open analysis<ArrowRight /></Link></Button></div>
      </article>)}
    </div>
    <Dialog open={!!active} onOpenChange={open => { if (!open) setActive(null); }}><DialogContent className="max-h-[95svh] max-w-lg overflow-y-auto">
      <DialogTitle>{active?.title}</DialogTitle><DialogDescription>{active?.theme}</DialogDescription>
      {active && <LessonPractice key={active.id} lesson={active} />}
    </DialogContent></Dialog>
  </section>;
}

function LessonPractice({ lesson }: { lesson: ShopLesson }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [feedback, setFeedback] = useState("");
  const game = useMemo(() => { const g = lesson.fen === "start" ? new Chess() : new Chess(lesson.fen); lesson.moves.slice(0, step).forEach(m => g.move(m)); return g; }, [lesson, step]);
  const last = game.history({ verbose: true }).at(-1);
  const complete = step === lesson.moves.length;
  const click = (square: Square) => {
    if (complete) return;
    if (game.get(square)?.color === game.turn()) { setSelected(square); setFeedback(""); return; }
    if (!selected) return;
    const copy = new Chess(game.fen());
    try {
      const move = copy.move({ from: selected, to: square, promotion: "q" });
      if (move.san !== lesson.moves[step]) { setFeedback("Legal move, but try the lesson's move."); return; }
      const next = step + 1; setStep(next); setSelected(null); setFeedback("");
      if (next === lesson.moves.length) { try { localStorage.setItem(`mc:course:${lesson.id}`, "completed"); } catch { /* optional persistence */ } }
    } catch { setFeedback("That move isn't legal. Try another square."); }
  };
  return <div className="space-y-4">
    <p className="text-sm leading-relaxed">{complete ? "Practice complete. Keep the PGN and try the pattern in your next game." : lesson.notes[step]}</p>
    <ChessBoard game={game} flipped={false} selectedSquare={selected} legalMoves={selected ? game.moves({ square: selected, verbose: true }).map(m => m.to) : []} lastMove={last ? { from: last.from, to: last.to } : null} isGameOver={complete} isPlayerTurn={!complete} onSquareClick={click} className="mx-auto w-full max-w-[min(100%,calc(95svh-19rem))]" />
    <p role="status" className="min-h-5 text-sm text-primary">{complete ? <span className="flex items-center gap-2"><Check className="h-4 w-4" />Completed</span> : feedback || `Move ${step + 1} of ${lesson.moves.length} · ${game.turn() === "w" ? "White" : "Black"} to move`}</p>
    <div className="flex justify-between gap-2"><Button variant="outline" size="icon" title="Previous move" aria-label="Previous move" disabled={step === 0} onClick={() => { setStep(s => s - 1); setSelected(null); setFeedback(""); }}><ArrowLeft /></Button><Button variant="outline" onClick={() => { setStep(0); setSelected(null); setFeedback(""); }}><RotateCcw />Restart</Button><Button onClick={() => downloadPgn(lesson.id, [lesson.id])}><Download />PGN</Button></div>
  </div>;
}