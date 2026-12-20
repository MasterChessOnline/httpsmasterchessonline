import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { type GetMeOutput, deleteAccount, getMe } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signIn, signOut, useSession } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useSafeAreaInsets().bottom;
  const { session, loading } = useSession();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.item,
          paddingBottom: clearance + space.group,
          paddingHorizontal: space.margin,
        }}
      >
        <Text accessibilityRole="header" className="pb-item text-[34px] font-bold text-foreground" style={{ lineHeight: 41 }}>
          Account
        </Text>
        {loading ? <Skeleton /> : session ? <Profile email={session.user.email ?? ""} /> : <SignInForm />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Skeleton() {
  return (
    <View className="gap-item pt-item" accessibilityLabel="Loading">
      <View className="h-[28px] w-[180px] rounded-control bg-muted" />
      <View className="h-[64px] rounded-control bg-muted" />
      <View className="h-[64px] rounded-control bg-muted" />
    </View>
  );
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit() {
    const address = email.trim().toLowerCase();
    if (!address || !password) {
      setProblem("Enter your email and password.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await signIn(address, password);
    } catch {
      setProblem("That email and password don't match a MasterChess account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="gap-item">
      <Text className="pb-stack text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
        Sign in with your masterchess.live account to see your rating, MasterCoins and Master Token days here.
      </Text>
      <Input
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        className="min-h-[52px]"
      />
      <Input
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        accessibilityLabel="Password"
        secureTextEntry
        textContentType="password"
        autoComplete="current-password"
        onSubmitEditing={submit}
        returnKeyType="go"
        className="min-h-[52px]"
      />
      {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
      <Button className="mt-stack min-h-[52px]" disabled={busy} onPress={submit}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
      <Text className="pt-item text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
        No account yet? Create one free at masterchess.live, then sign in here. You can play the bots without one.
      </Text>
    </View>
  );
}

function Profile({ email }: { email: string }) {
  const [me, setMe] = useState<GetMeOutput | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    getMe()
      .then(setMe)
      .catch(() => setFailed(true));
  }, []);

  useFocusEffect(load);

  if (failed && !me) {
    return (
      <View className="gap-item">
        <Text className="text-[17px] text-foreground">Your profile couldn't be loaded.</Text>
        <Button variant="tinted" className="min-h-[52px]" onPress={load}>
          Try again
        </Button>
        <Button variant="ghost" className="min-h-[52px]" onPress={() => void signOut()}>
          Sign out
        </Button>
      </View>
    );
  }
  if (!me) return <Skeleton />;

  const minutesToday = Math.min(60, Math.floor(me.tokenSecondsToday / 60));
  return (
    <View>
      <Text className="text-[22px] font-semibold text-foreground">{me.name}</Text>
      <Text className="text-[15px] text-muted-foreground">{email}</Text>

      <View className="flex-row items-baseline gap-stack pt-group">
        <Text className="text-primary" style={{ fontSize: 56, lineHeight: 66, fontWeight: "700", fontVariant: ["tabular-nums"] }}>
          {me.rating}
        </Text>
        <Text className="text-[17px] text-muted-foreground">online rating</Text>
      </View>

      <View className="pt-group">
        <Text className="pb-item text-[15px] text-muted-foreground">Master Token</Text>
        <View className="flex-row gap-stack" accessibilityLabel={`${me.tokenDays} of 7 days done`}>
          {Array.from({ length: 7 }, (_, i) => (
            <View key={i} className={i < me.tokenDays ? "h-[10px] flex-1 rounded-full bg-primary" : "h-[10px] flex-1 rounded-full bg-secondary"} />
          ))}
        </View>
        <Text className="pt-item text-[17px] text-foreground" style={{ lineHeight: 22 }}>
          {me.tokenDays >= 7
            ? "7 of 7 days done. Claim your free shop on masterchess.live."
            : `${me.tokenDays} of 7 days done. Today: ${minutesToday} of 60 minutes.`}
        </Text>
        <Text className="pt-stack text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
          For now only time played on masterchess.live counts toward the Token.
        </Text>
      </View>

      <View className="pt-group">
        <Row label="Bot rating" value={String(me.botRating)} />
        <View className="h-hairline bg-border" />
        <Row label="Online games" value={`${me.gamesWon} won of ${me.gamesPlayed}`} />
        <View className="h-hairline bg-border" />
        <Row label="MasterCoins" value={String(me.masterCoins)} />
      </View>

      <Button variant="ghost" className="mt-group min-h-[52px]" onPress={() => void signOut()}>
        Sign out
      </Button>
      <DeleteAccount />
    </View>
  );
}

function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setProblem(null);
    try {
      await deleteAccount();
    } catch {
      setBusy(false);
      setProblem("Your account couldn't be deleted. Nothing was removed. Try again.");
      return;
    }
    await signOut();
  }

  if (!confirming) {
    return (
      <Pressable
        accessibilityRole="button"
        className="min-h-[52px] items-center justify-center rounded-control active:bg-secondary"
        onPress={() => setConfirming(true)}
      >
        <Text className="text-[17px] text-destructive">Delete account</Text>
      </Pressable>
    );
  }

  return (
    <View className="gap-item pt-item">
      <Text className="text-[17px] font-semibold text-foreground">Delete your MasterChess account?</Text>
      <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
        Your account and everything tied to it will be removed for good: rating, MasterCoins, shop items, Master Token
        days, messages and progress. Games you played against other people stay in their history without your name.
        This can't be undone.
      </Text>
      {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        className="min-h-[52px] items-center justify-center rounded-control bg-destructive active:opacity-90"
        onPress={() => void remove()}
      >
        <Text className="text-[17px] font-semibold text-destructive-foreground">
          {busy ? "Deleting…" : "Delete permanently"}
        </Text>
      </Pressable>
      <Button variant="tinted" className="min-h-[52px]" disabled={busy} onPress={() => setConfirming(false)}>
        Keep my account
      </Button>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-[52px] flex-row items-center">
      <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
      <Text className="text-[17px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}
