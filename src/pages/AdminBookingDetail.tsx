import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiClient, Booking } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const AdminBookingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: booking, isLoading, isError, error } = useQuery({
    queryKey: ["adminBooking", id],
    queryFn: () => apiClient.getBookingAdmin(id!),
    enabled: !!id,
  });

  const [editData, setEditData] = useState<Partial<Booking>>({});

  useEffect(() => {
    if (booking?.data) {
      setEditData({
        status: booking.data.status,
        confirmedDate: booking.data.confirmedDate,
        confirmedTime: booking.data.confirmedTime,
        notes: booking.data.notes,
      });
    }
  }, [booking]);

  const updateBookingMutation = useMutation({
    mutationFn: (data: Partial<Booking>) => apiClient.updateBookingAdmin(id!, data),
    onSuccess: () => {
      toast({
        title: "Booking Updated",
        description: "Booking details have been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["adminBooking", id] });
      queryClient.invalidateQueries({ queryKey: ["adminBookings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
    },
    onError: (err: any) => {
      toast({
        title: "Update Failed",
        description: err.message || "Failed to update booking details.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setEditData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (value: string, id: string) => {
    setEditData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBookingMutation.mutate(editData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading booking details...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-red-500">
        Error: {error?.message || "Failed to fetch booking details"}
      </div>
    );
  }

  if (!booking?.data) {
    return <div className="text-center py-8">No booking found for this ID.</div>;
  }

  const currentBooking = booking.data;

  return (
    <div className="grid gap-6">
      <Button variant="outline" className="w-fit" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Bookings
      </Button>

      <h2 className="text-2xl font-bold">Booking Details: {currentBooking.bookingNumber}</h2>

      <form onSubmit={handleSubmit} className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Booking Information</CardTitle>
            <CardDescription>View and update core booking details.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="bookingNumber">Booking Number</Label>
              <Input id="bookingNumber" value={currentBooking.bookingNumber} disabled />
            </div>
            <div>
              <Label htmlFor="deceasedName">Deceased Name</Label>
              <Input id="deceasedName" value={currentBooking.deceasedName} disabled />
            </div>
            <div>
              <Label htmlFor="contactName">Contact Name</Label>
              <Input id="contactName" value={currentBooking.contactName} disabled />
            </div>
            <div>
              <Label htmlFor="phone">Contact Phone</Label>
              <Input id="phone" value={currentBooking.phone} disabled />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={currentBooking.email || "N/A"} disabled />
            </div>
            <div>
              <Label htmlFor="preferredDate">Preferred Date</Label>
              <Input id="preferredDate" value={currentBooking.preferredDate} disabled />
            </div>
            <div>
              <Label htmlFor="preferredTimeSlot">Preferred Time Slot</Label>
              <Input id="preferredTimeSlot" value={currentBooking.preferredTimeSlot} disabled />
            </div>
            <div>
              <Label htmlFor="totalAmount">Total Amount</Label>
              <Input id="totalAmount" value={`₹${currentBooking.totalAmount.toFixed(2)}`} disabled />
            </div>
            <div>
              <Label htmlFor="paymentStatus">Payment Status</Label>
              <Input id="paymentStatus" value={currentBooking.paymentStatus} disabled />
            </div>
            <div>
              <Label htmlFor="createdAt">Created At</Label>
              <Input id="createdAt" value={new Date(currentBooking.createdAt).toLocaleString()} disabled />
            </div>
            <div>
              <Label htmlFor="updatedAt">Last Updated</Label>
              <Input id="updatedAt" value={new Date(currentBooking.updatedAt).toLocaleString()} disabled />
            </div>

            {/* Editable fields */}
            <div>
              <Label htmlFor="status">Booking Status</Label>
              <Select
                value={editData.status || ""}
                onValueChange={(value) => handleSelectChange(value, "status")}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="confirmedDate">Confirmed Date</Label>
              <Input
                id="confirmedDate"
                type="date"
                value={editData.confirmedDate || ""}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label htmlFor="confirmedTime">Confirmed Time</Label>
              <Input
                id="confirmedTime"
                type="time"
                value={editData.confirmedTime || ""}
                onChange={handleInputChange}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
            <CardDescription>Internal notes for this booking.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              id="notes"
              placeholder="Add internal notes about the booking..."
              value={editData.notes || ""}
              onChange={handleInputChange}
              rows={5}
            />
          </CardContent>
        </Card>

        {currentBooking.documents && currentBooking.documents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Uploaded documents related to this booking.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {currentBooking.documents.map((fileId) => (
                <div key={fileId} className="flex items-center justify-between rounded-md border p-3">
                  <span className="text-sm font-medium">{`Document_${fileId.substring(0, 8)}...` || "N/A"}</span>
                  <a
                    href={apiClient.getDocumentUrl(fileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" /> View/Download
                    </Button>
                  </a>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Button type="submit" className="w-fit" disabled={updateBookingMutation.isPending}>
          {updateBookingMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </div>
  );
};

export default AdminBookingDetail;
