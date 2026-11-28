DROP POLICY IF EXISTS "roasts update shares/upvotes" ON public.roasts;

CREATE OR REPLACE FUNCTION public.increment_roast_shares(_roast_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.roasts SET shares = COALESCE(shares, 0) + 1 WHERE id = _roast_id;
$$;
REVOKE ALL ON FUNCTION public.increment_roast_shares(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.increment_roast_shares(uuid) TO authenticated;