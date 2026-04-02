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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Save, Upload, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface Student {
  prn: string;
  name: string;
}

interface AttendanceData {
  students: Student[];
  records: Record<string, Record<string, "present" | "absent">>;
}

const STORAGE_KEY = "smartattend_xls_attendance";

function loadData(): AttendanceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { students: [], records: {} };
  } catch {
    return { students: [], records: {} };
  }
}

function saveData(data: AttendanceData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function XlsAttendance() {
  const [data, setData] = useState<AttendanceData>(loadData);
  const [markDate, setMarkDate] = useState(todayStr());
  const [markState, setMarkState] = useState<
    Record<string, "present" | "absent">
  >({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const existing = data.records[markDate] || {};
    const init: Record<string, "present" | "absent"> = {};
    for (const s of data.students) {
      init[s.prn] = existing[s.prn] || "present";
    }
    setMarkState(init);
  }, [markDate, data.students, data.records]);

  const parseCSV = (text: string): Student[] => {
    const lines = text.trim().split("\n").filter(Boolean);
    const students: Student[] = [];
    const start = lines[0]?.toLowerCase().includes("prn") ? 1 : 0;
    for (let i = start; i < lines.length; i++) {
      const parts = lines[i].split(",");
      const prn = parts[0]?.trim();
      const name = parts[1]?.trim();
      if (prn && name) students.push({ prn, name });
    }
    return students;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith(".csv")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const students = parseCSV(text);
        if (students.length === 0) {
          toast.error(
            "No valid student data found. Expected CSV with PRN,FullName columns.",
          );
          return;
        }
        const updated = { ...data, students };
        setData(updated);
        saveData(updated);
        toast.success(`Loaded ${students.length} students from CSV`);
      };
      reader.readAsText(file);
    } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
      toast.info(
        "XLSX format detected. Please convert to CSV (PRN,FullName) and re-upload.",
      );
    } else {
      toast.error("Unsupported file format. Please upload a .csv file.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSaveAttendance = () => {
    if (data.students.length === 0) {
      toast.error("Upload a student list first.");
      return;
    }
    const updated: AttendanceData = {
      ...data,
      records: { ...data.records, [markDate]: { ...markState } },
    };
    setData(updated);
    saveData(updated);
    toast.success(`Attendance saved for ${markDate}`);
  };

  const handleExportCSV = () => {
    if (data.students.length === 0) {
      toast.error("No data to export.");
      return;
    }
    const dates = Object.keys(data.records).sort();
    const header = ["PRN", "Name", ...dates].join(",");
    const rows = data.students.map((s) =>
      [
        s.prn,
        `"${s.name}"`,
        ...dates.map((d) =>
          data.records[d]?.[s.prn] === "present" ? "P" : "A",
        ),
      ].join(","),
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_full_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openFilePicker = () => fileRef.current?.click();

  const allDates = Object.keys(data.records).sort();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Student List
          </CardTitle>
          <CardDescription>
            Upload a CSV file with columns: PRN, FullName
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <button
            type="button"
            className="w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            onClick={openFilePicker}
            data-ocid="xls.dropzone"
          >
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">Click to upload CSV file</p>
            <p className="text-xs text-muted-foreground mt-1">
              Expected format: PRN,FullName (one student per row)
            </p>
            <p className="text-xs text-muted-foreground">
              XLSX files: please convert to CSV first
            </p>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleFileUpload}
            data-ocid="xls.upload_button"
          />

          {data.students.length > 0 && (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PRN</TableHead>
                    <TableHead>Full Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.students.map((s, i) => (
                    <TableRow key={s.prn} data-ocid={`xls.item.${i + 1}`}>
                      <TableCell className="font-mono">{s.prn}</TableCell>
                      <TableCell>{s.name}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {data.students.length === 0 && (
            <div
              className="text-center py-4 text-muted-foreground text-sm"
              data-ocid="xls.empty_state"
            >
              <Users className="mx-auto h-8 w-8 mb-2" />
              No students loaded yet.
            </div>
          )}
        </CardContent>
      </Card>

      {data.students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
            <CardDescription>
              Select date and mark each student present or absent
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end gap-4">
              <div className="space-y-2">
                <Label htmlFor="markDate">Date</Label>
                <Input
                  id="markDate"
                  type="date"
                  value={markDate}
                  onChange={(e) => setMarkDate(e.target.value)}
                  data-ocid="xls.input"
                />
              </div>
              <Button
                onClick={handleSaveAttendance}
                data-ocid="xls.save_button"
              >
                <Save className="mr-2 h-4 w-4" />
                Save Attendance
              </Button>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PRN</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.students.map((s, i) => (
                    <TableRow key={s.prn} data-ocid={`xls.row.${i + 1}`}>
                      <TableCell className="font-mono">{s.prn}</TableCell>
                      <TableCell>{s.name}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={
                              markState[s.prn] === "present"
                                ? "default"
                                : "outline"
                            }
                            onClick={() =>
                              setMarkState((prev) => ({
                                ...prev,
                                [s.prn]: "present",
                              }))
                            }
                            className={
                              markState[s.prn] === "present"
                                ? "bg-green-600 hover:bg-green-700"
                                : ""
                            }
                          >
                            Present
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              markState[s.prn] === "absent"
                                ? "destructive"
                                : "outline"
                            }
                            onClick={() =>
                              setMarkState((prev) => ({
                                ...prev,
                                [s.prn]: "absent",
                              }))
                            }
                          >
                            Absent
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {allDates.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Attendance Summary</CardTitle>
                <CardDescription>
                  Full semester attendance matrix
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={handleExportCSV}
                data-ocid="xls.secondary_button"
              >
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PRN</TableHead>
                    <TableHead>Name</TableHead>
                    {allDates.map((d) => (
                      <TableHead key={d} className="text-xs whitespace-nowrap">
                        {d}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.students.map((s, i) => (
                    <TableRow key={s.prn} data-ocid={`xls.item.${i + 1}`}>
                      <TableCell className="font-mono text-sm">
                        {s.prn}
                      </TableCell>
                      <TableCell>{s.name}</TableCell>
                      {allDates.map((d) => {
                        const status = data.records[d]?.[s.prn];
                        return (
                          <TableCell key={d} className="text-center">
                            {status === "present" ? (
                              <Badge className="bg-green-500 text-white px-2 py-0.5">
                                P
                              </Badge>
                            ) : status === "absent" ? (
                              <Badge
                                variant="destructive"
                                className="px-2 py-0.5"
                              >
                                A
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                —
                              </span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
