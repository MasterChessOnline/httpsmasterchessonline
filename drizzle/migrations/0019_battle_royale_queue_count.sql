CREATE OR REPLACE FUNCTION public.battle_royale_queue_count()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::integer FROM public.battle_royale_queue;
$$;

REVOKE ALL ON FUNCTION public.battle_royale_queue_count() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.battle_royale_queue_count() TO authenticated, service_role;