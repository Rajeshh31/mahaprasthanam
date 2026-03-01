import { Flame, Zap, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const services = [
  {
    icon: Flame,
    title: "Traditional Cremation",
    desc: "Time-honored rituals performed with authentic traditions and experienced priests.",
    features: ["Wood-based cremation", "Traditional rituals", "Priest services available"],
  },
  {
    icon: Zap,
    title: "Electric Cremation",
    desc: "Modern, eco-friendly option with full ceremonial services and peaceful surroundings.",
    features: ["Eco-friendly option", "Quick process", "Full ceremony support"],
  },
  {
    icon: Package,
    title: "Complete Arrangements",
    desc: "End-to-end support including transportation, documentation, and post-cremation services.",
    features: ["Vehicle arrangements", "Document assistance", "Memorial services"],
  },
];

const ServicesSection = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">Our Services</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Complete cremation arrangements with transparent pricing and dignified service
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {services.map((s) => (
            <Card key={s.title} className="transition-shadow duration-300 hover:shadow-lg" style={{ boxShadow: "var(--shadow-card)" }}>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <CardTitle className="font-serif text-xl">{s.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">{s.desc}</p>
                <ul className="space-y-2">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
