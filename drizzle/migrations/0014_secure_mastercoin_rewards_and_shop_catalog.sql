CREATE TABLE public.mastercoin_transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 source text NOT NULL CHECK (source IN ('online','bot','shop')),
 source_id text NOT NULL,
 outcome text,
 amount integer NOT NULL,
 balance_after integer NOT NULL,
 opponent_id uuid,
 description text NOT NULL,
 fingerprint text,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (user_id, source, source_id)
);
GRANT SELECT ON public.mastercoin_transactions TO authenticated;
GRANT ALL ON public.mastercoin_transactions TO service_role;
ALTER TABLE public.mastercoin_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read own coin history" ON public.mastercoin_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE INDEX mastercoin_history_user_date ON public.mastercoin_transactions(user_id,created_at DESC);
CREATE TABLE public.master_shop_catalog (
 item_key text PRIMARY KEY, item_type text NOT NULL CHECK(item_type IN ('board','pieces')), price integer NOT NULL CHECK(price > 0), active boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.master_shop_catalog TO anon, authenticated;
GRANT ALL ON public.master_shop_catalog TO service_role;
ALTER TABLE public.master_shop_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active shop prices" ON public.master_shop_catalog FOR SELECT TO anon, authenticated USING (active);
INSERT INTO public.master_shop_catalog(item_key,item_type,price) VALUES
 ('board:classic_wood','board',500),('board:marble_royal','board',800),('board:ice_crystal','board',1200),('board:lava_volcano','board',1500),('board:neon_cyber','board',2000),('board:galaxy_space','board',2800),('board:cyberpunk_city','board',3200),('board:master_elite','board',3800),('board:universe_animated','board',5000),('board:lava_forge','board',4200),('board:deep_aquatic','board',4200),('board:aurora_borealis','board',4500),('board:obsidian_gold','board',4800),('board:magma_glass','board',5200),('board:cosmic_nebula','board',5500),('board:lava_river','board',5200),('board:tidal_wave','board',5200),('board:polar_aurora','board',5400),('board:andromeda','board',5800),('board:graffiti_1','board',1500),('board:graffiti_2','board',2000),('board:urban_street','board',2800),('board:neon_graffiti','board',3500),('board:street_art_animated','board',5000),
 ('pieces:bronze','pieces',400),('pieces:silver','pieces',700),('pieces:gold_royal','pieces',1200),('pieces:crystal_glow','pieces',1800),('pieces:samurai','pieces',2400),('pieces:viking','pieces',2800),('pieces:dragon','pieces',3200),('pieces:cyber_neon','pieces',3800),('pieces:mythic','pieces',5000),('pieces:inferno','pieces',4200),('pieces:abyssal','pieces',4200),('pieces:celestial','pieces',4500),('pieces:obsidian','pieces',4800),('pieces:ember','pieces',4000),('pieces:aqua_crystal','pieces',4000),('pieces:aurora_set','pieces',4400),('pieces:blood_ruby','pieces',4600),('pieces:jade','pieces',4600),('pieces:frost','pieces',4400),('pieces:sakura','pieces',4400);
ALTER TABLE public.bot_games ADD COLUMN server_verified boolean NOT NULL DEFAULT false;
ALTER TABLE public.bot_games ADD COLUMN started_at timestamptz;
ALTER TABLE public.bot_games ADD COLUMN finished_at timestamptz;
DROP POLICY "Users insert own bot games" ON public.bot_games;
CREATE POLICY "Players save unverified local bot history" ON public.bot_games FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND NOT server_verified AND started_at IS NULL AND finished_at IS NULL);
COMMENT ON COLUMN public.bot_games.server_verified IS 'Only trusted server gameplay may set this flag; local PGN uploads never qualify for coin rewards.';
CREATE OR REPLACE FUNCTION public.mastercoin_reward(p_result text,p_player_rating integer,p_opponent_rating integer,p_mode text DEFAULT 'online') RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE WHEN p_result NOT IN ('win','draw','loss') OR p_mode NOT IN ('online','bot') THEN 0 ELSE
 GREATEST(1, floor((CASE WHEN p_result='draw' THEN 15 WHEN p_result='loss' THEN 5 WHEN p_opponent_rating-p_player_rating >= 100 THEN 45 WHEN p_opponent_rating-p_player_rating <= -100 THEN 20 ELSE 30 END) * (CASE WHEN p_mode='bot' AND p_opponent_rating<1000 THEN 0.5 WHEN p_mode='bot' AND p_opponent_rating<1600 THEN 0.75 ELSE 1.0 END))::integer) END;
