import UserContentMenu from "@/components/moderation/UserContentMenu";
import { useEffect, useRef, useState } from "react";
import { useParams, Link as RouterLink } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { User, Trophy, Swords, TrendingUp, Calendar, Edit, Settings, Camera, Loader2, Sparkles, Instagram } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import RankBadge from "@/components/RankBadge";
import TitleBadge from "@/components/TitleBadge";
import { useHasAward } from "@/hooks/use-has-award";
import StyleTwinCard from "@/components/StyleTwinCard";
import DailyKingCrown from "@/components/DailyKingCrown";
import { getRank as getRankFromLib } from "@/lib/ranks";
import { getTitle, getNextTitle, getTitleProgress } from "@/lib/titles";
import { findCountry } from "@/lib/countries";
import { Link } from "@/lib/router-compat";
import { analyzePersonality } from "@/lib/play-personality";
import StreakBadge from "@/components/StreakBadge";
import SupporterBadge from "@/components/SupporterBadge";
import SeasonBanner from "@/components/SeasonBanner";
import BadgeGrid from "@/components/BadgeGrid";
import AwardsPanel from "@/components/AwardsPanel";
import CoachBadge from "@/components/CoachBadge";
import PlayerVerifiedBadge from "@/components/PlayerVerifiedBadge";
import { getStreakState, type StreakState } from "@/lib/progression";

import RatingHistoryGraph, { type RatingPoint } from "@/components/RatingHistoryGraph";
import RankFrame from "@/components/profile/RankFrame";
import PresenceDot from "@/components/profile/PresenceDot";
import MainOpeningChip from "@/components/profile/MainOpeningChip";
import FollowStats from "@/components/profile/FollowStats";
import DiscoverPlayers from "@/components/profile/DiscoverPlayers";
import MasterCoinHistory from "@/components/profile/MasterCoinHistory";

interface ProfileData {
  id: string;
  user_id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio?: string | null;
  rating: number;
  bot_rating?: number;
  bot_games_played?: number;
  bot_games_won?: number;
  bot_games_lost?: number;
  bot_games_drawn?: number;
  games_played: number;
  games_won: number;
  games_lost: number;
  games_drawn: number;
  created_at: string;
  country?: string | null;
  country_flag?: string | null;
  peak_rating?: number;
  bot_peak_rating?: number;
  highest_title_key?: string | null;
  total_xp?: number;
}

interface GameHistory {
  id: string;
  white_player_id: string;
  black_player_id: string;
  result: string | null;
  time_control_label: string;
  created_at: string;
  status: string;
}

// Legacy local badge stub kept only for backward types — UI now uses BadgeGrid.

