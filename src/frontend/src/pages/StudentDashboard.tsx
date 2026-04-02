import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, QrCode } from "lucide-react";
import AttendanceHistory from "../components/student/AttendanceHistory";
import CheckInForm from "../components/student/CheckInForm";

export default function StudentDashboard() {
  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
        <p className="text-muted-foreground">
          Check in to your classes and view your attendance history
        </p>
      </div>

      <Tabs defaultValue="checkin" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
          <TabsTrigger value="checkin" className="gap-2">
            <QrCode className="h-4 w-4" />
            Check In
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="checkin" className="space-y-4">
          <CheckInForm />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <AttendanceHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
