import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-white/50 backdrop-blur-md sticky top-0 z-10">
        <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          TalentConnect
        </div>
        <nav className="space-x-4">
          <Link to="/" className="text-sm font-medium hover:text-accent">
            Find Jobs
          </Link>
          <Link to="/" className="text-sm font-medium hover:text-accent">
            For Companies
          </Link>
          <button className="text-sm font-medium hover:text-accent">
            Login
          </button>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-background to-secondary/30">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-primary mb-6">
          Find Your <span className="text-accent">Dream Job</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-8">
          The intelligent ecosystem connecting aspiring talent with
          forward-thinking companies.
        </p>
        <div className="flex gap-4">
          <button className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity">
            Get Started
          </button>
          <button className="bg-secondary text-secondary-foreground border px-6 py-3 rounded-full font-semibold hover:bg-secondary/80 transition-colors">
            Post a Job
          </button>
        </div>
      </main>
    </div>
  );
}
