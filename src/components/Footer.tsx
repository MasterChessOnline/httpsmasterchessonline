import React from "react";
import { Crown, Instagram, Youtube, Share2, Star } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { motion } from "framer-motion";
import BrandLogo from "@/components/BrandLogo";
import { openCookieSettings } from "@/components/CookieConsent";
import ShareSiteStrip from "@/components/ShareSiteStrip";
import DonationProgressBar from "@/components/DonationProgressBar";

import { useGoogleReview, trackReviewClick } from "@/lib/google-review";

const baseSocialLinks = [
  { icon: Instagram, href: "https://www.instagram.com/masterchess.live", label: "Instagram", color: "hover:text-pink-400" },
  { icon: Youtube, href: "https://www.youtube.com/channel/UC8W92XBMdu20Z0tKBbwsaWA", label: "YouTube", color: "hover:text-red-400" },
  { icon: Share2, href: "https://www.tiktok.com/@masterchess.live", label: "TikTok", color: "hover:text-cyan-400" },
];

const Footer = React.forwardRef<HTMLElement>((_props, ref) => {
  const { reviewUrl } = useGoogleReview();
  const socialLinks = [
    ...baseSocialLinks,
    { icon: Star, href: reviewUrl, label: "Review us on Google", color: "hover:text-amber-400" },
  ];
  return (
  <footer ref={ref} className="site-footer relative border-t border-border/30 bg-card/40 backdrop-blur-sm py-12 overflow-hidden">
    {/* Subtle ambient glow */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, hsl(43 90% 55% / 0.02), transparent 70%)" }} />
    {/* Gold edge line */}
    <div className="absolute top-0 left-10% right-10% h-px" style={{ background: "linear-gradient(90deg, transparent, hsl(43 90% 55% / 0.1), transparent)" }} />

    <div className="container mx-auto px-6 relative">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-3 group">
            <BrandLogo size="sm" shimmer={false} />
            <span className="font-display text-base font-bold text-foreground uppercase tracking-wider">
              Master<span className="text-gradient-gold">Chess</span>
            </span>
          </Link>
          <p className="text-xs text-muted-foreground leading-relaxed">
            More Than Chess. Build Your Legacy.
          </p>
          <div className="flex gap-3 mt-3">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                onClick={() => s.label === "Review us on Google" && trackReviewClick("footer")}
                className={`w-8 h-8 rounded-lg bg-zinc-800/60 flex items-center justify-center text-muted-foreground ${s.color} hover:scale-110 transition-all`}
              >
                <s.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
        {[
          {
            title: "Play",
            links: [
              { label: "Play Online", href: "/play/online" },
              { label: "Play vs AI", href: "/play" },
              { label: "Tournaments", href: "/tournaments" },
              { label: "MasterChess TV", href: "/tv" },
              { label: "Spectate", href: "/spectate" },
            ],
          },
          {
            title: "Learn",
            links: [
              { label: "Prep Scout", href: "/prep" },
              { label: "Opening Repertoire Scout", href: "/prep/opening-repertoire" },
              { label: "Analysis", href: "/analysis" },
              { label: "Study Boards", href: "/study" },
              { label: "Daily Puzzle", href: "/puzzles" },
            ],
          },
          {
            title: "Compete",
            links: [
              { label: "Leaderboard", href: "/leaderboard" },
              { label: "Achievements", href: "/achievements" },
              { label: "Friends", href: "/friends" },
              { label: "Community", href: "/community" },
              { label: "Chess World Map", href: "/chess-map" },
              { label: "Live · DailyChess_12", href: "/live" },
              { label: "About", href: "/about" },
              { label: "Fair Play", href: "/fair-play" },
              { label: "Invite Friends", href: "/referrals" },
              { label: "Confession Booth", href: "/confessions" },
              { label: "Promote", href: "/promo" },
              { label: "Press Kit", href: "/press-kit" },
              { label: "Manifesto", href: "/manifesto" },
              { label: "Roadmap", href: "/roadmap" },
              { label: "Discord", href: "/discord" },
              { label: "Bot Wars", href: "/bot-wars" },
              { label: "The Successors", href: "/successors" },
              { label: "Become a Streamer", href: "/streamers/apply" },
              { label: "Sponsor a Tournament", href: "/sponsor-a-tournament" },
            ],
          },
        ].map((section) => (
          <div key={section.title}>
            <h4 className="font-display text-xs font-semibold text-foreground mb-3 uppercase tracking-widest">{section.title}</h4>
            <div className="flex flex-col gap-2">
              {section.links.map((link) => (
                <Link key={`${section.title}-${link.label}-${link.href}`} to={link.href} className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 max-w-md mx-auto">
        <DonationProgressBar variant="inline" />
      </div>

      <ShareSiteStrip />

      <div className="border-t border-border/30 pt-6 mt-8 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-[10px] text-muted-foreground">© {new Date().getFullYear()} MasterChess. All rights reserved.</p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
          {[
            { label: "Privacy", href: "/privacy" },
            { label: "Terms", href: "/terms" },
            { label: "Press", href: "/press" },
            { label: "Investors", href: "/pitch" },
            { label: "Streamers", href: "/streamers" },
            { label: "Contact", href: "/contact" },
          ].map((link) => (
            <Link key={link.href} to={link.href} className="text-[10px] text-muted-foreground hover:text-primary transition-colors">
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openCookieSettings}
            className="text-[10px] text-muted-foreground hover:text-primary transition-colors"
          >
            Cookie settings
          </button>
        </div>
      </div>

      {/* Signature — quiet, personal, ends the page on a human note */}
      <Link
        to="/about"
        className="group mt-6 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground/50 hover:text-primary/80 transition-colors"
      >
        <span>Crafted with passion</span>
        <motion.span
          aria-hidden
          className="inline-flex items-center justify-center"
          whileHover={{ rotate: 360, scale: 1.15 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <Crown className="h-3 w-3 text-primary/70 group-hover:text-primary transition-colors" style={{ filter: "drop-shadow(0 0 4px hsl(43 90% 55% / 0.45))" }} />
        </motion.span>
        <span className="text-primary/60 group-hover:text-primary/90 transition-colors">MasterChess</span>
      </Link>
    </div>
  </footer>
  );
});
Footer.displayName = "Footer";

export default Footer;
