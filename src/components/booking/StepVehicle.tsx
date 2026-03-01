import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Truck, Car } from "lucide-react";

interface StepVehicleProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepVehicle = ({ data, onChange }: StepVehicleProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Vehicle Selection</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose a vehicle for transportation</p>
      </div>

      <RadioGroup value={data.vehicle || ""} onValueChange={(v) => onChange("vehicle", v)} className="grid gap-3">
        {[
          { value: "ambulance", icon: Truck, title: "Ambulance", desc: "Standard ambulance service", price: "₹2,000" },
          { value: "ac-ambulance", icon: Truck, title: "AC Ambulance", desc: "Air-conditioned ambulance", price: "₹3,500" },
          { value: "hearse", icon: Car, title: "Hearse Van", desc: "Dedicated hearse vehicle", price: "₹5,000" },
        ].map((v) => (
          <label key={v.value} className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-secondary">
            <RadioGroupItem value={v.value} />
            <v.icon className="h-5 w-5 text-primary" />
            <div className="flex-1">
              <span className="font-medium text-foreground">{v.title}</span>
              <p className="text-xs text-muted-foreground">{v.desc}</p>
            </div>
            <span className="font-semibold text-foreground">{v.price}</span>
          </label>
        ))}
      </RadioGroup>

      <div>
        <Label>Do you need the vehicle now?</Label>
        <RadioGroup value={data.vehicleNow || ""} onValueChange={(v) => onChange("vehicleNow", v)} className="mt-2 flex gap-4">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary">
            <RadioGroupItem value="yes" /> <span className="text-sm">Yes, immediately</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary">
            <RadioGroupItem value="no" /> <span className="text-sm">No, schedule later</span>
          </label>
        </RadioGroup>
      </div>
    </div>
  );
};

export default StepVehicle;
