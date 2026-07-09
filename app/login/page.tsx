import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        <div className="text-center">
          <img
            src="https://hanubees.com/logo.png"
            alt="HanuBees"
            className="mx-auto mb-5"
            width="56"
            height="56"
            style={{ borderRadius: 10 }}
          />
          <h1 className="text-3xl font-extrabold text-[#f5f5f5]" style={{ letterSpacing: "-0.03em" }}>
            HanuBees<span className="text-[#f7e96c]">.Ai</span>
          </h1>
          <p className="mt-2 text-sm text-[#666]">Sign in to access your dashboard</p>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}