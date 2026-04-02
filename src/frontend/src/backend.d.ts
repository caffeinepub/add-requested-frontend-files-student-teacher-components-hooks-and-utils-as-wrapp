import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Location {
    latitude: number;
    longitude: number;
}
export type Time = bigint;
export interface AttendanceRecord {
    status: AttendanceStatus;
    studentId: Principal;
    scheduleId: string;
    timestamp: Time;
    location: Location;
}
export interface ClassSchedule {
    id: string;
    startTime: Time;
    endTime: Time;
    teacherId: Principal;
    className: string;
    location: Location;
}
export interface UserProfile {
    name: string;
    role: UserRole;
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum UserRole {
    teacher = "teacher",
    student = "student"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    checkInWithCode(code: string, location: Location): Promise<void>;
    createClassSchedule(id: string, className: string, startTime: Time, endTime: Time, location: Location): Promise<void>;
    createVerificationCode(scheduleId: string, code: string, expirationTime: Time): Promise<void>;
    deleteClassSchedule(id: string): Promise<void>;
    getAllSchedules(): Promise<Array<ClassSchedule>>;
    getAttendanceRecords(studentId: Principal): Promise<Array<AttendanceRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getClassAttendance(scheduleId: string): Promise<Array<AttendanceRecord>>;
    getClassSchedule(id: string): Promise<ClassSchedule>;
    getMyAttendanceRecords(): Promise<Array<AttendanceRecord>>;
    getMySchedules(): Promise<Array<ClassSchedule>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateClassSchedule(id: string, className: string, startTime: Time, endTime: Time, location: Location): Promise<void>;
}
