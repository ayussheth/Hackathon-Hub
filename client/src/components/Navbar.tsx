import { Link, useLocation } from "wouter";
import { Code2, Plus, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Code2 className="h-6 w-6 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight group-hover:text-glow transition-all">
            Hack<span className="text-primary">Gallery</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link href="/">
            <Button 
              variant={location === "/" ? "secondary" : "ghost"}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Gallery</span>
            </Button>
          </Link>
          
          <Link href="/submit">
            <Button 
              variant={location === "/submit" ? "secondary" : "default"}
              className="gap-2 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity border-0 shadow-lg shadow-primary/25"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Submit Project</span>
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
