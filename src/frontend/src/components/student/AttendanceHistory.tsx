import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar, History, MapPin, TrendingUp } from "lucide-react";
import { AttendanceStatus } from "../../backend";
import { useGetMyAttendanceRecords } from "../../hooks/useQueries";

export default function AttendanceHistory() {
  const { data: attendance, isLoading } = useGetMyAttendanceRecords();

  const formatDateTime = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    if (status === AttendanceStatus.present) {
      return <Badge className="bg-green-500">Present</Badge>;
    }
    if (status === AttendanceStatus.late) {
      return <Badge className="bg-yellow-500">Late</Badge>;
    }
    if (status === AttendanceStatus.absent) {
      return <Badge variant="destructive">Absent</Badge>;
    }
    return <Badge variant="outline">Unknown</Badge>;
  };

  const presentCount =
    attendance?.filter((r) => r.status === AttendanceStatus.present).length ||
    0;
  const totalCount = attendance?.length || 0;
  const attendanceRate =
    totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : "0";

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">
            Loading attendance history...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Classes</CardDescription>
            <CardTitle className="text-3xl">{totalCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Present</CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {presentCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Attendance Rate</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {attendanceRate}%
              <TrendingUp className="h-6 w-6 text-green-600" />
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
          <CardDescription>Your complete attendance record</CardDescription>
        </CardHeader>
        <CardContent>
          {!attendance || attendance.length === 0 ? (
            <div className="text-center py-12">
              <History className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No attendance records yet. Check in to your first class!
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Class ID</TableHead>
                    <TableHead>Check-in Time</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.map((record) => (
                    <TableRow key={`${record.scheduleId}-${record.timestamp}`}>
                      <TableCell className="font-mono text-sm">
                        {record.scheduleId}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {formatDateTime(record.timestamp)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {record.location.latitude.toFixed(4)},{" "}
                          {record.location.longitude.toFixed(4)}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
