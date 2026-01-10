import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth-store";
import { useState, useEffect } from "react";

// Define the loader to fetch data on the server (or client before render)
const fetchJob = async (jobId: string) => {
  const { data, error } = await supabase
    .from("jobs")
    .select("*, companies(*)")
    .eq("id", jobId)
    .single();
  if (error) throw error;
  return data;
};

export const Route = createFileRoute("/jobs/$jobId")({
  component: JobDetail,
  loader: async ({ params: { jobId } }) => fetchJob(jobId),
  // SEO Meta Tags
  meta: ({ loaderData }: { loaderData: any }) => {
    const job = loaderData;
    return [
      { title: `${job.title} at ${job.companies?.name} | TalentConnect` },
      {
        name: "description",
        content: `Apply for the ${job.title} position at ${job.companies?.name} in ${job.location}.`,
      },
      {
        property: "og:title",
        content: `${job.title} at ${job.companies?.name}`,
      },
      {
        property: "og:description",
        content: `Exciting opportunity for a ${job.title}. Apply now on TalentConnect.`,
      },
    ];
  },
});

function JobDetail() {
  const job = Route.useLoaderData();
  const { jobId } = Route.useParams();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Apply mutation
  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");
      const { error } = await supabase.from("applications").insert({
        job_id: jobId,
        applicant_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setSuccessMsg("Application submitted successfully!");
    },
    onError: (err) => {
      setErrorMsg(err.message || "Failed to apply");
    },
  });

  // No loading state needed for job data as loader handles it!

  // --- AI Matching Logic ---
  const [matchScore, setMatchScore] = useState<number | null>(null);

  // Calculate match when job and user are loaded
  useEffect(() => {
    async function calculateMatch() {
      if (!user || !job) return;

      // Fetch user profile for bio/skills
      const { data: profile } = await supabase
        .from("profiles")
        .select("bio")
        .eq("id", user.id)
        .single();

      if (profile?.bio) {
        const userWords = new Set(
          profile.bio.toLowerCase().match(/\w+/g) || []
        );
        const jobText = (
          job.title +
          " " +
          job.description +
          " " +
          (job.requirements?.join(" ") || "")
        ).toLowerCase();
        const jobWords = jobText.match(/\w+/g) || [];

        let matchCount = 0;
        // Simple keyword intersection (naive POV)
        // In a real app, this would use embeddings/vectors
        const keyTerms = [
          "react",
          "typescript",
          "node",
          "javascript",
          "python",
          "design",
          "sql",
          "postgres",
          "aws",
          "remote",
          "senior",
          "junior",
          "api",
        ];

        let relevantJobTerms = 0;
        keyTerms.forEach((term) => {
          if (jobText.includes(term)) {
            relevantJobTerms++;
            if (profile.bio?.toLowerCase().includes(term)) {
              matchCount++;
            }
          }
        });

        if (relevantJobTerms > 0) {
          setMatchScore(Math.round((matchCount / relevantJobTerms) * 100));
        } else {
          setMatchScore(50); // Baseline if no keywords found
        }
      }
    }
    calculateMatch();
  }, [user, job]);

  const handleApply = () => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (role !== "job_seeker") {
      setErrorMsg("Only job seekers can apply.");
      return;
    }
    applyMutation.mutate();
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl px-4">
      <div className="mb-6">
        <Link
          to="/jobs"
          className="text-muted-foreground hover:text-primary mb-4 block"
        >
          ← Back to Jobs
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
              {job.title}
            </h1>
            <div className="text-xl text-muted-foreground mb-4">
              {job.companies?.name} • {job.location}
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <Badge className="capitalize">{job.type}</Badge>
              {job.salary_min && (
                <Badge variant="outline">
                  {job.currency || "$"} {job.salary_min.toLocaleString()} -{" "}
                  {job.salary_max?.toLocaleString()}
                </Badge>
              )}
              <Badge variant="secondary">
                Posted {new Date(job.created_at).toLocaleDateString()}
              </Badge>

              {/* AI Score Badge */}
              {matchScore !== null && (
                <div
                  className={`ml-2 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border ${
                    matchScore > 70
                      ? "bg-green-100 text-green-700 border-green-200"
                      : matchScore > 40
                      ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                      : "bg-gray-100 text-gray-700 border-gray-200"
                  }`}
                >
                  <span className="text-base">✨</span>
                  {matchScore}% AI Match
                </div>
              )}
            </div>
          </div>
          {job.companies?.logo_url && (
            <img
              src={job.companies.logo_url}
              alt={job.companies.name}
              className="w-20 h-20 object-contain rounded-lg border p-1 bg-white"
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
              <div className="whitespace-pre-line leading-relaxed">
                {job.description}
              </div>
            </CardContent>
          </Card>

          {job.requirements && job.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  {job.requirements.map((req: string, i: number) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Ready to Apply?</CardTitle>
              <CardDescription>
                Join {job.companies?.name} today.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {successMsg ? (
                <div className="p-4 bg-green-100 text-green-800 rounded-md text-center font-medium">
                  {successMsg}
                </div>
              ) : (
                <>
                  {errorMsg && (
                    <div className="text-destructive text-sm text-center font-medium">
                      {errorMsg}
                    </div>
                  )}
                  <Button
                    className="w-full text-lg py-6"
                    size="lg"
                    onClick={handleApply}
                    disabled={applyMutation.isPending || !!successMsg}
                  >
                    {applyMutation.isPending ? "Submitting..." : "Apply Now"}
                  </Button>
                </>
              )}
              <p className="text-xs text-muted-foreground text-center">
                By applying, you agree to share your profile with the employer.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
