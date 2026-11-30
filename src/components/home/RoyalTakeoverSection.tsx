import { Link } from "react-router-dom";
import { ArrowRight, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import boardImg from "@/assets/home-royal-board.jpg";

/** Master Token event teaser on the home page; links to /shop. */
export default function RoyalTakeoverSection() {
  return (
    <section aria-labelledby="royal-title" className="home-event relative isolate overflow-hidden border-y border-primary/25">
        <img src={boardImg} alt="Golden chess pieces on a gold and black board" width={1280} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="home-event-shade" />
        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="max-w-xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-primary"><Crown className="h-4 w-4" /> Master Token · The Royal Takeover</p>
          <h2 id="royal-title" className="home-display mt-5 text-3xl uppercase leading-tight sm:text-5xl">
            7 days. 7 hours.<br />The entire shop.<br />Plus PGN courses.<br /><span className="home-gold">Free.</span>
          </h2>
          <p className="home-secondary-copy mt-4 max-w-sm text-sm leading-relaxed">
            Play for at least 60 minutes on each of 7 consecutive UTC days. Get every board and piece set free, plus original chess courses in PGN format to download and keep.
          </p>
          <ul className="home-secondary-copy mt-4 space-y-2 text-sm">
            <li>Every chessboard · Every piece set</li>
            <li>Opening, tactics and endgame lessons · Annotated PGN packs</li>
            <li>PGN files compatible with ChessBase · No subscription</li>
          </ul>
          <Button asChild size="lg" className="mt-6 h-12 px-6 font-bold">
            <Link to="/shop">Explore the event <ArrowRight className="ml-2 h-5 w-5" /></Link>
          </Button>
          </div>
        </div>
    </section>
  );
}
