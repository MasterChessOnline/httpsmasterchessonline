import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteMyAccount } from "@/lib/account.functions";

export default function DeleteAccountButton() {
  const remove = useServerFn(deleteMyAccount);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await remove();
    } catch {
      setBusy(false);
      toast.error("Your account couldn't be deleted. Nothing was removed. Please try again.");
      return;
    }
    // The account is gone. Drop this browser's saved session directly and leave with a full page load:
    // signing out in place would re-render this signed-in page with no user before the page changes.
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("sb-") && key.endsWith("-auth-token")) localStorage.removeItem(key);
      }
    } catch {
      // Storage can be blocked; the next page load finds the session invalid and signs out.
    }
    window.location.replace("/");
  }

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-foreground">Delete account</h4>
        <p className="text-sm text-muted-foreground">
          Permanently removes your account, rating, MasterCoins, shop items, messages and progress. This can't be undone.
        </p>
      </div>
      <AlertDialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="h-4 w-4" /> Delete account
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your MasterChess account?</AlertDialogTitle>
            <AlertDialogDescription>
              Your account and everything tied to it will be removed for good: rating, MasterCoins, shop items, Master
              Token days, messages and progress. Games you played against other people stay in their history without
              your name. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep my account</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                void confirm();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busy ? "Deleting…" : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
