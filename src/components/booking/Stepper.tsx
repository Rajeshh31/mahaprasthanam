import { cn } from "@/lib/utils";

interface StepperProps {
  currentStep: number;
  steps: { label: string }[];
}

const Stepper = ({ currentStep, steps }: StepperProps) => {
  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                i < currentStep
                  ? "bg-primary text-primary-foreground"
                  : i === currentStep
                  ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {i + 1}
            </div>
            <span className="mt-1 hidden text-xs text-muted-foreground sm:block">{step.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={cn("mb-5 hidden h-px w-8 sm:block", i < currentStep ? "bg-primary" : "bg-border")} />
          )}
        </div>
      ))}
    </div>
  );
};

export default Stepper;
