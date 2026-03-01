import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, ArrowRight, Eye, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiClient, Booking } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

const AdminBookings = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();
  const ITEMS_PER_PAGE = 10;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["adminBookings", currentPage, filterStatus, searchQuery],
    queryFn: () =>
      apiClient.getAllBookingsAdmin(
        ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE,
        filterStatus,
        searchQuery
      ),
  });

  const bookings = data?.data || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleStatusChange = (value: string) => {
    setFilterStatus(value === "all" ? undefined : value);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(0); // Reset to first page on search change
  };

  const viewBooking = (id: string) => {
    navigate(`/admin/bookings/${id}`);
  };

  const editBooking = (id: string) => {
    // Implement actual edit functionality or navigate to edit page
    toast({
      title: "Edit Booking",
      description: `Editing booking ID: ${id}`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading bookings...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-red-500">
        Error: {error?.message || "Failed to fetch bookings"}
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <h2 className="text-2xl font-bold">Manage Bookings</h2>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-medium">Bookings Overview</CardTitle>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search by booking # or phone..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full max-w-sm"
            />
            <Select value={filterStatus || "all"} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-center text-muted-foreground">No bookings found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking #</TableHead>
                  <TableHead>Deceased Name</TableHead>
                  <TableHead>Contact Phone</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">{booking.bookingNumber}</TableCell>
                    <TableCell>{booking.deceasedName}</TableCell>
                    <TableCell>{booking.phone}</TableCell>
                    <TableCell>{booking.preferredDate}</TableCell>
                    <TableCell>₹{booking.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>{booking.status}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => viewBooking(booking.id)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => editBooking(booking.id)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-4 flex items-center justify-end space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
            >
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminBookings;

