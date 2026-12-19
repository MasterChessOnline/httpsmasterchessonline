import { Link } from "@/lib/router-compat";
import { ArrowRight, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import boardImg from "@/assets/home-royal-board.jpg";
import { useAuth } from "@/contexts/AuthContext";
import { trackSignupCta } from "@/lib/funnel";

/** Master Token event teaser on the home page; links to /shop. */
export default function RoyalTakeoverSection() {
  const { user } = useAuth();
  return (
    <section aria-labelledby="royal-title" className="home-event relative isolate overflow-hidden border-y border-primary/25">
        <img src={boardImg} alt="Golden chess pieces on a gold and black board" width={1280} height={720} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="home-event-shade" />
        <div className="relative mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="max-w-xl">
          <p className="flex items-center gap-2 text-sm font-bold uppercase text-primary"><Crown className="h-4 w-4 shrink-0" /> MasterChess · Master Token</p>
          <h2 id="royal-title" className="home-display mt-4 text-3xl uppercase leading-tight sm:text-4xl">
            7 days. 7 hours.<br />The entire shop.<br />Plus PGN courses.<br /><span className="home-gold">Free.</span>
          </h2>
          <p className="home-secondary-copy mt-4 max-w-sm text-sm leading-relaxed">
            Create a free account. Stay active for the next 7 consecutive days: play at least 1 hour every day. Earn your Master Token and get the whole cosmetic shop free, plus original PGN courses to keep. Days are counted in UTC.
          </p>
          <ul className="home-secondary-copy mt-3 space-y-1 text-sm">
            <li>Every chessboard · Every piece set</li>
            <li>Opening, tactics and endgame lessons · Annotated PGN packs</li>
            <li>PGN files compatible with ChessBase · No subscription</li>
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 px-6 font-bold">
              <Link to={user ? "/shop" : "/signup"} onClick={user ? undefined : () => trackSignupCta("home_master_token")}>
                {user ? "View my Token progress" : "Create free account"}<ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="link" className="px-0"><Link to="/shop">See all rewards<ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          </div>
        </div>
    </section>
  );
}
