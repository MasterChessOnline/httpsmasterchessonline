import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import boardImg from "@/assets/home-royal-board.jpg";

const goldText = "bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-transparent";

/** Master Token event teaser on the home page; links to /shop. */
export default function RoyalTakeoverSection() {
  return (
    <section className="px-4 py-10 md:py-14">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-amber-300/25"
      >
        <img src={boardImg} alt="Black and gold chessboard" width={1280} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />
        <div className="relative max-w-xl p-7 sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
            <Clock className="h-3.5 w-3.5" /> Limited event
          </span>
          <h2 className="mt-5 font-display text-4xl font-black uppercase leading-none sm:text-5xl">
            The Royal <span className={goldText}>Takeover</span>
          </h2>
          <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.2em] text-amber-200">7 days. 7 hours. The entire shop. Free.</p>
          <p className="mt-4 text-muted-foreground">
            Play for 60 minutes each day for 7 days and unlock exclusive chess cosmetics completely free.
          </p>
          <Button asChild size="lg" className="mt-8 h-12 bg-gradient-to-b from-amber-300 to-amber-500 px-7 font-extrabold uppercase tracking-wide text-black hover:from-amber-200 hover:to-amber-400">
            <Link to="/shop">Explore the event <ArrowRight className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
