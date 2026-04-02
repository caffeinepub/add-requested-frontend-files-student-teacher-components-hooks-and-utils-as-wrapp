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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveCallerUserProfile } from "../hooks/useQueries";
import { saveExtProfile, saveMyExtProfile } from "../utils/localProfile";

// Encode PRN into the name field so backend stores it and teachers can retrieve it
export function encodeStudentName(fullName: string, prn: string): string {
  return `${fullName} [PRN:${prn}]`;
}

export function decodeStudentName(encoded: string): {
  name: string;
  prn: string | null;
} {
  const match = encoded.match(/^(.+?) \[PRN:(.+?)\]$/);
  if (match) {
    return { name: match[1], prn: match[2] };
  }
  return { name: encoded, prn: null };
}

export default function ProfileSetup() {
  const [role, setRole] = useState<"teacher" | "student">("student");
  const saveProfile = useSaveCallerUserProfile();
  const { identity } = useInternetIdentity();

  // Student fields
  const [fullName, setFullName] = useState("");
  const [branch, setBranch] = useState("");
  const [prn, setPrn] = useState("");

  // Teacher fields
  const [facultyId, setFacultyId] = useState("");
  const [teacherFullName, setTeacherFullName] = useState("");
  const [department, setDepartment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (role === "student") {
      if (!fullName.trim() || !branch.trim() || !prn.trim()) {
        toast.error("Please fill in all fields");
        return;
      }
    } else {
      if (!facultyId.trim() || !teacherFullName.trim() || !department.trim()) {
        toast.error("Please fill in all fields");
        return;
      }
    }

    // For students: encode PRN into backend name so teachers can retrieve it
    const name =
      role === "student"
        ? encodeStudentName(fullName.trim(), prn.trim())
        : teacherFullName.trim();

    try {
      await saveProfile.mutateAsync({
        name,
        role: role === "teacher" ? UserRole.teacher : UserRole.student,
      });

      const principalStr = identity?.getPrincipal().toString() || "";

      if (role === "student") {
        const extData = {
          prn: prn.trim(),
          branch: branch.trim(),
          fullName: fullName.trim(),
        };
        saveMyExtProfile(extData);
        if (principalStr) saveExtProfile(principalStr, extData);
      } else {
        const extData = {
          facultyId: facultyId.trim(),
          department: department.trim(),
          fullName: teacherFullName.trim(),
        };
        saveMyExtProfile(extData);
        if (principalStr) saveExtProfile(principalStr, extData);
      }

      toast.success("Profile created successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to create profile");
    }
  };

  return (
    <div className="container flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome! Set up your profile</CardTitle>
          <CardDescription>
            Tell us a bit about yourself to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label>I am a...</Label>
              <RadioGroup
                value={role}
                onValueChange={(value) =>
                  setRole(value as "teacher" | "student")
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="teacher" id="teacher" />
                  <Label
                    htmlFor="teacher"
                    className="font-normal cursor-pointer"
                  >
                    Teacher
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="student" id="student" />
                  <Label
                    htmlFor="student"
                    className="font-normal cursor-pointer"
                  >
                    Student
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {role === "student" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={saveProfile.isPending}
                    data-ocid="profile.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Input
                    id="branch"
                    placeholder="e.g. CSE, IT, ENTC"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    disabled={saveProfile.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prn">PRN</Label>
                  <Input
                    id="prn"
                    placeholder="Enter your PRN"
                    value={prn}
                    onChange={(e) => setPrn(e.target.value)}
                    disabled={saveProfile.isPending}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="facultyId">Faculty ID</Label>
                  <Input
                    id="facultyId"
                    placeholder="Enter your Faculty ID"
                    value={facultyId}
                    onChange={(e) => setFacultyId(e.target.value)}
                    disabled={saveProfile.isPending}
                    data-ocid="profile.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teacherFullName">Full Name</Label>
                  <Input
                    id="teacherFullName"
                    placeholder="Enter your full name"
                    value={teacherFullName}
                    onChange={(e) => setTeacherFullName(e.target.value)}
                    disabled={saveProfile.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    placeholder="e.g. Computer Science, Mathematics"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    disabled={saveProfile.isPending}
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={saveProfile.isPending}
              data-ocid="profile.submit_button"
            >
              {saveProfile.isPending ? "Creating Profile..." : "Create Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
