import { Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTASection = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-10 text-center shadow-lg">
          <h2 className="font-serif text-3xl font-bold text-foreground">Need Immediate Assistance?</h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Our compassionate support team is available 24 hours a day, 7 days a week. We're here to help you through this difficult time.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="gap-2 px-8">
              <Phone className="h-4 w-4" />
              Call Now: 1800-XXX-XXXX
            </Button>
            <Button variant="outline" size="lg" className="gap-2 px-8">
              <MessageCircle className="h-4 w-4" />
              Chat with Us
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
