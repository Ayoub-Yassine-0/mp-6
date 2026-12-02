import { Suspense } from "react";
import { exchangeCodeForToken, getUserProfile } from "@/lib/github";

export default function CallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  return (
    <main className="container">
      <Suspense fallback={<p>Signing you in...</p>}>
        <Profile searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Profile({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  if (!code) {
    return <SignInError message="no code was returned." />;
  }

  const accessToken = await exchangeCodeForToken(code);

  if (!accessToken) {
    return <SignInError message="could not get an access token." />;
  }

  const profile = await getUserProfile(accessToken);

  if (!profile) {
    return <SignInError message="could not load your profile." />;
  }

  return (
    <div>
      <h2>Signed in</h2>
      {profile.avatarUrl ? (
        <img
          src={profile.avatarUrl}
          alt="Profile picture"
          width={120}
          height={120}
          className="avatar"
        />
      ) : null}
      <dl className="profile">
        <div>
          <dt>Name</dt>
          <dd>{profile.name ?? "Not provided"}</dd>
        </div>
        <div>
          <dt>Username</dt>
          <dd>{profile.login ?? "Not provided"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{profile.email ?? "Not provided"}</dd>
        </div>
      </dl>
      <p>
        <a href="/">Back to home</a>
      </p>
    </div>
  );
}

function SignInError({ message }: { message: string }) {
  return (
    <p>
      Sign-in failed: {message} <a href="/">Try again</a>
    </p>
  );
}