$$;
GRANT EXECUTE ON FUNCTION public.mastercoin_reward(text,integer,integer,text) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.award_online_game_coins(p_game_id uuid,p_win_streak integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller uuid:=auth.uid(); g public.online_games%ROWTYPE; prior public.mastercoin_transactions%ROWTYPE; opp uuid; mine integer; theirs integer; result_out text; amount_out integer; bal integer; moves_total integer; my_moves integer; opp_moves integer; duration_seconds numeric; today_start timestamptz:=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 IF caller IS NULL THEN RETURN jsonb_build_object('ok',false,'error','not_authenticated'); END IF;
 SELECT * INTO g FROM public.online_games WHERE id=p_game_id;
 IF NOT FOUND OR g.status<>'finished' OR g.result NOT IN ('1-0','0-1','1/2-1/2') THEN RETURN jsonb_build_object('ok',false,'error','not_finished'); END IF;
 IF caller IS DISTINCT FROM g.white_player_id AND caller IS DISTINCT FROM g.black_player_id THEN RETURN jsonb_build_object('ok',false,'error','not_a_player'); END IF;
 SELECT master_coins,rating INTO bal,mine FROM public.profiles WHERE user_id=caller FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','no_profile'); END IF;
 SELECT * INTO prior FROM public.mastercoin_transactions WHERE user_id=caller AND source='online' AND source_id=p_game_id::text;
 IF FOUND THEN RETURN jsonb_build_object('ok',true,'already',true,'total',prior.amount,'base',prior.amount,'balance',bal,'outcome',prior.outcome); END IF;
 IF EXISTS(SELECT 1 FROM public.user_inventory WHERE user_id=caller AND item_key='coinaward:'||p_game_id::text) THEN RETURN jsonb_build_object('ok',true,'already',true,'total',0,'balance',bal); END IF;
 opp:=CASE WHEN caller=g.white_player_id THEN g.black_player_id ELSE g.white_player_id END;
 IF opp IS NULL OR opp=caller OR g.end_reason IN ('abandoned','abort','aborted','disconnect','afk') THEN RETURN jsonb_build_object('ok',false,'error','ineligible_game','balance',bal); END IF;
 SELECT count(*),count(*) FILTER(WHERE player_id=caller),count(*) FILTER(WHERE player_id=opp),extract(epoch FROM max(created_at)-min(created_at)) INTO moves_total,my_moves,opp_moves,duration_seconds FROM public.online_game_moves WHERE game_id=p_game_id;
 IF moves_total<20 OR my_moves<10 OR opp_moves<10 OR coalesce(duration_seconds,0)<120 THEN RETURN jsonb_build_object('ok',false,'error','game_too_short','balance',bal); END IF;
 IF (SELECT count(*) FROM public.mastercoin_transactions WHERE user_id=caller AND source='online' AND opponent_id=opp AND created_at>=today_start)>=3 THEN RETURN jsonb_build_object('ok',false,'error','opponent_daily_limit','balance',bal); END IF;
 SELECT rating INTO theirs FROM public.profiles WHERE user_id=opp;
 result_out:=CASE WHEN g.result='1/2-1/2' THEN 'draw' WHEN (g.result='1-0' AND caller=g.white_player_id) OR (g.result='0-1' AND caller=g.black_player_id) THEN 'win' ELSE 'loss' END;
 amount_out:=public.mastercoin_reward(result_out,coalesce(mine,1200),coalesce(theirs,1200),'online');
 IF coalesce((SELECT sum(amount) FROM public.mastercoin_transactions WHERE user_id=caller AND source IN ('online','bot') AND created_at>=today_start),0)+amount_out>300 THEN RETURN jsonb_build_object('ok',false,'error','daily_reward_limit','balance',bal); END IF;
 PERFORM set_config('request.masterchess_internal','true',true);
 UPDATE public.profiles SET master_coins=master_coins+amount_out,updated_at=now() WHERE user_id=caller RETURNING master_coins INTO bal;
 INSERT INTO public.mastercoin_transactions(user_id,source,source_id,outcome,amount,balance_after,opponent_id,description) VALUES(caller,'online',p_game_id::text,result_out,amount_out,bal,opp,'Online game · '||result_out);
 RETURN jsonb_build_object('ok',true,'total',amount_out,'base',amount_out,'balance',bal,'outcome',result_out,'my_rating',mine,'opp_rating',theirs);
END; $$;
REVOKE ALL ON FUNCTION public.award_online_game_coins(uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.award_online_game_coins(uuid,integer) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.award_bot_game_coins(p_bot_rating integer,p_result text,p_win_streak integer DEFAULT 0,p_bot_game_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller uuid:=auth.uid(); g public.bot_games%ROWTYPE; prior public.mastercoin_transactions%ROWTYPE; bal integer; mine integer; n integer; fingerprint_out text; today_start timestamptz:=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 IF caller IS NULL THEN RETURN jsonb_build_object('ok',false,'error','not_authenticated'); END IF;
 SELECT * INTO g FROM public.bot_games WHERE id=p_bot_game_id AND user_id=caller;
 IF NOT FOUND OR NOT g.server_verified THEN RETURN jsonb_build_object('ok',false,'error','unverified_bot_game'); END IF;
 SELECT master_coins,bot_rating INTO bal,mine FROM public.profiles WHERE user_id=caller FOR UPDATE;
 SELECT * INTO prior FROM public.mastercoin_transactions WHERE user_id=caller AND source='bot' AND source_id=p_bot_game_id::text;
 IF FOUND THEN RETURN jsonb_build_object('ok',true,'already',true,'total',prior.amount,'balance',bal); END IF;
 IF g.outcome NOT IN ('win','loss','draw') OR g.move_count<20 OR g.started_at IS NULL OR g.finished_at IS NULL OR g.finished_at-g.started_at<interval '2 minutes' THEN RETURN jsonb_build_object('ok',false,'error','ineligible_bot_game'); END IF;
 fingerprint_out:=md5(g.pgn);
 IF EXISTS(SELECT 1 FROM public.mastercoin_transactions WHERE user_id=caller AND source='bot' AND fingerprint=fingerprint_out) OR (SELECT count(*) FROM public.mastercoin_transactions WHERE user_id=caller AND source='bot' AND description='Bot game · '||g.bot_key AND created_at>=today_start)>=3 THEN RETURN jsonb_build_object('ok',false,'error','repeated_bot_game'); END IF;
 n:=public.mastercoin_reward(g.outcome,coalesce(mine,1200),g.bot_rating,'bot');
 IF coalesce((SELECT sum(amount) FROM public.mastercoin_transactions WHERE user_id=caller AND source IN ('online','bot') AND created_at>=today_start),0)+n>300 THEN RETURN jsonb_build_object('ok',false,'error','daily_reward_limit'); END IF;
 PERFORM set_config('request.masterchess_internal','true',true);
 UPDATE public.profiles SET master_coins=master_coins+n,updated_at=now() WHERE user_id=caller RETURNING master_coins INTO bal;
 INSERT INTO public.mastercoin_transactions(user_id,source,source_id,outcome,amount,balance_after,description,fingerprint) VALUES(caller,'bot',p_bot_game_id::text,g.outcome,n,bal,'Bot game · '||coalesce(g.bot_key,g.bot_name),fingerprint_out);
 RETURN jsonb_build_object('ok',true,'total',n,'base',n,'balance',bal,'outcome',g.outcome);
END; $$;
CREATE OR REPLACE FUNCTION public.award_bot_game_coins(p_bot_rating integer,p_result text,p_win_streak integer DEFAULT 0) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('ok',false,'error','missing_verified_bot_game'); $$;
REVOKE ALL ON FUNCTION public.award_bot_game_coins(integer,text,integer) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.award_bot_game_coins(integer,text,integer,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.award_bot_game_coins(integer,text,integer),public.award_bot_game_coins(integer,text,integer,uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.purchase_shop_item(p_item_key text,p_item_type text,p_price integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller uuid:=auth.uid(); bal integer; item public.master_shop_catalog%ROWTYPE;
BEGIN
 IF caller IS NULL THEN RETURN jsonb_build_object('ok',false,'error','not_authenticated'); END IF;
 SELECT * INTO item FROM public.master_shop_catalog WHERE item_key=p_item_key AND active;
 IF NOT FOUND OR item.item_type<>p_item_type THEN RETURN jsonb_build_object('ok',false,'error','unknown_item'); END IF;
 IF p_price IS DISTINCT FROM item.price THEN RETURN jsonb_build_object('ok',false,'error','price_mismatch'); END IF;
 SELECT master_coins INTO bal FROM public.profiles WHERE user_id=caller FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','no_profile'); END IF;
 IF EXISTS(SELECT 1 FROM public.user_inventory WHERE user_id=caller AND item_key=p_item_key) THEN RETURN jsonb_build_object('ok',false,'error','already_owned','balance',bal); END IF;
 IF bal<item.price THEN RETURN jsonb_build_object('ok',false,'error','insufficient_coins','balance',bal,'needed',item.price-bal); END IF;
 PERFORM set_config('request.masterchess_internal','true',true);
 UPDATE public.profiles SET master_coins=master_coins-item.price,updated_at=now() WHERE user_id=caller RETURNING master_coins INTO bal;
 INSERT INTO public.user_inventory(user_id,item_key,item_type,price_paid) VALUES(caller,item.item_key,item.item_type,item.price);
 INSERT INTO public.mastercoin_transactions(user_id,source,source_id,amount,balance_after,description) VALUES(caller,'shop',item.item_key,-item.price,bal,'Shop · '||item.item_key);
 RETURN jsonb_build_object('ok',true,'balance',bal);
END; $$;
REVOKE ALL ON FUNCTION public.purchase_shop_item(text,text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.purchase_shop_item(text,text,integer) TO authenticated,service_role;