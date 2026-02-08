import { useProject } from "@/hooks/use-projects";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Github, ExternalLink, Calendar, Users, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function ProjectDetails() {
  const [match, params] = useRoute("/project/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: project, isLoading, error } = useProject(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h2 className="text-2xl font-bold">Project not found</h2>
          <p className="text-muted-foreground">The project you are looking for does not exist.</p>
          <Link href="/">
            <Button variant="outline" className="mt-4">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Header Section */}
        <div className="relative py-12 lg:py-20 border-b border-white/5 bg-muted/20">
          <div className="container max-w-5xl">
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-8 hover:bg-white/5 gap-2 text-muted-foreground">
                <ArrowLeft className="w-4 h-4" /> Back to Gallery
              </Button>
            </Link>

            <div className="flex flex-col md:flex-row gap-8 md:items-start justify-between">
              <div className="space-y-4">
                <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/20 text-sm py-1 px-3">
                  {project.teamName}
                </Badge>
                <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight font-display text-glow">
                  {project.title}
                </h1>
                
                <div className="flex items-center gap-6 text-muted-foreground text-sm pt-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {project.createdAt && format(new Date(project.createdAt), "MMMM d, yyyy")}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Team Project
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {project.demoUrl && (
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 gap-2"
                    onClick={() => window.open(project.demoUrl!, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" /> Live Demo
                  </Button>
                )}
                {project.repositoryUrl && (
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="border-white/10 hover:bg-white/5 gap-2"
                    onClick={() => window.open(project.repositoryUrl!, '_blank')}
                  >
                    <Github className="w-4 h-4" /> View Code
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="container max-w-5xl py-12">
          {project.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl mb-12 bg-card">
              <img 
                src={project.imageUrl} 
                alt={project.title} 
                className="w-full h-auto max-h-[600px] object-cover"
              />
            </div>
          )}

          <div className="prose prose-invert prose-lg max-w-none">
            <h3 className="text-2xl font-bold font-display mb-4 text-foreground">About the Project</h3>
            <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
              {project.description}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
