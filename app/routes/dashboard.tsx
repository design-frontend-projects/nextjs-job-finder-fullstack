import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth-store";
import { Button } from "@/components/ui/button";
import { supabase } from "../lib/supabase";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

import { requireAuth } from "../lib/auth-guards";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
  beforeLoad: async () => {
    await requireAuth();
  },
});

function Dashboard() {
  const { user, role, setAuth, setRole } = useAuth();
  const navigate = useNavigate();

  // State for company specific data
  const [companyId, setCompanyId] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuth(session);
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      if (!role) {
        supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single()
          .then(({ data }) => {
            if (data) setRole(data.role);
          });
      }
    });
  }, []);

  // Fetch company details to get ID
  useEffect(() => {
    if (user && role === "company") {
      supabase
        .from("companies")
        .select("id")
        .eq("owner_id", user.id)
        .single()
        .then(({ data }) => {
          if (data) setCompanyId(data.id);
          else {
            // Auto-create simplified company profile if missing for demo flow
            supabase
              .from("companies")
              .insert({
                owner_id: user.id,
                name: user.user_metadata.full_name + "'s Company",
                location: "Remote",
              })
              .select()
              .single()
              .then(({ data }) => {
                if (data) setCompanyId(data.id);
              });
          }
        });
    }
  }, [user, role]);

  // Fetch Company Jobs
  const { data: companyJobs, isLoading: isLoadingJobs } = useQuery({
    queryKey: ["companyJobs", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase
        .from("jobs")
        .select("*, applications(count)")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });
      return data;
    },
  });

  // Fetch Seeker Apps
  const { data: myApps, isLoading: isLoadingApps } = useQuery({
    queryKey: ["myApps", user?.id],
    enabled: !!user && role === "job_seeker",
    queryFn: async () => {
      const { data } = await supabase
        .from("applications")
        .select("*, jobs!inner(*, companies(*))")
        .eq("applicant_id", user!.id);
      return data;
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuth(null);
    setRole(null);
    navigate({ to: "/login" });
  };

  if (!user)
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading dashboard...
      </div>
    );

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.user_metadata.full_name || user.email}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium bg-secondary px-3 py-1 rounded-full capitalize">
            {role?.replace("_", " ")}
          </span>
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      {role === "company" && (
        <Tabs defaultValue="jobs" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="jobs">My Jobs</TabsTrigger>
            <TabsTrigger value="profile">Company Profile</TabsTrigger>
          </TabsList>
          <TabsContent value="jobs">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Active Listings</h2>
              <Button onClick={() => navigate({ to: "/company/post-job" })}>
                Post a New Job
              </Button>
            </div>

            {isLoadingJobs ? (
              <div>Loading jobs...</div>
            ) : (
              <div className="grid gap-4">
                {companyJobs?.map((job) => (
                  <Card key={job.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <CardTitle className="text-lg">{job.title}</CardTitle>
                        <Badge
                          variant={job.is_active ? "default" : "secondary"}
                        >
                          {job.is_active ? "Active" : "Closed"}
                        </Badge>
                      </div>
                      <CardDescription>
                        {job.location} • {job.type}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                          Posted:{" "}
                          {new Date(job.created_at).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {job.applications?.[0]?.count || 0}
                          </span>{" "}
                          Applicants
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/jobs/${job.id}`}>View</Link>
                        </Button>
                        <Button variant="secondary" size="sm" asChild>
                          <Link to={`/company/jobs/${job.id}/applications`}>
                            Manage Applicants
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {companyJobs?.length === 0 && (
                  <div className="border border-dashed rounded-lg p-10 text-center">
                    <h3 className="text-lg font-medium mb-2">No Active Jobs</h3>
                    <p className="text-muted-foreground mb-6">
                      Start hiring by posting your first job opening.
                    </p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
          <TabsContent value="profile">
            <div className="p-4 text-center text-muted-foreground">
              <p className="mb-4">Company Profile Settings would go here.</p>
              <p className="text-xs">ID: {companyId}</p>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {role === "job_seeker" && (
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="applications">My Applications</TabsTrigger>
            <TabsTrigger value="profile">My Profile</TabsTrigger>
          </TabsList>
          <TabsContent value="applications" className="space-y-4">
            {isLoadingApps ? (
              <div>Loading applications...</div>
            ) : myApps && myApps.length > 0 ? (
              myApps.map((app: any) => (
                <Card key={app.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{app.jobs.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {app.jobs.companies.name}
                        </p>
                      </div>
                      <Badge
                        variant={
                          app.status === "applied"
                            ? "secondary"
                            : app.status === "rejected"
                            ? "destructive"
                            : "default"
                        }
                      >
                        {app.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-muted-foreground">
                        Applied on{" "}
                        {new Date(app.created_at).toLocaleDateString()}
                      </p>
                      <Button variant="link" asChild>
                        <Link to={`/jobs/${app.job_id}`}>View Job</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="border border-dashed rounded-lg p-10 text-center">
                <h3 className="text-lg font-medium mb-2">
                  No Applications Yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Start exploring open roles and apply today.
                </p>
                <Button onClick={() => navigate({ to: "/jobs" })}>
                  Find Jobs
                </Button>
              </div>
            )}
          </TabsContent>
          <TabsContent value="profile">
            <div className="p-10 text-center text-muted-foreground">
              Job Seeker Profile Settings would go here.
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
