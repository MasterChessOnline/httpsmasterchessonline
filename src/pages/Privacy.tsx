import Seo from "@/components/Seo";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Shield } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const sections = [
  { title: "Information We Collect", text: "We collect information you provide when creating an account (email, display name) and gameplay data (ratings, game history) to deliver and improve our services." },
  { title: "How We Use Your Information", text: "Your data is used to provide chess games, track progress, maintain leaderboards, and improve our platform. We never sell your personal information to third parties." },
  { title: "Cookies and Browser Storage", text: "We keep you signed in and remember your settings using storage in your browser. Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days." },
  { title: "Visit Statistics", text: "We use Lovable's analytics to understand how the site is used. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify visitors. It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks. Detailed data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. Lovable's privacy policy (lovable.dev/privacy) explains how it handles it. Where we ask first, we record clicks only after you accept. Elsewhere, we record them until you say no. If your browser sends a Global Privacy Control signal, we never record them. Your choice is saved in your browser for 6 months after you reject and 12 months after you accept. We count basic visit statistics for every visitor, whatever you choose on our cookie banner: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you." },
  { title: "Advertising Measurement", text: "We advertise MasterChess on Google. To see whether those ads work, the website loads Google's advertising tag, which sets cookies and reads the ad click identifier when you arrive from an ad, and tells Google Ads when a guest game is started. Google receives this data and uses it to measure our ads and to choose who sees them. Where we ask first, this happens only after you accept advertising. Elsewhere, it happens until you say no. If your browser sends a Global Privacy Control signal, it never happens, and it never happens inside our mobile app. You can change your choice at any time under Cookie settings at the bottom of the page." },
  { title: "Payments", text: "Support payments on the website are handled by Stripe. Your card details go to Stripe and never reach us." },
  { title: "Contact", text: 'For privacy-related questions, please reach out via our Contact page.' },
];

const Privacy = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <Seo title={"Privacy Policy — MasterChess"} description={"How MasterChess collects, uses and protects your data."} path="/privacy" type="website" />
    <Navbar />
    <main className="flex-1 container mx-auto px-6 py-24 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-12"
      >
        <motion.div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-5"
          whileHover={{ rotate: 8, scale: 1.1 }}
        >
          <Shield className="h-7 w-7 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground">Privacy Policy</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </p>
      </motion.div>

      <div className="space-y-6">
        {sections.map((s, i) => (
          <ScrollReveal key={s.title} delay={i * 0.08}>
            <div className="rounded-xl border border-border/30 glass-4d p-5 hover:border-primary/20 transition-all duration-300">
              <h2 className="text-lg font-semibold text-foreground mb-2">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {s.title === "Contact" ? (
                  <>For privacy-related questions, please reach out via our <a href="/contact" className="text-primary hover:underline">Contact page</a>.</>
                ) : s.text}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </main>
    <Footer />
  </div>
);

export default Privacy;
