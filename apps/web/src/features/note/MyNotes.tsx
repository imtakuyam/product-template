"use client";

import { useEffect, useState } from "react";
import type { NoteResponse } from "shared";
import { AuthButton } from "../auth/AuthButton";
import { signOut, startGoogleSignIn } from "../auth/authApi";
import { fetchMyNotes } from "./fetchMyNotes";
import { NoteList } from "./NoteList";

type View = "loading" | "signedOut" | "failed" | NoteResponse[];

export function MyNotes() {
  const [view, setView] = useState<View>("loading");

  useEffect(() => {
    fetchMyNotes()
      .then(setView)
      .catch(() => setView("failed"));
  }, []);

  const handleSignIn = () => startGoogleSignIn().catch(() => setView("failed"));
  const handleSignOut = () =>
    signOut()
      .then(() => setView("signedOut"))
      .catch(() => setView("failed"));

  if (view === "loading") {
    return <p>読み込み中</p>;
  }
  // 未ログインと同じ見た目にすると、秘密情報の入れ忘れ（500）に気づけない
  if (view === "failed") {
    return <p>うまくいきませんでした。時間をおいて、もう一度お試しください</p>;
  }
  if (view === "signedOut") {
    return <AuthButton label="Google でログイン" onClick={handleSignIn} />;
  }
  return (
    <>
      <NoteList notes={view} />
      <AuthButton label="ログアウト" onClick={handleSignOut} />
    </>
  );
}
