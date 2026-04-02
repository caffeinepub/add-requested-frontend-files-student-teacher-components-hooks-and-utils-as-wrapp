import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Calendar, FileSpreadsheet, QrCode } from "lucide-react";
import { useState } from "react";
import AttendanceReports from "../components/teacher/AttendanceReports";
import ScheduleManagement from "../components/teacher/ScheduleManagement";
import VerificationCodeGenerator from "../components/teacher/VerificationCodeGenerator";
import XlsAttendance from "../components/teacher/XlsAttendance";

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState("schedules");

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your class schedules, generate verification codes, and track
          attendance
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger
            value="schedules"
            className="gap-2"
            data-ocid="teacher.tab"
          >
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Schedules</span>
          </TabsTrigger>
          <TabsTrigger value="codes" className="gap-2" data-ocid="teacher.tab">
            <QrCode className="h-4 w-4" />
            <span className="hidden sm:inline">Codes</span>
          </TabsTrigger>
          <TabsTrigger
            value="reports"
            className="gap-2"
            data-ocid="teacher.tab"
          >
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Reports</span>
          </TabsTrigger>
          <TabsTrigger value="xls" className="gap-2" data-ocid="teacher.tab">
            <FileSpreadsheet className="h-4 w-4" />
            <span className="hidden sm:inline">XLS Attendance</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedules" className="space-y-4">
          <ScheduleManagement />
        </TabsContent>

        <TabsContent value="codes" className="space-y-4">
          <VerificationCodeGenerator />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <AttendanceReports />
        </TabsContent>

        <TabsContent value="xls" className="space-y-4">
          <XlsAttendance />
        </TabsContent>
      </Tabs>
    </div>
  );
}
