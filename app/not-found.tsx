import Link from "next/link"

export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">error · 404</p>
      <h1 className="mt-5 text-5xl font-medium tracking-tight text-bone md:text-6xl">
        Route not in the <span className="font-serif italic text-accent">training data.</span>
      </h1>
      <p className="mt-5 max-w-md text-bone/70">This page doesn&apos;t exist. The model is confident about everything on the home page, though.</p>
      <Link href="/" className="btn-primary mt-8">
        Back to home
      </Link>
    </main>
  )
}
