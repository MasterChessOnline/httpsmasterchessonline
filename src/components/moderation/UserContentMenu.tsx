import { useState } from "react";
import { Flag, Ban, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBlocks } from "@/hooks/use-blocks";
import { REPORT_REASONS } from "@/lib/moderation";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
  /** The player who wrote the content. */
  userId: string | null | undefined;
  /** Where it was written, e.g. "game_chat". */
  source: string;
  contentId?: string | null | undefined;
  /** The text being reported, saved with the report so it can be reviewed. */
  excerpt?: string | null | undefined;
  /** Name shown in the dialogs. */
  name?: string | null | undefined;
  className?: string | undefined;
}

/** "Report" and "Block player" for anything another player wrote. Hidden on your own content and when signed out. */
export default function UserContentMenu({ userId, source, contentId, excerpt, name, className }: Props) {
  const { signedIn, userId: me, block } = useBlocks();
  const [mode, setMode] = useState<"report" | "block" | null>(null);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [busy, setBusy] = useState(false);

  if (!signedIn || !me || !userId || userId === me) return null;
  const who = name?.trim() || "this player";

  const sendReport = async () => {
    setBusy(true);
    const { error } = await supabase.from("content_reports").insert({
      reporter_id: me,
      reported_user_id: userId,
      source,
      content_id: contentId ? String(contentId).slice(0, 80) : null,
      excerpt: excerpt ? excerpt.slice(0, 1000) : null,
      reason,
    });
    setBusy(false);
    if (error) {
      toast.error("The report could not be sent. Try again.");
      return;
    }
    setMode(null);
    toast.success("Report sent. We review reports within 24 hours.");
  };

  const doBlock = async () => {
    setBusy(true);
    const ok = await block(userId);
    setBusy(false);
    if (!ok) {
      toast.error("The player could not be blocked. Try again.");
      return;
    }
    setMode(null);
    toast.success(`${who} is blocked. You can undo this in Settings.`);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Report or block ${who}`}
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground/70 hover:bg-muted/40 hover:text-foreground ${className ?? ""}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setMode("report")}>
            <Flag className="mr-2 h-4 w-4" /> Report
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setMode("block")} className="text-destructive focus:text-destructive">
            <Ban className="mr-2 h-4 w-4" /> Block player
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={mode === "report"} onOpenChange={(o) => !o && setMode(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Report {who}</AlertDialogTitle>
            <AlertDialogDescription>
              Tell us what is wrong. We review every report within 24 hours and remove content and accounts that break the rules.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5" role="radiogroup" aria-label="Reason">
            {REPORT_REASONS.map((r) => (
              <label key={r} className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg border border-border/50 px-3 text-sm has-[:checked]:border-primary/60 has-[:checked]:bg-primary/10">
                <input type="radio" name="report-reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-[hsl(var(--primary))]" />
                {r}
              </label>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void sendReport(); }}>
              {busy ? "Sending…" : "Send report"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={mode === "block"} onOpenChange={(o) => !o && setMode(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {who}?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer see their messages, posts or comments, and they cannot send you private messages. You can unblock them in Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void doBlock(); }}>
              {busy ? "Blocking…" : "Block player"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
