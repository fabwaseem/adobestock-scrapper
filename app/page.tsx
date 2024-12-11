import SearchForm from "@/components/SearchForm";
import { ThemeProvider } from "@/components/theme-provider";

import { Toaster } from "@/components/ui/sonner";

export default function Home() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark">
      <main className="min-h-screen bg-background flex flex-col">
        <div className="container mx-auto p-6 flex-grow">
          <header className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">Adobe Stock Title Scraper</h1>
            <p className="text-muted-foreground mt-2">Extract and download titles from Adobe Stock images efficiently</p>
          </header>
          <SearchForm />
        </div>
        
        <footer className="border-t border-zinc-800 mt-8">
          <div className="container mx-auto p-6">
            <div className="text-center text-sm text-muted-foreground">
              <p>Developed by</p>
              <div className="flex items-center justify-center gap-4 mt-2">
                <a 
                  href="https://linkedin.com/in/thisnaeem" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Naeem
                </a>
                <span>&</span>
                <a 
                  href="https://linkedin.com/in/fabwaseem" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Waseem
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>
      <Toaster />
    </ThemeProvider>
  );
}
