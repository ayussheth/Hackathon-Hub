import { Project } from "@shared/schema";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ExternalLink, Github, Monitor } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/project/${project.id}`}>
        <Card className="group h-full flex flex-col overflow-hidden border-border/50 bg-card/50 hover:bg-card/80 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:border-primary/30 cursor-pointer">
          <div className="aspect-video w-full overflow-hidden bg-muted relative">
            {project.imageUrl ? (
              <img 
                src={project.imageUrl} 
                alt={project.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/50">
                <Monitor className="w-12 h-12 text-primary/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent opacity-60" />
          </div>

          <CardHeader className="relative -mt-12 z-10">
            <Badge variant="outline" className="w-fit bg-background/50 backdrop-blur-sm mb-2 border-primary/20 text-primary">
              {project.teamName}
            </Badge>
            <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-1">
              {project.title}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-grow">
            <p className="text-muted-foreground line-clamp-3 text-sm">
              {project.description}
            </p>
          </CardContent>

          <CardFooter className="pt-0 gap-2">
            {project.demoUrl && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs gap-2 hover:bg-primary/10 hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(project.demoUrl!, '_blank');
                }}
              >
                <ExternalLink className="w-3 h-3" /> Demo
              </Button>
            )}
            {project.repositoryUrl && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs gap-2 hover:bg-primary/10 hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(project.repositoryUrl!, '_blank');
                }}
              >
                <Github className="w-3 h-3" /> Code
              </Button>
            )}
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
