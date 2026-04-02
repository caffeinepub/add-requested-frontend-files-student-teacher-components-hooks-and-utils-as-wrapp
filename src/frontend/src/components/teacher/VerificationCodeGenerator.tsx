import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Copy, QrCode, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { AttendanceRecord } from "../../backend";
import { AttendanceStatus } from "../../backend";
import { useActor } from "../../hooks/useActor";
import {
  useCreateVerificationCode,
  useGetMySchedules,
} from "../../hooks/useQueries";
import { useStudentProfiles } from "../../hooks/useStudentProfiles";

function getStatusBadge(status: AttendanceStatus) {
  if (status === AttendanceStatus.present)
    return <Badge className="bg-green-500 hover:bg-green-600">Present</Badge>;
  if (status === AttendanceStatus.late)
    return <Badge className="bg-yellow-500 hover:bg-yellow-600">Late</Badge>;
  if (status === AttendanceStatus.absent)
    return <Badge variant="destructive">Absent</Badge>;
  return <Badge variant="outline">Unknown</Badge>;
}

function PresentStudentsPanel({ scheduleId }: { scheduleId: string }) {
  const { actor, isFetching } = useActor();

  const { data: attendance, isLoading } = useQuery<AttendanceRecord[]>({
    queryKey: ["classAttendance", scheduleId, "live"],
    queryFn: async () => {
      if (!actor || !scheduleId) return [];
      return actor.getClassAttendance(scheduleId);
    },
    enabled: !!actor && !isFetching && !!scheduleId,
    refetchInterval: 10000,
  });

  const studentPrincipals = attendance
    ? [...new Set(attendance.map((r) => r.studentId.toString()))]
    : [];

  const { data: profileMap } = useStudentProfiles(studentPrincipals);

  const getStudentInfo = (principalStr: string) => {
    if (profileMap?.[principalStr]) return profileMap[principalStr];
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

  const formatTime = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const presentCount =
    attendance?.filter(
      (r) =>
        r.status === AttendanceStatus.present ||
        r.status === AttendanceStatus.late,
    ).length ?? 0;

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Present Students
            </CardTitle>
            <CardDescription>
              Live attendance — refreshes every 10 seconds
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className="text-base px-3 py-1"
            data-ocid="codes.present_count"
          >
            {presentCount} present
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8" data-ocid="codes.loading_state">
            <div className="inline-block h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="mt-3 text-sm text-muted-foreground">
              Loading attendance...
            </p>
          </div>
        ) : !attendance || attendance.length === 0 ? (
          <div className="text-center py-8" data-ocid="codes.empty_state">
            <Users className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-sm">
              No students have checked in yet.
            </p>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table data-ocid="codes.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>PRN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Check-in Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.map((record, index) => {
                  const principalStr = record.studentId.toString();
                  const { name, prn } = getStudentInfo(principalStr);
                  return (
                    <TableRow
                      key={`${record.studentId}-${record.timestamp}`}
                      data-ocid={`codes.item.${index + 1}`}
                    >
                      <TableCell className="font-medium text-sm">
                        {name || "—"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {prn || "—"}
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatTime(record.timestamp)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerificationCodeGenerator() {
  const { data: schedules, isLoading } = useGetMySchedules();
  const createCode = useCreateVerificationCode();

  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  const [duration, setDuration] = useState("30");
  const [generatedCode, setGeneratedCode] = useState("");
  const [expirationTime, setExpirationTime] = useState<Date | null>(null);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleGenerate = async () => {
    if (!selectedScheduleId) {
      toast.error("Please select a class schedule");
      return;
    }

    const code = generateRandomCode();
    const durationMinutes = Number.parseInt(duration);
    const expiration = new Date(Date.now() + durationMinutes * 60 * 1000);
    const expirationNano = BigInt(expiration.getTime() * 1000000);

    try {
      await createCode.mutateAsync({
        scheduleId: selectedScheduleId,
        code,
        expirationTime: expirationNano,
      });
      setGeneratedCode(code);
      setExpirationTime(expiration);
      toast.success("Verification code generated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to generate code");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    toast.success("Code copied to clipboard");
  };

  const selectedSchedule = schedules?.find((s) => s.id === selectedScheduleId);

  if (isLoading) {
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
    <div className="space-y-0">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Generate Verification Code</CardTitle>
            <CardDescription>
              Create a time-limited code for student check-ins
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="schedule">Select Class Schedule</Label>
              <Select
                value={selectedScheduleId}
                onValueChange={(val) => {
                  setSelectedScheduleId(val);
                  setGeneratedCode("");
                  setExpirationTime(null);
                }}
              >
                <SelectTrigger id="schedule" data-ocid="codes.select">
                  <SelectValue placeholder="Choose a schedule" />
                </SelectTrigger>
                <SelectContent>
                  {schedules?.map((schedule) => (
                    <SelectItem key={schedule.id} value={schedule.id}>
                      {schedule.className} -{" "}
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
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {new Date(
                    Number(selectedSchedule.startTime) / 1000000,
                  ).toLocaleString()}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="duration">Code Valid For (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="5"
                max="180"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                data-ocid="codes.input"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={createCode.isPending || !selectedScheduleId}
              className="w-full"
              data-ocid="codes.primary_button"
            >
              {createCode.isPending ? "Generating..." : "Generate Code"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Code</CardTitle>
            <CardDescription>
              Share this code with your students
            </CardDescription>
          </CardHeader>
          <CardContent>
            {generatedCode ? (
              <div className="space-y-6">
                <div className="flex items-center justify-center p-8 bg-primary/5 rounded-lg border-2 border-dashed border-primary/20">
                  <div className="text-center space-y-4">
                    <QrCode className="h-12 w-12 text-primary mx-auto" />
                    <div className="text-5xl font-bold tracking-wider text-primary">
                      {generatedCode}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      data-ocid="codes.secondary_button"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Code
                    </Button>
                  </div>
                </div>

                {expirationTime && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Expires at:</span>
                      <Badge variant="outline">
                        {expirationTime.toLocaleTimeString()}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Valid for:</span>
                      <Badge variant="outline">{duration} minutes</Badge>
                    </div>
                  </div>
                )}

                <div className="rounded-lg bg-muted p-4">
                  <p className="text-sm text-muted-foreground">
                    Students can use this code to check in to the selected
                    class. The code will expire automatically after the
                    specified duration.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <QrCode className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No active code. Generate one to get started.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedScheduleId && generatedCode && (
        <PresentStudentsPanel scheduleId={selectedScheduleId} />
      )}
    </div>
  );
}