const Profile = () => {
  const { userId } = useParams();
  const { user, refreshProfile } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [games, setGames] = useState<GameHistory[]>([]);
  const [gamesError, setGamesError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [friendStatus, setFriendStatus] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [onlineHistory, setOnlineHistory] = useState<RatingPoint[]>([]);
  const [botHistory, setBotHistory] = useState<RatingPoint[]>([]);
  const [streak, setStreak] = useState<StreakState | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = user?.id === userId;
  const isVerifiedPlayer = useHasAward(userId, "verified");
  const [instagram, setInstagram] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) { setInstagram(null); return; }
    supabase.from("profiles").select("instagram").eq("user_id", userId).maybeSingle()
      .then(({ data }) => setInstagram((data as any)?.instagram ?? null));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;


    const loadProfile = async () => {
      if (isOwnProfile) {
        const { data } = await supabase.rpc("get_my_profile");
        const row = Array.isArray(data) ? data[0] : data;
        setProfileData(row as ProfileData | null);
        if (row) setEditName((row as ProfileData).display_name || "");
      } else {
        const safeCols = "id,user_id,username,display_name,avatar_url,rating,peak_rating,bio,country,country_flag,city_key,games_played,games_won,games_lost,games_drawn,followers_count,following_count,highest_title_key,is_streamer,bot_rating,bot_peak_rating,bot_games_played,bot_games_won,bot_games_lost,bot_games_drawn,favorite_openings,avatar_frame,profile_banner,total_xp,created_at,updated_at";
        const { data } = await supabase.from("profiles").select(safeCols).eq("user_id", userId).single();
        setProfileData(data as ProfileData | null);
        if (data) setEditName((data as ProfileData).display_name || "");
      }
      setLoading(false);
    };
    loadProfile();

    supabase.from("online_games").select("*")
      .or(`white_player_id.eq.${userId},black_player_id.eq.${userId}`)
      .eq("status", "finished")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data, error }) => { setGamesError(!!error); setGames((data as GameHistory[]) || []); });

    // Rating history (last 30 entries each)
    supabase.from("rating_history" as any).select("*")
      .eq("user_id", userId).eq("rating_type", "online")
      .order("created_at", { ascending: false }).limit(30)
      .then(({ data }) => setOnlineHistory(((data as any[]) || []).reverse() as RatingPoint[]));

    supabase.from("rating_history" as any).select("*")
      .eq("user_id", userId).eq("rating_type", "bot")
      .order("created_at", { ascending: false }).limit(30)
      .then(({ data }) => setBotHistory(((data as any[]) || []).reverse() as RatingPoint[]));

    // Fetch best streak (bot rating type = primary progression track)
    getStreakState(userId, "bot").then(setStreak);

    if (user && user.id !== userId) {
      supabase.from("friendships").select("status")
        .or(`and(user_id.eq.${user.id},friend_id.eq.${userId}),and(user_id.eq.${userId},friend_id.eq.${user.id})`)
        .limit(1)
        .then(({ data }) => {
          if (data && data.length > 0) setFriendStatus(data[0]!.status);
        });
    }
  }, [userId, user]);

  const sendFriendRequest = async () => {
    if (!user || !userId) return;
    await supabase.from("friendships").insert({ user_id: user.id, friend_id: userId });
    setFriendStatus("pending");
  };

  const saveProfile = async () => {
    if (!user || !profileData) return;
    await supabase.from("profiles").update({ display_name: editName.trim() || "Player" }).eq("user_id", user.id);
    setProfileData({ ...profileData, display_name: editName.trim() || "Player" });
    setEditing(false);
    refreshProfile();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !profileData) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, cacheControl: "3600" });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", user.id);
      if (updateError) throw updateError;

      setProfileData({ ...profileData, avatar_url: publicUrl });
      refreshProfile();
      toast.success("Profile photo updated! 🎉");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload photo");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-16">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="h-40 rounded-2xl bg-muted/30 animate-pulse" />
            <div className="h-48 rounded-2xl bg-muted/30 animate-pulse" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-16 text-center">
          <p className="text-muted-foreground">Player not found.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const winRate = profileData.games_played > 0
    ? Math.round((profileData.games_won / profileData.games_played) * 100) : 0;

  const tier = getRankFromLib(profileData.rating);
  const personality = analyzePersonality(profileData);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-16">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Profile header */}
          <motion.div
            className="rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md p-5 sm:p-6 glass-border"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-4">
              <div className="relative shrink-0 group">
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center shadow-glow overflow-hidden">
                  {profileData.avatar_url ? (
                    <img src={profileData.avatar_url} alt={profileData.display_name || "Player"} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
                  )}
                </div>
                {isOwnProfile && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute inset-0 rounded-full bg-background/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-primary disabled:opacity-100"
                      aria-label="Change profile photo"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <Camera className="h-6 w-6" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground border-2 border-background flex items-center justify-center shadow-lg hover:scale-110 transition-transform disabled:opacity-60"
                      aria-label="Upload photo"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Camera className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </>
                )}
              </div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="h-9 max-w-[200px]"
                      maxLength={50}
                    />
                    <Button size="sm" onClick={saveProfile}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">
                      {profileData.display_name || profileData.username || "Player"}
                      <DailyKingCrown userId={profileData.user_id} size="md" />
                    </h1>
                    {isOwnProfile && (
                      <button onClick={() => setEditing(true)} className="text-muted-foreground hover:text-primary transition-colors">
                        <Edit className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  {profileData.country_flag && (
                    <span className="text-xs text-muted-foreground">{profileData.country_flag} {findCountry(profileData.country)?.name ?? ""}</span>
                  )}
                  <span className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Joined {new Date(profileData.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {/* Officially verified players show their real recognitions, not a bot-rating title. */}
                  {!isVerifiedPlayer && (
                    <TitleBadge rating={profileData.bot_rating ?? 1200} mode="bot" size="sm" hideUnranked={false} />
                  )}
                  <RankBadge rating={profileData.rating} size="sm" />
                  <SupporterBadge userId={profileData.user_id} size="sm" />
                  <PlayerVerifiedBadge userId={profileData.user_id} />
                  <CoachBadge userId={profileData.user_id} />
                  <PresenceDot userId={profileData.user_id} showLabel />
                  {!isOwnProfile && (
                    <UserContentMenu userId={profileData.user_id} source="profile" excerpt={[profileData.display_name, profileData.bio].filter(Boolean).join(" — ")} name={profileData.display_name} className="h-9 w-9" />
                  )}
                  {profileData.peak_rating && profileData.peak_rating > profileData.rating && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[10px] font-mono">
                      <Trophy className="h-3 w-3 text-primary" /> Peak {profileData.peak_rating}
                    </span>
                  )}
                  {streak && (
                    <StreakBadge streak={streak.current_streak} best={streak.best_streak} size="sm" showBest />
                  )}
                </div>
                <div className="mt-3">
                  <MainOpeningChip userId={profileData.user_id} />
                </div>
              </div>
            </div>

            <FollowStats userId={profileData.user_id} viewerId={user?.id ?? null} />

            {/* Bio (supports emojis & free expression) */}
            {profileData.bio && profileData.bio.trim().length > 0 && (
              <div className="mt-4 rounded-xl border border-border/50 bg-muted/10 p-3">
                <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words leading-relaxed">
                  {profileData.bio}
                </p>
              </div>
            )}

            {/* Linked Instagram account */}
            {instagram && (
              <a
                href={`https://instagram.com/${instagram.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
              >
                <Instagram className="h-3.5 w-3.5" /> @{instagram.replace(/^@/, "")}
              </a>
            )}



            {/* Title progress (driven by bot rating — the AI bot title ladder) */}
            {(() => {
              const botRating = profileData.bot_rating ?? 1200;
              const next = getNextTitle(botRating, "bot");
              if (!next) return null;
              const progress = getTitleProgress(botRating, "bot");
              return (
                <div className="mt-4 rounded-xl border border-border/50 bg-muted/20 p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">Next AI bot title</span>
                    <span className={`font-bold ${next.color}`}>{next.icon} {next.label}</span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                  <p className="text-[10px] text-muted-foreground text-center mt-1.5">
                    {botRating} / {next.minRating} bot rating
                  </p>
                </div>
              );
            })()}

            {/* Dual rating display */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Online Rating</p>
                <p className="font-mono text-3xl font-bold text-primary drop-shadow-glow">{profileData.rating}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Peak {profileData.peak_rating ?? profileData.rating}</p>
              </div>
              <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Bot Rating</p>
                <p className="font-mono text-3xl font-bold text-accent">{profileData.bot_rating ?? 1200}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Peak {profileData.bot_peak_rating ?? profileData.bot_rating ?? 1200}</p>
              </div>
            </div>

            {/* Rating history graphs */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/50 bg-card/60 p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Online history</p>
                <RatingHistoryGraph points={onlineHistory} color="hsl(var(--primary))" />
              </div>
              <div className="rounded-xl border border-border/50 bg-card/60 p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Bot history</p>
                <RatingHistoryGraph points={botHistory} color="hsl(var(--accent))" />
              </div>
            </div>

            {/* Friend actions */}
            {user && !isOwnProfile && (
              <div className="mt-4 flex justify-center">
                {!friendStatus ? (
                  <Button size="sm" onClick={sendFriendRequest}>Add Friend</Button>
                ) : friendStatus === "pending" ? (
                  <Badge variant="outline" className="text-muted-foreground">Friend Request Pending</Badge>
                ) : friendStatus === "accepted" ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Friends ✓</Badge>
                ) : null}
              </div>
            )}
          </motion.div>

          <DiscoverPlayers viewerId={user?.id ?? null} />

          {/* Chess Card CTA */}
          <Link to={isOwnProfile ? "/chess-card" : `/chess-card?compare=${userId}`} className="block">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              whileHover={{ scale: 1.01 }}
              className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/5 p-4 cursor-pointer hover:shadow-glow transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-xl">
                  ✨
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm font-bold text-foreground">Chess Card</h3>
                    <Badge className="bg-primary/20 text-primary border-primary/30 text-[9px]">NEW</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {isOwnProfile ? "View your 7-skill profile and compare with other players" : "Compare Chess Cards head-to-head"}
                  </p>
                </div>
                <span className="text-primary text-sm font-bold">→</span>
              </div>
            </motion.div>
          </Link>

          {/* Public share link */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="rounded-xl border border-border/40 bg-card/60 p-4"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">Public profile</h3>
                <p className="text-xs text-muted-foreground">
                  Share this link anywhere — it works without login and shows up on Google.
                </p>
              </div>
              <Link to={`/u/${profileData.username || profileData.user_id}`}>
                <Button variant="outline" size="sm">View public page →</Button>
              </Link>
            </div>
          </motion.div>

          {/* Play Personality */}
          {profileData.games_played >= 1 && (
            <motion.div
              className="rounded-xl border border-border/50 bg-card/80 p-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl">
                  {personality.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground">Play Style</h3>
                    <Badge variant="outline" className={`text-[10px] ${personality.color}`}>
                      {personality.style}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{personality.description}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Style Twin — AI-detected GM your play resembles */}
          <StyleTwinCard
            userId={profileData.user_id}
            username={profileData.username}
            isOwner={!!isOwnProfile}
          />

          {/* Season Banner */}
          <SeasonBanner />

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "Played", value: profileData.games_played, icon: Swords },
              { label: "Won", value: profileData.games_won, icon: Trophy },
              { label: "Win Rate", value: `${winRate}%`, icon: TrendingUp },
              { label: "Best Streak", value: streak?.best_streak ?? 0, icon: Trophy },
              { label: "Total XP", value: (profileData.total_xp ?? 0).toLocaleString(), icon: Sparkles },
            ].map(stat => (
              <div key={stat.label} className="rounded-xl border border-border/50 bg-card/80 p-3 text-center">
                <stat.icon className="h-4 w-4 mx-auto mb-1 text-primary" />
                <p className="font-mono text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Official recognitions (coach, special awards) */}
          {isOwnProfile && <MasterCoinHistory userId={profileData.user_id} />}
          {profileData.user_id && <AwardsPanel userId={profileData.user_id} />}

          {/* Achievement Badges */}
          <div className="rounded-xl border border-border/50 bg-card/80 p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-display text-sm font-semibold text-foreground">Achievement Badges</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Earned through ranked play</p>
            </div>
            <BadgeGrid userId={userId!} />
          </div>

          {/* Game History */}
          <div className="rounded-xl border border-border/50 bg-card/80 p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-foreground">Recent Games</h3>
              {isOwnProfile && (
                <RouterLink
                  to="/history"
                  className="text-[11px] font-semibold uppercase tracking-wider text-primary hover:underline"
                >
                  Full game history →
                </RouterLink>
              )}
            </div>
            {gamesError ? (
              <p className="text-sm text-muted-foreground text-center py-4">Couldn't load games. Refresh the page to try again.</p>
            ) : games.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No games played yet.</p>
            ) : (
              <div className="space-y-1.5">
                {games.map(g => {
                  const isWhite = g.white_player_id === userId;
                  const won = (isWhite && g.result === "1-0") || (!isWhite && g.result === "0-1");
                  const drew = g.result === "1/2-1/2";
                  return (
                    <div key={g.id} className="flex items-center justify-between rounded-lg border border-border/30 bg-muted/20 px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${won ? "bg-accent/20 text-accent-foreground" : drew ? "bg-muted text-muted-foreground" : "bg-destructive/20 text-destructive"}`}>
                          {won ? "W" : drew ? "D" : "L"}
                        </span>
                        <span className="text-xs text-foreground">{isWhite ? "White" : "Black"}</span>
                        <span className="text-[10px] text-muted-foreground">{g.time_control_label}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{new Date(g.created_at).toLocaleDateString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
