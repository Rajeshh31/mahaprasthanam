import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Flame, Zap } from "lucide-react";

interface StepDetailsProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepDetails = ({ data, onChange }: StepDetailsProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Cremation Details</h2>
        <p className="mt-1 text-sm text-muted-foreground">Please provide information about the deceased and preferred cremation method</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Name of the Deceased</Label>
          <Input placeholder="Enter full name" value={data.name || ""} onChange={(e) => onChange("name", e.target.value)} className="mt-1.5" />
        </div>

        <div>
          <Label>Method of Cremation</Label>
          <RadioGroup value={data.method || ""} onValueChange={(v) => onChange("method", v)} className="mt-2 grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-secondary">
              <RadioGroupItem value="traditional" className="mt-0.5" />
              <div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Flame className="h-4 w-4 text-primary" /> Traditional
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Wood-based cremation with traditional rituals and ceremonies</p>
              </div>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-secondary [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-secondary">
              <RadioGroupItem value="electric" className="mt-0.5" />
              <div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Zap className="h-4 w-4 text-primary" /> Electric
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Modern, eco-friendly option with complete ceremonial support</p>
              </div>
            </label>
          </RadioGroup>
        </div>

        <div>
          <Label>Type of Death</Label>
          <Select value={data.deathType || ""} onValueChange={(v) => onChange("deathType", v)}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="natural">Natural</SelectItem>
              <SelectItem value="accidental">Accidental</SelectItem>
              <SelectItem value="hospital">Hospital</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Gender</Label>
            <Select value={data.gender || ""} onValueChange={(v) => onChange("gender", v)}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Age</Label>
            <Input type="number" placeholder="Age in years" value={data.age || ""} onChange={(e) => onChange("age", e.target.value)} className="mt-1.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepDetails;
