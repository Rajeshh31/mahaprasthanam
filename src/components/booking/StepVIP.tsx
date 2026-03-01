import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Crown } from "lucide-react";

interface StepVIPProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepVIP = ({ data, onChange }: StepVIPProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">VIP Services</h2>
        <p className="mt-1 text-sm text-muted-foreground">Would you like to add premium services?</p>
      </div>

      <RadioGroup value={data.vip || ""} onValueChange={(v) => onChange("vip", v)} className="grid gap-3">
        {[
          { value: "none", title: "Standard", desc: "Regular cremation service", price: "Included" },
          { value: "vip", title: "VIP Service", desc: "Priority processing, dedicated coordinator, private waiting area", price: "₹10,000" },
          { value: "premium", title: "Premium Service", desc: "All VIP benefits plus floral arrangements, photography, and memorial setup", price: "₹25,000" },
        ].map((v) => (
          <label key={v.value} className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-secondary">
            <RadioGroupItem value={v.value} />
            {v.value !== "none" && <Crown className="h-5 w-5 text-primary" />}
            <div className="flex-1">
              <span className="font-medium text-foreground">{v.title}</span>
              <p className="text-xs text-muted-foreground">{v.desc}</p>
            </div>
            <span className="font-semibold text-foreground">{v.price}</span>
          </label>
        ))}
      </RadioGroup>
    </div>
  );
};

export default StepVIP;
