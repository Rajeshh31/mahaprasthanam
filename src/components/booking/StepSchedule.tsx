import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface StepScheduleProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepSchedule = ({ data, onChange }: StepScheduleProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Schedule</h2>
        <p className="mt-1 text-sm text-muted-foreground">Select your preferred date and time</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Preferred Date</Label>
          <Input type="date" value={data.date || ""} onChange={(e) => onChange("date", e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label>Preferred Time Slot</Label>
          <Select value={data.timeSlot || ""} onValueChange={(v) => onChange("timeSlot", v)}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select time slot" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="6am">6:00 AM - 8:00 AM</SelectItem>
              <SelectItem value="8am">8:00 AM - 10:00 AM</SelectItem>
              <SelectItem value="10am">10:00 AM - 12:00 PM</SelectItem>
              <SelectItem value="12pm">12:00 PM - 2:00 PM</SelectItem>
              <SelectItem value="2pm">2:00 PM - 4:00 PM</SelectItem>
              <SelectItem value="4pm">4:00 PM - 6:00 PM</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default StepSchedule;
