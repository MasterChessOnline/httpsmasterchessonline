CREATE TABLE public.shop_token_days (
  user_id uuid NOT NULL,
  day date NOT NULL,
  seconds integer NOT NULL DEFAULT 0,
  last_ping timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);
GRANT SELECT ON public.shop_token_days TO authenticated;
GRANT ALL ON public.shop_token_days TO service_role;
ALTER TABLE public.shop_token_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own token days" ON public.shop_token_days FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.shop_token_claims (
  user_id uuid PRIMARY KEY,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  items_granted integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.shop_token_claims TO authenticated;
GRANT ALL ON public.shop_token_claims TO service_role;
ALTER TABLE public.shop_token_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own token claim" ON public.shop_token_claims FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Adds up to 60 seconds of play time for today; ignores pings closer than 50s apart.
CREATE OR REPLACE FUNCTION public.log_play_minute()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE caller uuid := auth.uid(); today date := (now() AT TIME ZONE 'UTC')::date; s integer;
BEGIN
  IF caller IS NULL THEN RETURN 0; END IF;
  INSERT INTO public.shop_token_days(user_id, day, seconds, last_ping)
    VALUES (caller, today, 60, now())
  ON CONFLICT (user_id, day) DO UPDATE
    SET seconds = LEAST(7200, shop_token_days.seconds + 60), last_ping = now()
    WHERE shop_token_days.last_ping < now() - interval '50 seconds';
  SELECT seconds INTO s FROM public.shop_token_days WHERE user_id = caller AND day = today;
  RETURN COALESCE(s, 0);
END $$;

-- Counts consecutive days (ending today, or yesterday if today isn't done yet) with >= 1 hour played.
CREATE OR REPLACE FUNCTION public.shop_token_streak(p_user uuid)
RETURNS integer LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d date := (now() AT TIME ZONE 'UTC')::date; n integer := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM shop_token_days WHERE user_id = p_user AND day = d AND seconds >= 3600) THEN
    d := d - 1;
  END IF;
  WHILE EXISTS (SELECT 1 FROM shop_token_days WHERE user_id = p_user AND day = d AND seconds >= 3600) LOOP
    n := n + 1; d := d - 1;
    EXIT WHEN n >= 7;
  END LOOP;
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.claim_free_shop(p_items jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE caller uuid := auth.uid(); it jsonb; cnt integer := 0;
BEGIN
  IF caller IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated'); END IF;
  IF EXISTS (SELECT 1 FROM shop_token_claims WHERE user_id = caller) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_claimed');
  END IF;
  IF public.shop_token_streak(caller) < 7 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_eligible');
  END IF;
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'bad_items');
  END IF;
  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO user_inventory(user_id, item_key, item_type, price_paid)
      VALUES (caller, left(it->>'key', 80), left(it->>'type', 40), 0)
    ON CONFLICT (user_id, item_key) DO NOTHING;
    IF FOUND THEN cnt := cnt + 1; END IF;
  END LOOP;
  INSERT INTO shop_token_claims(user_id, items_granted) VALUES (caller, cnt);
  RETURN jsonb_build_object('ok', true, 'granted', cnt);
END $$;

REVOKE EXECUTE ON FUNCTION public.log_play_minute() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.shop_token_streak(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_free_shop(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_play_minute() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_free_shop(jsonb) TO authenticated;