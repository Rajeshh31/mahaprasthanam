import { Clock, Shield, Users, HeartHandshake } from "lucide-react";

const badges = [
  { icon: Clock, title: "24/7 Available", desc: "Always here for you" },
  { icon: Shield, title: "Secure & Private", desc: "Your data is protected" },
  { icon: Users, title: "Experienced Team", desc: "10+ years of service" },
  { icon: HeartHandshake, title: "Compassionate Care", desc: "Every step of the way" },
];

const TrustBadges = () => {
  return (
    <section className="border-b bg-card py-12">
      <div className="container mx-auto grid grid-cols-2 gap-8 px-4 lg:grid-cols-4">
        {badges.map((b) => (
          <div key={b.title} className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
              <b.icon className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">{b.title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{b.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrustBadges;
