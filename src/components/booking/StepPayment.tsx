import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface StepPaymentProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepPayment = ({ data, onChange }: StepPaymentProps) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Payment & Confirmation</h2>
        <p className="mt-1 text-sm text-muted-foreground">Review your booking and complete payment</p>
      </div>

      <div className="space-y-3 rounded-lg border bg-secondary/50 p-6">
        <h3 className="font-serif text-lg font-semibold text-foreground">Booking Summary</h3>
        <div className="space-y-2 text-sm">
          {data.name && <SummaryRow label="Deceased Name" value={data.name} />}
          {data.method && <SummaryRow label="Cremation Method" value={data.method === "traditional" ? "Traditional" : "Electric"} />}
          {data.vehicle && <SummaryRow label="Vehicle" value={data.vehicle} />}
          {data.priest && data.priest !== "none" && <SummaryRow label="Priest Service" value={data.priest === "basic" ? "Basic Rituals" : "Full Ceremony"} />}
          {data.date && <SummaryRow label="Date" value={data.date} />}
          {data.timeSlot && <SummaryRow label="Time Slot" value={data.timeSlot} />}
          {data.contactName && <SummaryRow label="Contact" value={data.contactName} />}
          {data.phone && <SummaryRow label="Phone" value={data.phone} />}
        </div>
      </div>

      <div className="rounded-lg border p-6 text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-primary" />
        <p className="mt-3 font-serif text-lg font-semibold text-foreground">Ready to Confirm</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Our team will contact you shortly after confirmation to finalize arrangements.
        </p>
      </div>
    </div>
  );
};

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium capitalize text-foreground">{value}</span>
  </div>
);

export default StepPayment;
