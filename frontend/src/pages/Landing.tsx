import { Link } from "react-router-dom";
import { Sparkles, Wand2, Download, MousePointer2 } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { useAuth } from "../hooks/useAuth";
import { cn } from "../utils/utils";

export const Landing = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      
      <main className="flex-grow pt-16">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-blue-50 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-50 rounded-full blur-3xl opacity-50" />
          </div>

          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
              <Sparkles className="h-4 w-4" />
              AI-Powered Poster Generation
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 mb-8 tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
              Transform your ideas into <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                stunning posters
              </span>
            </h1>
            
            <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
              Generate custom posters in seconds with our advanced AI. 
              Edit, customize, and download your designs with ease.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
              {isAuthenticated ? (
                <Link to="/create">
                  <Button size="lg" className="px-10 py-7 text-lg rounded-2xl shadow-xl shadow-blue-200">
                    Create a Poster Now
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="lg" className="px-10 py-7 text-lg rounded-2xl shadow-xl shadow-blue-200">
                    Login to Start Creating
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
              <p className="text-gray-600 max-w-xl mx-auto">Three simple steps to create professional posters for any occasion.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Wand2,
                  title: "AI Generation",
                  description: "Enter a prompt and let our AI craft a unique base image for your poster.",
                  color: "bg-blue-600"
                },
                {
                  icon: MousePointer2,
                  title: "Interactive Editing",
                  description: "Drag text elements, change fonts, and customize colors on our professional canvas.",
                  color: "bg-indigo-600"
                },
                {
                  icon: Download,
                  title: "High-Res Export",
                  description: "Download your masterpieces in high-quality PNG format ready for print.",
                  color: "bg-purple-600"
                }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", feature.color)}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
