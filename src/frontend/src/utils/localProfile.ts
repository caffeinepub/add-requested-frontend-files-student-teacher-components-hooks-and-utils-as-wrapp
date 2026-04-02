export interface StudentExtProfile {
  prn: string;
  branch: string;
  fullName: string;
}
export interface TeacherExtProfile {
  facultyId: string;
  department: string;
  fullName: string;
}
const KEY = "smartattend_ext_profiles";
type ProfileMap = Record<string, StudentExtProfile | TeacherExtProfile>;

export function saveExtProfile(
  principalStr: string,
  data: StudentExtProfile | TeacherExtProfile,
) {
  const map: ProfileMap = JSON.parse(localStorage.getItem(KEY) || "{}");
  map[principalStr] = data;
  localStorage.setItem(KEY, JSON.stringify(map));
}
export function getExtProfile(
  principalStr: string,
): StudentExtProfile | TeacherExtProfile | null {
  const map: ProfileMap = JSON.parse(localStorage.getItem(KEY) || "{}");
  return map[principalStr] || null;
}
export function getMyExtProfile():
  | StudentExtProfile
  | TeacherExtProfile
  | null {
  const raw = localStorage.getItem("smartattend_my_ext");
  return raw ? JSON.parse(raw) : null;
}
export function saveMyExtProfile(data: StudentExtProfile | TeacherExtProfile) {
  localStorage.setItem("smartattend_my_ext", JSON.stringify(data));
}
