async function postAuth(path: string, body: object): Promise<Response> {
  const response = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`/api/auth/${path} が ${response.status} を返しました`);
  }
  return response;
}

export async function startGoogleSignIn(): Promise<void> {
  const response = await postAuth("sign-in/social", {
    provider: "google",
    callbackURL: "/",
    // Google の画面でキャンセルしたときも、トップに戻す
    errorCallbackURL: "/",
  });
  const { url }: { url: string } = await response.json();
  window.location.assign(url);
}

export async function signOut(): Promise<void> {
  await postAuth("sign-out", {});
}
