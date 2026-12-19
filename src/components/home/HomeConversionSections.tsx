import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { trackSignupCta } from "@/lib/funnel";
import { Link } from "@/lib/router-compat";
import { ArrowRight, Check, Crown, Globe, Swords, Palette } from "lucide-react";
import shadowImg from "@/assets/home-shadow-set.jpg";

const modes = [
  { to: "/play/online", icon: Globe, title: "Play Online", label: "THE COMPETITION", text: "Real opponents. Live games. Every move counts.", cta: "Play online", accent: "text-accent" },
  { to: "/play", icon: Swords, title: "Play Against Bots", label: "YOUR NEXT CHALLENGE", text: "Choose your opponent. Find your level. Get better.", cta: "Choose a bot", accent: "text-primary" },
];

export default function HomeConversionSections() {
  const { user } = useAuth();
  const playPath = user ? "/play" : "/play-guest";
  const signup = () => trackSignupCta("home_conversion");
  return <>
        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="play-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase text-primary">Pick your opponent</p><h2 id="play-title" className="font-display font-bold mt-3 text-3xl sm:text-4xl">Your move.</h2></div>
            <Button asChild variant="link" className="px-0"><Link to="/endgames">Train your endgames<ArrowRight /></Link></Button>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {modes.map(({ to, icon: Icon, title, label, text, cta, accent }) => (
              <article key={to} className="glass-4d group flex min-h-[255px] flex-col rounded-lg border border-border p-6 transition duration-200 hover:border-primary/50">
                <div className="flex items-center justify-between"><Icon className={`h-7 w-7 ${accent}`} /><span className="text-xs font-semibold text-muted-foreground">{label}</span></div>
                <h3 className="font-display font-bold mt-5 text-2xl">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                <Button asChild variant="outline" className="mt-6 w-full justify-between border-border sm:w-fit sm:min-w-44"><Link to={to}>{cta}<ArrowRight /></Link></Button>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-card/20" aria-labelledby="collection-title">
          <div className="mx-auto grid max-w-6xl items-center gap-7 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-2 md:gap-12">
            <img src={shadowImg} alt="Shadow chess set with sculpted black pieces and gold details" width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase text-primary"><Palette className="h-4 w-4" /> The collection</p>
              <h2 id="collection-title" className="font-display font-bold mt-4 text-3xl sm:text-4xl">Your board.<br />Your pieces.<br /><span className="text-primary">Your signature.</span></h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">Build a look that's yours. Play an hour on each of 7 consecutive days for the entire cosmetic shop free, plus original PGN chess courses you can keep and open in ChessBase.</p>
              <p className="mt-4 text-xs font-semibold text-primary">Boards / Pieces / PGN courses</p>
              <Button asChild variant="outline" size="lg" className="mt-6 h-12 border-primary/35"><Link to="/shop">Explore the collection<ArrowRight /></Link></Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="account-title">
          <div className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
            <div>
              <Crown className="h-6 w-6 text-primary" />
              <h2 id="account-title" className="font-display font-bold mt-4 text-3xl sm:text-4xl">{user ? "Make every game count." : "Don't lose your next win."}</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{user ? "Keep building your rating, collect rewards and make your chess experience your own." : "Play as a guest. Stay for the journey. A free account keeps your progress and rewards in one place."}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg" className="h-12 px-6"><Link to={user ? "/dashboard" : "/signup"} onClick={user ? undefined : signup}>{user ? "View my progress" : "Create free account"}<ArrowRight /></Link></Button>
                <Button asChild variant="ghost" size="lg" className="h-12"><Link to={playPath}>{user ? "Play chess" : "Keep playing as guest"}</Link></Button>
              </div>
            </div>
            <ul className="grid gap-0 divide-y divide-border border-y border-border">
              {[{ title: "Save your progress", detail: "Your games and your chess journey." }, { title: "Track your rating", detail: "See how your play develops." }, { title: "Collect rewards", detail: "The whole cosmetic shop free, plus original PGN courses." }].map(({ title, detail }) => (
                <li key={title} className="flex gap-3 py-5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div></li>
              ))}
            </ul>
          </div>
        </section>
  </>;
}
