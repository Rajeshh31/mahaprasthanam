import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Phone, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import Stepper from "@/components/booking/Stepper";
import StepDetails from "@/components/booking/StepDetails";
import StepDocuments from "@/components/booking/StepDocuments";
import StepVehicle from "@/components/booking/StepVehicle";
import StepVIP from "@/components/booking/StepVIP";
import StepPriest from "@/components/booking/StepPriest";
import StepYourInfo from "@/components/booking/StepYourInfo";
import StepSchedule from "@/components/booking/StepSchedule";
import StepPayment from "@/components/booking/StepPayment";
import { apiClient, CreateBookingData, type Booking } from "@/lib/api";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const STEPS = [
  { label: "Details" },
  { label: "Documents" },
  { label: "Vehicle" },
  { label: "VIP" },
  { label: "Priest" },
  { label: "Your Info" },
  { label: "Schedule" },
  { label: "Payment" },
];

const Booking = () => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResponse, setBookingResponse] = useState<Booking | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const loadRazorpayScript = () => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  };

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
      // Calculate total amount dynamically if needed here
      // For now, assume it's calculated on backend or in StepPayment
    }));
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
  };

  const prev = () => {
    if (step > 0) setStep(step - 1);
  };

  const initiatePayment = async (createdBooking: Booking) => {
    if (!window.Razorpay) {
      toast({
        title: "Payment Error",
        description: "Razorpay SDK not loaded. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      const orderResponse = await apiClient.createRazorpayOrder(
        createdBooking.id,
        createdBooking.totalAmount
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderResponse.amount, // Amount in paise
        currency: orderResponse.currency,
        name: "Vaikunta Mahaprasthanam",
        description: `Booking for ${createdBooking.deceasedName}`,
        order_id: orderResponse.orderId,
        handler: async function (response: any) {
          try {
            const verificationResponse = await apiClient.verifyRazorpayPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              createdBooking.id
            );

            if (verificationResponse.success) {
              toast({
                title: "Payment Successful",
                description: "Your booking has been confirmed and payment received.",
              });
              navigate("/confirmation", { state: { booking: createdBooking } }); // Navigate to a confirmation page
            } else {
              toast({
                title: "Payment Verification Failed",
                description: "There was an issue verifying your payment. Please contact support.",
                variant: "destructive",
              });
            }
          } catch (error: any) {
            console.error("Payment verification error:", error);
            toast({
              title: "Payment Error",
              description: error.message || "Payment verification failed.",
              variant: "destructive",
            });
          } finally {
            setIsSubmitting(false);
          }
        },
        prefill: {
          name: createdBooking.contactName,
          email: createdBooking.email || "",
          contact: createdBooking.phone,
        },
        notes: {
          booking_id: createdBooking.id,
        },
        theme: {
          color: "#F2A81C", // Primary color of your theme
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        console.error("Razorpay payment failed:", response);
        toast({
          title: "Payment Failed",
          description: response.error.description || "Your payment could not be processed.",
          variant: "destructive",
        });
        setIsSubmitting(false);
      });

      rzp.open();
    } catch (error: any) {
      console.error("Error during payment initiation:", error);
      toast({
        title: "Payment Error",
        description: error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // Validate required fields (can be more specific per step)
    const requiredFields = [
      'deceasedName', 'deceasedAge', 'deceasedGender', 'deathType',
      'cremationMethod', 'contactName', 'phone', 'address', 'preferredDate', 'preferredTimeSlot',
      // 'totalAmount' is crucial for payment
    ];
    const missingFields = requiredFields.filter(field => !formData[field]);

    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: `Please complete all required fields: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Create the booking on the backend first
      const bookingData: CreateBookingData = {
        deceasedName: formData.deceasedName,
        deceasedAge: parseInt(formData.deceasedAge),
        deceasedGender: formData.deceasedGender as 'male' | 'female' | 'other',
        deathType: formData.deathType as 'natural' | 'accidental' | 'hospital',
        cremationMethod: formData.cremationMethod as 'traditional' | 'electric',
        contactName: formData.contactName,
        relationship: formData.relationship || undefined,
        phone: formData.phone,
        email: formData.email || undefined,
        address: formData.address,
        vehicleType: formData.vehicleType ? (formData.vehicleType as 'ambulance' | 'ac-ambulance' | 'hearse') : undefined,
        vehicleNeededNow: formData.vehicleNeededNow === 'yes',
        priestService: (formData.priestService || 'none') as 'none' | 'basic' | 'full',
        vipService: formData.vipService === 'yes',
        preferredDate: formData.preferredDate,
        preferredTimeSlot: formData.preferredTimeSlot,
        documents: formData.documents ? JSON.parse(formData.documents) : undefined,
      };

      const createBookingResponse = await apiClient.createBooking(bookingData);
      setBookingResponse(createBookingResponse.data);

      if (formData.paymentOption === 'razorpay' && createBookingResponse.data.totalAmount > 0) {
        // 2. If payment is via Razorpay, initiate payment
        await initiatePayment(createBookingResponse.data);
      } else {
        // 3. If no payment or other payment option, just confirm booking
        toast({
          title: "Booking Confirmed",
          description: `Booking number: ${createBookingResponse.data.bookingNumber}. Our team will contact you shortly.`,
        });
        setTimeout(() => {
          navigate('/'); // Navigate to home or confirmation
        }, 2000);
        setIsSubmitting(false);
      }
    } catch (error: any) {
      console.error('Booking submission error:', error);
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to create booking. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    const props = { data: formData, onChange: handleChange };
    switch (step) {
      case 0: return <StepDetails {...props} />;
      case 1: return <StepDocuments {...props} />;
      case 2: return <StepVehicle {...props} />;
      case 3: return <StepVIP {...props} />;
      case 4: return <StepPriest {...props} />;
      case 5: return <StepYourInfo {...props} />;
      case 6: return <StepSchedule {...props} />;
      case 7: return <StepPayment {...props} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
              <span className="font-serif text-sm font-bold text-primary-foreground">V</span>
            </div>
            <span className="font-serif text-sm font-semibold text-foreground">Vaikunta Mahaprasthanam</span>
          </div>
          <a href="tel:1800-XXX-XXXX" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <Phone className="h-4 w-4" /> Help
          </a>
        </div>
      </header>

      <div className="container mx-auto max-w-2xl px-4 py-8">
        <Stepper currentStep={step} steps={STEPS} />

        <Card className="mt-8">
          <CardContent className="p-6 sm:p-8">
            {renderStep()}
          </CardContent>
        </Card>

        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={prev} disabled={step === 0 || isSubmitting} className="gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} className="gap-1.5" disabled={isSubmitting}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-1.5">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                </>
              ) : (
                <>
                  Confirm Booking <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;
