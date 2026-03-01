import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NotebookText, DollarSign, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

const AdminDashboard = () => {
  const { data: metrics, isLoading, isError } = useQuery({
    queryKey: ["dashboardMetrics"],
    queryFn: () => apiClient.getDashboardMetrics(),
  });

  if (isLoading) {
    return <div className="text-center py-8">Loading dashboard data...</div>;
  }

  if (isError || !metrics) {
    return <div className="text-center py-8 text-red-500">Failed to load dashboard data.</div>;
  }

  const { totalBookings, bookingsByStatus, totalPayments, totalFilesSize } = metrics.data;

  return (
    <div className="grid gap-6">
      <h2 className="text-2xl font-bold">Admin Dashboard</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <NotebookText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
            {/* You can add more detailed stats or a link to bookings page here */}
          </CardContent>
        </Card>

        {Object.entries(bookingsByStatus).map(([status, count]) => (
          <Card key={status}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bookings ({status})</CardTitle>
              <NotebookText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalPayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Successful payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files Storage</CardTitle>
            <File className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(totalFilesSize)}</div>
            <p className="text-xs text-muted-foreground">Documents in GridFS</p>
          </CardContent>
        </Card>

        {/* Active Users card can be re-added if user management is expanded */}
        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-muted-foreground">+201 since last hour</p>
          </CardContent>
        </Card> */}
      </div>
      {/* Further dashboard content can be added here */}
    </div>
  );
};

export default AdminDashboard;
