"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="centered">
      <h1>That view couldn’t open</h1>
      <p>Try again or return to your workspace.</p>
      <div className="actions">
        <button className="primary" onClick={reset}>
          Try again
        </button>
        <a className="secondary row" href="/">
          Return home
        </a>
      </div>
    </main>
  );
}
