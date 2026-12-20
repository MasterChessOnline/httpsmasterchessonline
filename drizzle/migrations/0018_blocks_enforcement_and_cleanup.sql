CREATE OR REPLACE FUNCTION public.delete_account_data(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'user id required';
  END IF;

  DELETE FROM public.post_comments WHERE user_id = _user_id;
  DELETE FROM public.post_likes WHERE user_id = _user_id;
  DELETE FROM public.post_comments WHERE post_id IN (SELECT id FROM public.community_posts WHERE user_id = _user_id);
  DELETE FROM public.post_likes WHERE post_id IN (SELECT id FROM public.community_posts WHERE user_id = _user_id);
  DELETE FROM public.community_posts WHERE user_id = _user_id;

  DELETE FROM public.direct_messages WHERE sender_id = _user_id OR recipient_id = _user_id;
  DELETE FROM public.club_messages WHERE user_id = _user_id;
  DELETE FROM public.game_messages WHERE user_id = _user_id;
  DELETE FROM public.game_reactions WHERE user_id = _user_id;
  DELETE FROM public.lobby_messages WHERE user_id = _user_id;
  DELETE FROM public.premium_chat_messages WHERE user_id = _user_id;
  DELETE FROM public.stream_chat_messages WHERE user_id = _user_id;
  DELETE FROM public.tournament_chat_messages WHERE user_id = _user_id;
  DELETE FROM public.tournament_messages WHERE user_id = _user_id;

  DELETE FROM public.user_blocks WHERE blocker_id = _user_id OR blocked_id = _user_id;
  DELETE FROM public.content_reports WHERE reporter_id = _user_id;
  DELETE FROM public.follows WHERE follower_id = _user_id OR following_id = _user_id;
  DELETE FROM public.friendships WHERE user_id = _user_id OR friend_id = _user_id;
  DELETE FROM public.game_invites WHERE sender_id = _user_id OR recipient_id = _user_id;
  DELETE FROM public.rematch_offers WHERE from_user_id = _user_id OR to_user_id = _user_id;
  DELETE FROM public.online_draw_offers WHERE from_user_id = _user_id;
  DELETE FROM public.online_game_presence WHERE user_id = _user_id;
  DELETE FROM public.matchmaking_queue WHERE user_id = _user_id;
  DELETE FROM public.battle_royale_queue WHERE user_id = _user_id;
  DELETE FROM public.stream_queue WHERE user_id = _user_id;
  DELETE FROM public.club_members WHERE user_id = _user_id;
  DELETE FROM public.team_battle_members WHERE user_id = _user_id;
  DELETE FROM public.referrals WHERE referrer_user_id = _user_id OR referred_user_id = _user_id;
  DELETE FROM public.affiliates WHERE owner_user_id = _user_id;
  DELETE FROM public.roasts WHERE target_user_id = _user_id;

  DELETE FROM public.bot_games WHERE user_id = _user_id;
  DELETE FROM public.puzzle_solves WHERE user_id = _user_id;
  DELETE FROM public.rating_history WHERE user_id = _user_id;
  DELETE FROM public.custom_lessons WHERE user_id = _user_id;
  DELETE FROM public.lesson_bookmarks WHERE user_id = _user_id;
  DELETE FROM public.lesson_progress WHERE user_id = _user_id;
  DELETE FROM public.learning_streaks WHERE user_id = _user_id;
  DELETE FROM public.story_progress WHERE user_id = _user_id;
  DELETE FROM public.style_twins WHERE user_id = _user_id;
  DELETE FROM public.win_streaks WHERE user_id = _user_id;
  DELETE FROM public.user_daily_streaks WHERE user_id = _user_id;
  DELETE FROM public.user_mission_progress WHERE user_id = _user_id;
  DELETE FROM public.user_achievements WHERE user_id = _user_id;
  DELETE FROM public.user_collectibles WHERE user_id = _user_id;
  DELETE FROM public.user_inventory WHERE user_id = _user_id;
  DELETE FROM public.player_badges WHERE user_id = _user_id;
  DELETE FROM public.daily_kings WHERE user_id = _user_id;
  DELETE FROM public.season_results WHERE user_id = _user_id;
  DELETE FROM public.battle_pass_claims WHERE user_id = _user_id;
  DELETE FROM public.battle_pass_premium WHERE user_id = _user_id;
  DELETE FROM public.shop_token_claims WHERE user_id = _user_id;
  DELETE FROM public.shop_token_days WHERE user_id = _user_id;
  DELETE FROM public.mastercoin_transactions WHERE user_id = _user_id;
  DELETE FROM public.site_review_reactions WHERE user_id = _user_id;
  DELETE FROM public.site_ratings WHERE user_id = _user_id;
  DELETE FROM public.spectator_bets WHERE user_id = _user_id;
  DELETE FROM public.stream_subscriptions WHERE user_id = _user_id;
  DELETE FROM public.tournament_predictions WHERE user_id = _user_id;
  DELETE FROM public.tournament_registrations WHERE user_id = _user_id;
  DELETE FROM public.tournament_round_readiness WHERE user_id = _user_id;
  DELETE FROM public.tournament_streaks WHERE user_id = _user_id;
  DELETE FROM public.client_errors WHERE user_id = _user_id;
  DELETE FROM public.funnel_events WHERE user_id = _user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_account_data(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account_data(uuid) TO service_role;

DROP POLICY "Players see their own blocks" ON public.user_blocks;
DROP POLICY "Players add their own blocks" ON public.user_blocks;
DROP POLICY "Players remove their own blocks" ON public.user_blocks;
CREATE POLICY "Players see their own blocks" ON public.user_blocks FOR SELECT TO authenticated USING (blocker_id = (select auth.uid()));
CREATE POLICY "Players add their own blocks" ON public.user_blocks FOR INSERT TO authenticated WITH CHECK (blocker_id = (select auth.uid()));
CREATE POLICY "Players remove their own blocks" ON public.user_blocks FOR DELETE TO authenticated USING (blocker_id = (select auth.uid()));

DROP POLICY "Players file reports as themselves" ON public.content_reports;
DROP POLICY "Players see their own reports" ON public.content_reports;
DROP POLICY "Admins see all reports" ON public.content_reports;
DROP POLICY "Admins update reports" ON public.content_reports;
CREATE POLICY "Players file reports as themselves" ON public.content_reports FOR INSERT TO authenticated WITH CHECK (reporter_id = (select auth.uid()) AND status = 'open');
CREATE POLICY "Reporters and admins see reports" ON public.content_reports FOR SELECT TO authenticated USING (reporter_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update reports" ON public.content_reports FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

-- Whether the recipient has blocked the signed-in sender. Runs with definer rights because a sender cannot read someone else's block list.
CREATE OR REPLACE FUNCTION public.is_blocked_by(_recipient uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $fn$
  SELECT EXISTS (SELECT 1 FROM public.user_blocks WHERE blocker_id = _recipient AND blocked_id = (select auth.uid()));
$fn$;
REVOKE EXECUTE ON FUNCTION public.is_blocked_by(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_blocked_by(uuid) TO authenticated, service_role;

CREATE POLICY "No private messages to players who blocked you" ON public.direct_messages AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT public.is_blocked_by(recipient_id));
