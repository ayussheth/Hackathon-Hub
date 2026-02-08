import { useProjects } from "@/hooks/use-projects";
import { ProjectCard } from "@/components/ProjectCard";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { Loader2, AlertCircle } from "lucide-react";

export default function Home() {
  const { data: projects, isLoading, error } = useProjects();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar />
      
      <main className="flex-1">
        <Hero />
        
        <section id="gallery" className="container py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold font-display">
              Latest Submissions
            </h2>
            <div className="text-sm text-muted-foreground font-mono">
              {projects?.length || 0} projects
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-muted-foreground">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p>Loading amazing projects...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-destructive bg-destructive/5 rounded-2xl border border-destructive/20 p-8">
              <AlertCircle className="h-10 w-10" />
              <div className="text-center">
                <h3 className="font-bold text-lg">Failed to load projects</h3>
                <p className="text-sm opacity-80 mt-1">{(error as Error).message}</p>
              </div>
            </div>
          ) : projects?.length === 0 ? (
            <div className="text-center py-20 bg-card/30 rounded-2xl border border-dashed border-white/10">
              <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
              <p className="text-muted-foreground mb-6">Be the first to submit your hackathon project!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {projects?.map((project, idx) => (
                <ProjectCard key={project.id} project={project} index={idx} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 bg-background/50">
        <div className="container text-center text-sm text-muted-foreground">
          © 2025 HackGallery. Built for the Hackathon.
        </div>
      </footer>
    </div>
  );
}
