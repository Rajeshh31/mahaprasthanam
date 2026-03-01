import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const steps = [
  { num: 1, title: "Provide Details", desc: "Share basic information about the deceased" },
  { num: 2, title: "Upload Documents", desc: "Securely upload required certificates" },
  { num: 3, title: "Choose Services", desc: "Select vehicle, priest, and time slot" },
  { num: 4, title: "Confirm Booking", desc: "Complete payment and receive confirmation" },
];

const ProcessSection = () => {
  return (
    <section className="bg-secondary py-20">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">Simple Booking Process</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            We've made the process as simple as possible during this difficult time
          </p>
        </div>
        <div className="mx-auto mt-14 grid max-w-3xl gap-8 sm:grid-cols-2">
          {steps.map((s) => (
            <div key={s.num} className="flex gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                {s.num}
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link to="/booking">
            <Button size="lg" className="gap-2 px-8">
              Start Booking Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
