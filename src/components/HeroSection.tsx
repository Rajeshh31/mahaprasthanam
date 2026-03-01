import { Heart, ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden" style={{ background: "var(--hero-gradient)" }}>
      <div className="container mx-auto px-4 py-20 text-center lg:py-28">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
          <Heart className="h-4 w-4 text-primary" />
          Compassionate Care in Difficult Times
        </div>
        <h1 className="mx-auto mt-8 max-w-3xl font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Dignified Cremation Services{" "}
          <span className="text-primary">With Care & Respect</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          We understand this is a difficult time. Our compassionate team is here to guide you through every step, ensuring a peaceful and respectful farewell for your loved one.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/booking">
            <Button size="lg" className="gap-2 px-8 text-base shadow-md">
              Begin Booking Process <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button variant="outline" size="lg" className="gap-2 px-8 text-base">
            <MessageCircle className="h-4 w-4" />
            Speak to Someone
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
