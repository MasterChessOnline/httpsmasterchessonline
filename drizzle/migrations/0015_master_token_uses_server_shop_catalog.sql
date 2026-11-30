CREATE OR REPLACE FUNCTION public.claim_free_shop(p_items jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller uuid:=auth.uid(); cnt integer:=0;
BEGIN
 IF caller IS NULL THEN RETURN jsonb_build_object('ok',false,'error','not_authenticated'); END IF;
 PERFORM 1 FROM public.profiles WHERE user_id=caller FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.shop_token_claims WHERE user_id=caller) THEN RETURN jsonb_build_object('ok',false,'error','already_claimed'); END IF;
 IF public.shop_token_streak(caller)<7 THEN RETURN jsonb_build_object('ok',false,'error','not_eligible'); END IF;
 INSERT INTO public.user_inventory(user_id,item_key,item_type,price_paid)
 SELECT caller,item_key,item_type,0 FROM public.master_shop_catalog WHERE active
 ON CONFLICT(user_id,item_key) DO NOTHING;
 GET DIAGNOSTICS cnt=ROW_COUNT;
 INSERT INTO public.shop_token_claims(user_id,items_granted) VALUES(caller,cnt);
 RETURN jsonb_build_object('ok',true,'granted',cnt);
END; $$;
REVOKE ALL ON FUNCTION public.claim_free_shop(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.claim_free_shop(jsonb) TO authenticated,service_role;