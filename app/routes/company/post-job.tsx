import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";

import { requireRole } from "@/lib/auth-guards";

export const Route = createFileRoute("/company/post-job")({
  component: PostJob,
  beforeLoad: async () => {
    await requireRole(["company"]);
  },
});

function PostJob() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [companyId, setCompanyId] = useState<string>("");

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
            // If no company profile yet, arguably should redirect to create one
          }
        });
    }
  }, [user, role]);

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    type: "full-time",
    description: "",
    salary_min: "",
    salary_max: "",
    requirements: "",
  });

  const postJobMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!companyId)
        throw new Error(
          "Company profile not found. Please complete your profile first."
        );

      const { error } = await supabase.from("jobs").insert({
        company_id: companyId,
        title: data.title,
        description: data.description,
        location: data.location,
        type: data.type,
        salary_min: Number(data.salary_min) || null,
        salary_max: Number(data.salary_max) || null,
        requirements: data.requirements.split("\n").filter(Boolean),
        is_active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ["companyJobs"] });
      setTimeout(() => navigate({ to: "/dashboard" }), 1500);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    postJobMutation.mutate(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  if (!user || role !== "company")
    return <div className="p-8">Access Denied</div>;

  if (!companyId)
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold mb-4">Complete Your Profile</h2>
        <p className="text-muted-foreground mb-4">
          You need to create a company profile before posting a job.
        </p>
        {/* In a real app, link to company profile creation */}
        <Button>Create Company Profile</Button>
      </div>
    );

  return (
    <div className="container mx-auto py-10 max-w-2xl px-4">
      <Card>
        <CardHeader>
          <CardTitle>Post a New Opportunity</CardTitle>
          <CardDescription>Find your next star employee.</CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="p-6 bg-green-50 text-green-700 rounded-lg text-center">
              <h3 className="text-lg font-bold mb-2">
                Job Posted Successfully!
              </h3>
              <p>Redirecting to dashboard...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Senior React Developer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g. Remote, San Francisco"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Job Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(val) =>
                      setFormData((prev) => ({ ...prev, type: val }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the role responsibilities and company culture..."
                  className="min-h-[150px]"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">
                  Requirements (One per line)
                </Label>
                <Textarea
                  id="requirements"
                  placeholder="- 3+ years React experience\n- TypeScript proficiency"
                  className="min-h-[100px]"
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary_min">Min Salary ($)</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    placeholder="60000"
                    value={formData.salary_min}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary_max">Max Salary ($)</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    placeholder="90000"
                    value={formData.salary_max}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {postJobMutation.isError && (
                <div className="text-destructive text-sm">
                  {postJobMutation.error.message}
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: "/dashboard" })}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={postJobMutation.isPending}
                >
                  {postJobMutation.isPending ? "Publishing..." : "Publish Job"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
