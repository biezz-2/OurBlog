import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Globe, Layout, Zap, ArrowRight, Github } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/10">
      {/* Navigation */}
      <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-7xl items-center justify-between mx-auto px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              B
            </div>
            <span className="text-xl font-bold tracking-tight">BlogOS</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link>
            <Link href="https://github.com/biezz-2" className="hover:text-foreground transition-colors">Developer</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/sign-in">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="http://app.localhost:3000">
              <Button size="sm" className="rounded-full shadow-lg shadow-primary/20">Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute bottom-0 left-0 -z-10 h-[400px] w-[400px] rounded-full bg-secondary/10 blur-[100px]" />
          
          <div className="container max-w-7xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Now in Public Beta
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 leading-[1.1]">
              The Modern OS for <br />
              <span className="text-primary italic">SaaS Publishers</span>
            </h1>
            
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
              Build, manage, and scale your multi-tenant blog network with custom domains, 
              built-in SEO, and a premium writing experience.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="http://app.localhost:3000">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25">
                  Launch App <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="https://github.com/biezz-2/SaaS-blog-Service">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full">
                  <Github className="mr-2 h-5 w-5" /> Star on GitHub
                </Button>
              </Link>
            </div>

            {/* Mockup Preview */}
            <div className="mt-20 relative mx-auto max-w-5xl rounded-2xl border border-border/50 bg-muted/30 p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-1000 delay-300">
                <div className="rounded-xl border border-border/50 bg-background overflow-hidden aspect-[16/9] flex items-center justify-center text-muted-foreground bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#262626_1px,transparent_1px)]">
                   <div className="flex flex-col items-center gap-4">
                      <Layout className="h-12 w-12 opacity-20" />
                      <p className="font-medium opacity-50 uppercase tracking-widest text-xs">Dashboard Preview</p>
                   </div>
                </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-muted/30">
          <div className="container max-w-7xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Everything you need to launch</h2>
              <p className="text-muted-foreground">Built for performance, scalability, and user experience.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Multi-tenancy",
                  desc: "Host thousands of blogs on a single infrastructure with partitioned data.",
                  icon: Layout
                },
                {
                  title: "Custom Domains",
                  desc: "Supports subdomains and full custom domain mapping with automatic SSL.",
                  icon: Globe
                },
                {
                  title: "Blazing Fast",
                  desc: "Optimized with Next.js App Router and Edge-ready architectures.",
                  icon: Zap
                }
              ].map((f, i) => (
                <div key={i} className="group p-8 rounded-3xl border border-border/50 bg-background hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-[10px] font-bold text-background">
              B
            </div>
            <span className="font-bold">BlogOS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Designed by <Link href="https://github.com/biezz-2" className="underline underline-offset-4 hover:text-foreground">biezz-2</Link>. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-muted-foreground hover:text-foreground">Privacy</Link>
            <Link href="#" className="text-muted-foreground hover:text-foreground">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
