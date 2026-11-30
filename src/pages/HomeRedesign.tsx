import Seo from "@/components/Seo";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeProofRow from "@/components/HomeProofRow";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, Crown, Swords, Globe, GraduationCap, ArrowRight, Check, Clock, Palette } from "lucide-react";
import knightImg from "@/assets/home-golden-knight.jpg";
import boardImg from "@/assets/home-royal-board.jpg";
import shadowImg from "@/assets/home-shadow-set.jpg";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: "easeOut" },
} as const;

const goldText = "bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-transparent";
const goldBtn = "h-14 bg-gradient-to-b from-amber-300 to-amber-500 px-8 text-base font-extrabold uppercase tracking-wide text-black shadow-[0_10px_40px_-10px_rgba(251,191,36,0.7)] hover:from-amber-200 hover:to-amber-400";

const modes = [
  { to: "/play/online", icon: Globe, title: "Play Online", text: "Challenge real players in live games.", cta: "Find a game" },
  { to: "/play", icon: Swords, title: "Play Against Bots", text: "Pick a bot at your level and sharpen your play.", cta: "Choose a bot" },
  { to: "/endgames", icon: GraduationCap, title: "Master Your Skills", text: "Endgame drills, daily challenges and lessons.", cta: "Start training" },
];

export default function Index() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Seo
        title="MasterChess — Play Free Online Chess"
        description="Play free online chess on MasterChess: instant games, bots, endgame training and the Royal Takeover event."
        path="/"
        type="website"
      />
      <Navbar />

      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-black">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,rgba(251,191,36,0.16),transparent_55%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pb-12 pt-10 md:grid-cols-2 md:pb-20 md:pt-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="order-2 text-center md:order-1 md:text-left">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-amber-300/80">Free · No ads · No engine help</p>
              <h1 className="font-display text-[clamp(2.75rem,9vw,5.75rem)] font-black uppercase leading-[0.9] tracking-tight">
                Master <br className="hidden md:block" />
                <span className={goldText}>your game.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground md:mx-0">
                Play. Compete. Improve. Unlock your chess universe.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
                <Button asChild size="lg" className={goldBtn}>
                  <Link to="/play-guest"><Play className="mr-2 h-5 w-5 fill-current" /> Play Chess</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-14 border-amber-300/40 px-8 text-base font-bold uppercase tracking-wide hover:bg-amber-400/10">
                  <Link to="/signup"><Crown className="mr-2 h-5 w-5" /> Create free account</Link>
                </Button>
              </div>
              <HomeProofRow />
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="order-1 mx-auto w-full max-w-[18rem] sm:max-w-sm md:order-2 md:max-w-none">
              <motion.img
                src={knightImg}
                alt="Golden chess knight"
                width={1024}
                height={1024}
                fetchPriority="high"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-full [mask-image:radial-gradient(circle,black_55%,transparent_72%)]"
              />
            </motion.div>
          </div>
        </section>

        {/* ROYAL TAKEOVER */}
        <section className="px-4 py-16 md:py-24">
          <motion.div {...fadeUp} className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-amber-300/25">
            <img src={boardImg} alt="Black and gold chessboard" width={1280} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />
            <div className="relative max-w-xl p-7 sm:p-12 md:p-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Clock className="h-3.5 w-3.5" /> Limited event
              </span>
              <h2 className="mt-5 font-display text-4xl font-black uppercase leading-none sm:text-6xl">
                The Royal <span className={goldText}>Takeover</span>
              </h2>
              <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.2em] text-amber-200">7 days. 7 hours. The entire shop. Free.</p>
              <p className="mt-4 text-muted-foreground">
                Play for 60 minutes each day for 7 days and unlock exclusive chess cosmetics completely free.
              </p>
              <Button asChild size="lg" className={`mt-8 ${goldBtn}`}>
                <Link to="/shop">Explore the event <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* PLAY YOUR WAY */}
        <section className="px-4 pb-16 md:pb-24">
          <div className="mx-auto max-w-6xl">
            <motion.h2 {...fadeUp} className="text-center font-display text-3xl font-black uppercase sm:text-5xl">
              Your next game <span className={goldText}>starts here.</span>
            </motion.h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {modes.map((m, i) => (
                <motion.div key={m.to} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }}>
                  <Link to={m.to} className="group flex h-full flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-card to-black p-7 transition hover:-translate-y-1 hover:border-amber-300/50 hover:shadow-[0_20px_60px_-25px_rgba(251,191,36,0.6)]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10 ring-1 ring-amber-300/30">
                      <m.icon className="h-6 w-6 text-amber-300" />
                    </div>
                    <h3 className="mt-5 text-xl font-extrabold uppercase tracking-wide">{m.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-muted-foreground">{m.text}</p>
                    <span className="mt-6 inline-flex items-center text-sm font-bold uppercase tracking-wide text-amber-300">
                      {m.cta} <ArrowRight className="ml-1.5 h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CUSTOMIZATION */}
        <section className="border-y border-white/5 bg-black px-4 py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
            <motion.img {...fadeUp} src={shadowImg} alt="Obsidian chess pieces with gold edges" width={1024} height={768} loading="lazy" className="w-full rounded-2xl" />
            <motion.div {...fadeUp} className="text-center md:text-left">
              <Palette className="mx-auto h-8 w-8 text-amber-300 md:mx-0" />
              <h2 className="mt-4 font-display text-3xl font-black uppercase sm:text-5xl">
                Make chess <span className={goldText}>your own.</span>
              </h2>
              <p className="mt-4 text-muted-foreground">
                Unlock boards, pieces, profile cosmetics and exclusive rewards as you explore MasterChess.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                {["Boards", "Pieces", "Effects", "Frames", "Avatars", "Titles"].map((c) => (
                  <span key={c} className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-muted-foreground">{c}</span>
                ))}
              </div>
              <Button asChild size="lg" variant="outline" className="mt-8 h-14 border-amber-300/40 px-8 font-bold uppercase tracking-wide hover:bg-amber-400/10">
                <Link to="/shop">Explore collection <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* REGISTRATION */}
        <section className="px-4 py-16 md:py-24">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl rounded-3xl border border-amber-300/25 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.14),transparent_70%)] p-8 text-center sm:p-14">
            <h2 className="font-display text-3xl font-black uppercase sm:text-5xl">
              Your chess journey <span className={goldText}>starts here.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Create your free account to save your progress, track your rating, collect rewards and unlock your MasterChess experience.
            </p>
            <ul className="mx-auto mt-7 grid max-w-lg gap-3 text-left sm:grid-cols-3 sm:text-center">
              {["Save your chess progress", "Unlock rewards", "Build your chess profile"].map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm font-semibold sm:flex-col">
                  <Check className="h-5 w-5 shrink-0 text-amber-300" /> {b}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className={goldBtn}>
                <Link to="/signup">Create free account</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="h-14 px-8 font-bold uppercase tracking-wide">
                <Link to="/play-guest">Play as guest</Link>
              </Button>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
