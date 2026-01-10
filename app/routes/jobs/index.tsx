import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

export const Route = createFileRoute("/jobs/")({
  component: JobsList,
});

function JobsList() {
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState<string>("all");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["jobs", search, jobType, location],
    queryFn: async () => {
      let query = supabase
        .from("jobs")
        .select("*, companies(*)")
        .eq("is_active", true);

      if (search) {
        query = query.ilike("title", `%${search}%`);
      }
      if (location) {
        query = query.ilike("location", `%${location}%`);
      }
      if (jobType && jobType !== "all") {
        query = query.eq("type", jobType);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60,
  });

  return (
    <div className="container mx-auto py-8 min-h-screen px-4">
      <h1 className="text-4xl font-bold mb-2">Detailed Opportunities</h1>
      <p className="text-muted-foreground mb-8 text-lg">
        Find the perfect role for your next career move.
      </p>

      <div className="bg-card p-6 rounded-xl shadow-sm border mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium">Keywords</label>
          <Input
            placeholder="Search by title, skill or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Job Type</label>
          <Select value={jobType} onValueChange={setJobType}>
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="remote">Remote</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Location</label>
          <Input
            placeholder="City, State or Remote..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 bg-muted animate-pulse rounded-xl"
            ></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs?.map((job: any) => (
            <Card
              key={job.id}
              className="flex flex-col md:flex-row items-center justify-between p-6 transition-all hover:shadow-md hover:border-primary/50 group bg-card"
            >
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-lg bg-secondary/50 flex items-center justify-center text-2xl font-bold text-primary">
                  {job.companies?.name?.[0] || "C"}
                </div>
                <div>
                  <CardTitle className="text-xl mb-1 group-hover:text-primary transition-colors">
                    <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                  </CardTitle>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground mb-3">
                    <span className="font-medium text-foreground">
                      {job.companies?.name}
                    </span>
                    <span>•</span>
                    <span>{job.location}</span>
                    <span>•</span>
                    <span>
                      Posted {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {job.type}
                    </Badge>
                    {job.salary_min && (
                      <Badge variant="outline">
                        {job.currency || "$"}
                        {job.salary_min / 1000}k - {job.salary_max / 1000}k
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 md:mt-0 self-start md:self-center">
                <Button asChild size="lg" className="rounded-full px-8">
                  <Link to={`/jobs/${job.id}`}>Apply</Link>
                </Button>
              </div>
            </Card>
          ))}
          {jobs?.length === 0 && (
            <div className="text-center py-20 bg-secondary/20 rounded-xl border border-dashed">
              <p className="text-muted-foreground text-lg mb-4">
                No jobs found matching your criteria.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setJobType("all");
                  setLocation("");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
