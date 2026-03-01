import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StepYourInfoProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepYourInfo = ({ data, onChange }: StepYourInfoProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Your Information</h2>
        <p className="mt-1 text-sm text-muted-foreground">Please provide your contact details</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Full Name</Label>
            <Input placeholder="Your name" value={data.contactName || ""} onChange={(e) => onChange("contactName", e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label>Relationship</Label>
            <Input placeholder="e.g., Son, Daughter" value={data.relationship || ""} onChange={(e) => onChange("relationship", e.target.value)} className="mt-1.5" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Phone Number</Label>
            <Input type="tel" placeholder="Mobile number" value={data.phone || ""} onChange={(e) => onChange("phone", e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label>Email (Optional)</Label>
            <Input type="email" placeholder="Email address" value={data.email || ""} onChange={(e) => onChange("email", e.target.value)} className="mt-1.5" />
          </div>
        </div>
        <div>
          <Label>Address</Label>
          <Textarea placeholder="Full address for pickup" value={data.address || ""} onChange={(e) => onChange("address", e.target.value)} className="mt-1.5" rows={3} />
        </div>
      </div>
    </div>
  );
};

export default StepYourInfo;
