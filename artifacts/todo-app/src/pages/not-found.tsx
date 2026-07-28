import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6 animate-in fade-in duration-700">
      <div className="relative">
        <h1 className="text-9xl font-serif text-primary/10 tracking-tighter select-none">404</h1>
        <div className="absolute inset-0 flex items-center justify-center">
          <h2 className="text-3xl font-serif text-foreground bg-background/80 px-4 py-2 backdrop-blur-sm rounded-xl">Lost your way?</h2>
        </div>
      </div>
      <p className="text-muted-foreground max-w-md mt-6 mb-10 text-lg">
        The page you are looking for doesn't exist or has been moved. Let's get back to what matters.
      </p>
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-sm shadow-primary/20 hover:opacity-90 hover:scale-105 transition-all"
      >
        <ArrowLeft size={18} />
        <span>Return to tasks</span>
      </Link>
    </div>
  );
}