import Link from "next/link"

export default function Home() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full text-center space-y-8 animate-fade-in">
        <img
          src="https://hanubees.com/logo.png"
          alt="HanuBees"
          className="mx-auto"
          width="64"
          height="64"
          style={{ borderRadius: 12 }}
        />
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#f5f5f5] sm:text-6xl" style={{ letterSpacing: "-0.04em" }}>
            HanuBees<span className="text-[#f7e96c]">.Ai</span>
          </h1>
          <p className="mt-4 text-base text-[#b4b4b4] max-w-lg mx-auto leading-relaxed">
            Admin and user dashboard for controlling HanuBees.Ai CLI access.
            Create API keys, manage users, and control access instantly.
          </p>
        </div>
        <div className="flex items-center justify-center gap-4">
          <Link href="/login" className="hb-btn hb-btn-primary">
            Get Started
          </Link>
          <a
            href="https://github.com/varsansri/hanubees-coding-agent"
            target="_blank"
            rel="noopener noreferrer"
            className="hb-btn hb-btn-secondary"
          >
            GitHub
          </a>
        </div>
      </div>
    </main>
  )
}