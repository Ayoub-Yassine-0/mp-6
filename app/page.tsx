export default function Home() {
  return (
    <main className="container">
      <p>Sign in with GitHub to see your profile.</p>
      <a className="button" href="/api/auth/login">
        Sign in with GitHub
      </a>
    </main>
  );
}
