import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart3, Calendar, Download, Users } from "lucide-react";
import { useState } from "react";
import { AttendanceStatus } from "../../backend";
import {
  useGetClassAttendance,
  useGetMySchedules,
} from "../../hooks/useQueries";
import { useStudentProfiles } from "../../hooks/useStudentProfiles";

export default function AttendanceReports() {
  const { data: schedules, isLoading: schedulesLoading } = useGetMySchedules();
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null,
  );
  const { data: attendance, isLoading: attendanceLoading } =
    useGetClassAttendance(selectedScheduleId);

  const selectedSchedule = schedules?.find((s) => s.id === selectedScheduleId);

  // Get all unique student principals from attendance records
  const studentPrincipals = attendance
    ? [...new Set(attendance.map((r) => r.studentId.toString()))]
    : [];

  const { data: profileMap } = useStudentProfiles(studentPrincipals);

  const formatDateTime = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusLabel = (status: AttendanceStatus): string => {
    if (status === AttendanceStatus.present) return "Present";
    if (status === AttendanceStatus.late) return "Late";
    if (status === AttendanceStatus.absent) return "Absent";
    return "Unknown";
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    if (status === AttendanceStatus.present)
      return <Badge className="bg-green-500">Present</Badge>;
    if (status === AttendanceStatus.late)
      return <Badge className="bg-yellow-500">Late</Badge>;
    if (status === AttendanceStatus.absent)
      return <Badge variant="destructive">Absent</Badge>;
    return <Badge variant="outline">Unknown</Badge>;
  };

  const getStudentInfo = (principalStr: string) => {
    // First try backend-resolved profiles
    if (profileMap?.[principalStr]) {
      return profileMap[principalStr];
    }
    // Fallback: localStorage (same-device)
    try {
      const raw = localStorage.getItem("smartattend_ext_profiles");
      if (raw) {
        const profiles: Record<string, { prn?: string; fullName?: string }> =
          JSON.parse(raw);
        const p = profiles[principalStr];
        if (p) return { name: p.fullName || "—", prn: p.prn || null };
      }
    } catch {
      /* ignore */
    }
    return { name: "—", prn: null };
  };

  const handleExportCSV = () => {
    if (!attendance || !selectedScheduleId || !selectedSchedule) return;

    const dateStr =
      attendance.length > 0
        ? new Date(
            Number(attendance[0].timestamp) / 1000000,
          ).toLocaleDateString("en-CA")
        : new Date().toLocaleDateString("en-CA");

    const subject = selectedSchedule.className;
    const attendanceHeader = `Attendance (${dateStr})`;

    const rows = [
      ["Name", "PRN", "Subject", attendanceHeader],
      ...attendance.map((r) => {
        const principalStr = r.studentId.toString();
        const { name, prn } = getStudentInfo(principalStr);
        return [name || "—", prn || "—", subject, getStatusLabel(r.status)];
      }),
    ];

    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${selectedScheduleId}_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (schedulesLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Loading schedules...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Attendance Reports</CardTitle>
          <CardDescription>
            View detailed attendance records for your classes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="schedule-select">Select Class Schedule</Label>
            <Select
              value={selectedScheduleId || ""}
              onValueChange={setSelectedScheduleId}
            >
              <SelectTrigger id="schedule-select" data-ocid="reports.select">
                <SelectValue placeholder="Choose a schedule to view attendance" />
              </SelectTrigger>
              <SelectContent>
                {schedules?.map((schedule) => (
                  <SelectItem key={schedule.id} value={schedule.id}>
                    {schedule.className} —{" "}
                    {new Date(
                      Number(schedule.startTime) / 1000000,
                    ).toLocaleDateString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedSchedule && (
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {selectedSchedule.className}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedScheduleId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Attendance Records</CardTitle>
                <CardDescription>
                  {attendance?.length || 0} student
                  {attendance?.length !== 1 ? "s" : ""} checked in
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-5 w-5" />
                  <span className="text-2xl font-bold">
                    {attendance?.length || 0}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportCSV}
                  disabled={!attendance || attendance.length === 0}
                  data-ocid="reports.secondary_button"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {attendanceLoading ? (
              <div
                className="text-center py-12"
                data-ocid="reports.loading_state"
              >
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-4 text-muted-foreground">
                  Loading attendance...
                </p>
              </div>
            ) : !attendance || attendance.length === 0 ? (
              <div
                className="text-center py-12"
                data-ocid="reports.empty_state"
              >
                <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No attendance records yet for this class.
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>PRN</TableHead>
                      <TableHead>Check-in Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendance.map((record, index) => {
                      const principalStr = record.studentId.toString();
                      const { name, prn } = getStudentInfo(principalStr);
                      return (
                        <TableRow
                          key={`${record.studentId}-${record.timestamp}`}
                          data-ocid={`reports.item.${index + 1}`}
                        >
                          <TableCell className="text-sm">
                            {name || "—"}
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {prn || "—"}
                          </TableCell>
                          <TableCell>
                            {formatDateTime(record.timestamp)}
                          </TableCell>
                          <TableCell>{getStatusBadge(record.status)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
