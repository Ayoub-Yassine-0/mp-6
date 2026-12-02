export function getAuthorizeUrl() {
  const params =
      "client_id=" +
      (process.env.GITHUB_CLIENT_ID ?? "") +
      "&redirect_uri=" +
      (process.env.GITHUB_REDIRECT_URI ?? "") +
      "&scope=read:user user:email";
  return "https://github.com/login/oauth/authorize?" + params;
}

export async function exchangeCodeForToken(code: string) {
  const response = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID ?? "",
          client_secret: process.env.GITHUB_CLIENT_SECRET ?? "",
          code: code,
          redirect_uri: process.env.GITHUB_REDIRECT_URI ?? "",
        }),
      }
  );
  const data = await response.json();
  if (typeof data.access_token === "string" && data.access_token !== "") {
    return data.access_token;
  }
  return null;
}

export type UserProfile = {
  name: string | null;
  login: string | null;
  email: string | null;
  avatarUrl: string | null;
};

export async function getUserProfile(accessToken: string) {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: "Bearer " + accessToken,
      Accept: "application/vnd.github+json",
    },
  });
  if (!response.ok) {
    return null;
  }
  const user = await response.json();
  if (!user.login) {
    return null;
  }
  let email = user.email ?? null;
  if (!email) {
    const emailsResponse = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: "Bearer " + accessToken,
        Accept: "application/vnd.github+json",
      },
    });
    if (emailsResponse.ok) {
      const emails = await emailsResponse.json();
      for (let i = 0; i < emails.length; i = i + 1) {
        if (emails[i].primary) {
          email = emails[i].email;
        }
      }
    }
  }
  return {
    name: user.name ?? null,
    login: user.login,
    email: email,
    avatarUrl: user.avatar_url ?? null,
  };
}
