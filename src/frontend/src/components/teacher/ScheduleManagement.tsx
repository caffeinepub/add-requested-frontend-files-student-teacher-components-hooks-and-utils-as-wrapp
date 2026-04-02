import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Calendar, Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ClassSchedule } from "../../backend";
import {
  useCreateClassSchedule,
  useDeleteClassSchedule,
  useGetMySchedules,
  useUpdateClassSchedule,
} from "../../hooks/useQueries";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function parseClassName(className: string) {
  const parts = className.split(" | ");
  return {
    courseName: parts[0] || className,
    courseCode: parts[1] || "",
    day: parts[2] || "",
    timeSlot: parts[3] || "",
  };
}

export default function ScheduleManagement() {
  const { data: schedules, isLoading } = useGetMySchedules();
  const createSchedule = useCreateClassSchedule();
  const updateSchedule = useUpdateClassSchedule();
  const deleteSchedule = useDeleteClassSchedule();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ClassSchedule | null>(
    null,
  );
  const [formData, setFormData] = useState({
    courseName: "",
    courseCode: "",
    day: "Monday",
    timeSlot: "",
    semesterStart: "",
    semesterEnd: "",
  });

  const resetForm = () => {
    setFormData({
      courseName: "",
      courseCode: "",
      day: "Monday",
      timeSlot: "",
      semesterStart: "",
      semesterEnd: "",
    });
    setEditingSchedule(null);
  };

  const handleEdit = (schedule: ClassSchedule) => {
    const parsed = parseClassName(schedule.className);
    const startDate = new Date(Number(schedule.startTime) / 1_000_000);
    const endDate = new Date(Number(schedule.endTime) / 1_000_000);
    setFormData({
      courseName: parsed.courseName,
      courseCode: parsed.courseCode,
      day: parsed.day || "Monday",
      timeSlot: parsed.timeSlot,
      semesterStart: startDate.toISOString().split("T")[0],
      semesterEnd: endDate.toISOString().split("T")[0],
    });
    setEditingSchedule(schedule);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const {
      courseName,
      courseCode,
      day,
      timeSlot,
      semesterStart,
      semesterEnd,
    } = formData;
    if (
      !courseName ||
      !courseCode ||
      !timeSlot ||
      !semesterStart ||
      !semesterEnd
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (new Date(semesterEnd) <= new Date(semesterStart)) {
      toast.error("Semester end date must be after start date");
      return;
    }

    const className = `${courseName} | ${courseCode} | ${day} | ${timeSlot}`;
    const startTime = BigInt(new Date(semesterStart).getTime() * 1_000_000);
    const endTime = BigInt(new Date(semesterEnd).getTime() * 1_000_000);
    const location = { latitude: 0, longitude: 0 };

    try {
      if (editingSchedule) {
        await updateSchedule.mutateAsync({
          id: editingSchedule.id,
          className,
          startTime,
          endTime,
          location,
        });
        toast.success("Schedule updated successfully");
      } else {
        const id = `schedule_${Date.now()}`;
        await createSchedule.mutateAsync({
          id,
          className,
          startTime,
          endTime,
          location,
        });
        toast.success("Schedule created successfully");
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || "Failed to save schedule");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this schedule?")) return;
    try {
      await deleteSchedule.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
    }
  };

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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Timetable / Schedules</CardTitle>
            <CardDescription>
              Create and manage your course timetable
            </CardDescription>
          </div>
          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger asChild>
              <Button data-ocid="schedule.open_modal_button">
                <Plus className="mr-2 h-4 w-4" />
                New Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>
                    {editingSchedule ? "Edit Schedule" : "Create New Schedule"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingSchedule
                      ? "Update the schedule details"
                      : "Add a new timetable entry"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="courseName">Course Name *</Label>
                    <Input
                      id="courseName"
                      placeholder="e.g., Data Structures"
                      value={formData.courseName}
                      onChange={(e) =>
                        setFormData({ ...formData, courseName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="courseCode">Course Code *</Label>
                    <Input
                      id="courseCode"
                      placeholder="e.g., CS3212"
                      value={formData.courseCode}
                      onChange={(e) =>
                        setFormData({ ...formData, courseCode: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="day">Day *</Label>
                    <Select
                      value={formData.day}
                      onValueChange={(v) =>
                        setFormData({ ...formData, day: v })
                      }
                    >
                      <SelectTrigger id="day">
                        <SelectValue placeholder="Select day" />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeSlot">Time Slot *</Label>
                    <Input
                      id="timeSlot"
                      placeholder="e.g., 09:00-10:00"
                      value={formData.timeSlot}
                      onChange={(e) =>
                        setFormData({ ...formData, timeSlot: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="semesterStart">Semester Start *</Label>
                      <Input
                        id="semesterStart"
                        type="date"
                        value={formData.semesterStart}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            semesterStart: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="semesterEnd">Semester End *</Label>
                      <Input
                        id="semesterEnd"
                        type="date"
                        value={formData.semesterEnd}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            semesterEnd: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={
                      createSchedule.isPending || updateSchedule.isPending
                    }
                    data-ocid="schedule.submit_button"
                  >
                    {createSchedule.isPending || updateSchedule.isPending
                      ? "Saving..."
                      : editingSchedule
                        ? "Update"
                        : "Create"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {!schedules || schedules.length === 0 ? (
          <div className="text-center py-12" data-ocid="schedule.empty_state">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No schedules yet. Create your first timetable entry!
            </p>
          </div>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Name</TableHead>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Time Slot</TableHead>
                  <TableHead>Semester Start</TableHead>
                  <TableHead>Semester End</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule, idx) => {
                  const parsed = parseClassName(schedule.className);
                  const startDate = new Date(
                    Number(schedule.startTime) / 1_000_000,
                  ).toLocaleDateString();
                  const endDate = new Date(
                    Number(schedule.endTime) / 1_000_000,
                  ).toLocaleDateString();
                  return (
                    <TableRow
                      key={schedule.id}
                      data-ocid={`schedule.item.${idx + 1}`}
                    >
                      <TableCell className="font-medium">
                        {parsed.courseName}
                      </TableCell>
                      <TableCell>{parsed.courseCode}</TableCell>
                      <TableCell>{parsed.day}</TableCell>
                      <TableCell>{parsed.timeSlot}</TableCell>
                      <TableCell>{startDate}</TableCell>
                      <TableCell>{endDate}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(schedule)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(schedule.id)}
                            disabled={deleteSchedule.isPending}
                            data-ocid={`schedule.delete_button.${idx + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
