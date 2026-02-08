import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProjectSchema } from "@shared/schema";
import { useCreateProject } from "@/hooks/use-projects";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Rocket, Github, Globe, Image as ImageIcon } from "lucide-react";
import { z } from "zod";

type FormData = z.infer<typeof insertProjectSchema>;

export default function SubmitProject() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createProject = useCreateProject();
  
  const form = useForm<FormData>({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      title: "",
      description: "",
      teamName: "",
      repositoryUrl: "",
      demoUrl: "",
      imageUrl: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createProject.mutateAsync(data);
      toast({
        title: "Project Submitted! 🚀",
        description: "Your project has been successfully added to the gallery.",
      });
      setLocation("/");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: (error as Error).message,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      
      <main className="flex-1 container py-12 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display mb-2">Submit Your Project</h1>
          <p className="text-muted-foreground">Share your hackathon creation with the community.</p>
        </div>

        <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. EcoTracker AI" {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="teamName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Team Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. The Null Pointers" {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell us what your project does, the tech stack used, and the problem it solves..." 
                        className="min-h-[150px] bg-background/50 border-white/10 focus-visible:ring-primary/50 resize-y" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>Minimum 10 characters. Markdown is not supported.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="repositoryUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Github className="w-4 h-4" /> Repository URL <span className="text-muted-foreground font-normal">(Optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="https://github.com/..." {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="demoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Demo URL <span className="text-muted-foreground font-normal">(Optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="https://my-app.vercel.app" {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Screenshot URL <span className="text-muted-foreground font-normal">(Optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                    </FormControl>
                    <FormDescription>Provide a direct link to an image (PNG/JPG) to be used as the cover.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setLocation("/")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-white min-w-[150px]"
                  disabled={createProject.isPending}
                >
                  {createProject.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      Submit Project <Rocket className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>

            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
