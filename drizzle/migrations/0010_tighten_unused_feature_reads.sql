CREATE OR REPLACE FUNCTION public.is_br_session_player(_session uuid, _uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.battle_royale_matches m WHERE m.session_id = _session AND (m.player_a = _uid OR m.player_b = _uid))
$$;

DROP POLICY IF EXISTS br_queue_view_all ON public.battle_royale_queue;
CREATE POLICY br_queue_view_own ON public.battle_royale_queue FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS br_matches_view_all ON public.battle_royale_matches;
CREATE POLICY br_matches_view_players ON public.battle_royale_matches FOR SELECT TO authenticated USING (public.is_br_session_player(session_id, auth.uid()));

DROP POLICY IF EXISTS br_sessions_view_all ON public.battle_royale_sessions;
CREATE POLICY br_sessions_view_players ON public.battle_royale_sessions FOR SELECT TO authenticated USING (public.is_br_session_player(id, auth.uid()));

DROP POLICY IF EXISTS "Anyone can view H&B roles" ON public.hand_brain_roles;
CREATE POLICY "Players view their H&B roles" ON public.hand_brain_roles FOR SELECT TO authenticated
  USING (auth.uid() IN (white_brain_id, white_hand_id, black_brain_id, black_hand_id));

DROP POLICY IF EXISTS "Everyone can view puzzle attempts" ON public.puzzle_tournament_attempts;
CREATE POLICY "Users view own puzzle attempts" ON public.puzzle_tournament_attempts FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Authenticated read stream donations" ON public.stream_donations;
CREATE POLICY "Own or admin read stream donations" ON public.stream_donations FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));