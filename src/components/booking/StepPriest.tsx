import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface StepPriestProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepPriest = ({ data, onChange }: StepPriestProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Priest Services</h2>
        <p className="mt-1 text-sm text-muted-foreground">Would you like a priest for the ceremonies?</p>
      </div>

      <RadioGroup value={data.priest || ""} onValueChange={(v) => onChange("priest", v)} className="grid gap-3">
        {[
          { value: "none", title: "No Priest", desc: "Proceed without priest services", price: "—" },
          { value: "basic", title: "Basic Rituals", desc: "Essential prayers and rituals during cremation", price: "₹3,000" },
          { value: "full", title: "Full Ceremony", desc: "Complete religious ceremony with all traditional rituals", price: "₹7,000" },
        ].map((v) => (
          <label key={v.value} className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-secondary">
            <RadioGroupItem value={v.value} />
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

export default StepPriest;
