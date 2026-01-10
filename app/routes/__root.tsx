import { Outlet, createRootRoute } from "@tanstack/react-router";
import { Meta, Scripts } from "@tanstack/start";
import type { ReactNode } from "react";
import "../globals.css";
import { Link } from "@tanstack/react-router";
import { UserNotifications } from "@/components/UserNotifications";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "TalentConnect",
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html>
      <head>
        <Meta />
      </head>
      <body>
        <div className="min-h-screen bg-background font-sans antialiased">
          <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
            <div className="container flex h-14 items-center justify-between px-4">
              <div className="font-bold text-xl text-primary">
                <Link to="/">TalentConnect</Link>
              </div>
              <div className="flex items-center gap-4">
                <UserNotifications />
                <nav className="flex items-center gap-4 text-sm font-medium">
                  <Link
                    to="/jobs"
                    className="transition-colors hover:text-primary"
                  >
                    Find Jobs
                  </Link>
                  <Link
                    to="/dashboard"
                    className="transition-colors hover:text-primary"
                  >
                    Dashboard
                  </Link>
                </nav>
              </div>
            </div>
          </header>
          <main>{children}</main>
        </div>
        <Scripts />
      </body>
    </html>
  );
}
