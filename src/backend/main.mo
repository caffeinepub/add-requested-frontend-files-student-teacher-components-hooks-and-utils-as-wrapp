import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserRole = {
    #teacher;
    #student;
  };

  public type UserProfile = {
    name : Text;
    role : UserRole;
  };

  public type ClassSchedule = {
    id : Text;
    className : Text;
    teacherId : Principal;
    startTime : Time.Time;
    endTime : Time.Time;
    location : Location;
  };

  public type Location = {
    latitude : Float;
    longitude : Float;
  };

  public type VerificationCode = {
    code : Text;
    scheduleId : Text;
    expirationTime : Time.Time;
  };

  public type AttendanceRecord = {
    studentId : Principal;
    scheduleId : Text;
    timestamp : Time.Time;
    location : Location;
    status : AttendanceStatus;
  };

  public type AttendanceStatus = {
    #present;
    #late;
    #absent;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let schedules = Map.empty<Text, ClassSchedule>();
  let verificationCodes = Map.empty<Text, VerificationCode>();
  let attendanceRecords = Map.empty<Text, List.List<AttendanceRecord>>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper function to check if caller is a teacher
  func isTeacher(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.role) {
          case (#teacher) { true };
          case (#student) { false };
        };
      };
      case (null) { false };
    };
  };

  // Helper function to check if caller is a student
  func isStudent(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.role) {
          case (#student) { true };
          case (#teacher) { false };
        };
      };
      case (null) { false };
    };
  };

  // Class Schedule Management
  public query ({ caller }) func getClassSchedule(id : Text) : async ClassSchedule {
    // Anyone can view schedules (students need to see them)
    switch (schedules.get(id)) {
      case (?schedule) { schedule };
      case (null) { Runtime.trap("Class schedule not found") };
    };
  };

  public query ({ caller }) func getAllSchedules() : async [ClassSchedule] {
    // Anyone can view schedules (students need to see them)
    schedules.values().toArray();
  };

  public shared ({ caller }) func createClassSchedule(id : Text, className : Text, startTime : Time.Time, endTime : Time.Time, location : Location) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create schedules");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can create class schedules");
    };

    switch (schedules.get(id)) {
      case (null) {
        let schedule : ClassSchedule = {
          id;
          className;
          teacherId = caller;
          startTime;
          endTime;
          location;
        };
        schedules.add(id, schedule);
      };
      case (?_) { Runtime.trap("Class schedule already exists") };
    };
  };

  public shared ({ caller }) func updateClassSchedule(id : Text, className : Text, startTime : Time.Time, endTime : Time.Time, location : Location) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update schedules");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can update class schedules");
    };

    switch (schedules.get(id)) {
      case (?schedule) {
        if (schedule.teacherId != caller) {
          Runtime.trap("Unauthorized: Only the schedule owner can update it");
        };
        let updatedSchedule : ClassSchedule = {
          id;
          className;
          teacherId = caller;
          startTime;
          endTime;
          location;
        };
        schedules.add(id, updatedSchedule);
      };
      case (null) { Runtime.trap("Class schedule not found") };
    };
  };

  public shared ({ caller }) func deleteClassSchedule(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete schedules");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can delete class schedules");
    };

    switch (schedules.get(id)) {
      case (?schedule) {
        if (schedule.teacherId != caller) {
          Runtime.trap("Unauthorized: Only the schedule owner can delete it");
        };
        schedules.remove(id);
      };
      case (null) { Runtime.trap("Class schedule not found") };
    };
  };

  // Verification Code Management
  public shared ({ caller }) func createVerificationCode(scheduleId : Text, code : Text, expirationTime : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create verification codes");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can create verification codes");
    };

    // Verify that the schedule exists and belongs to the caller
    switch (schedules.get(scheduleId)) {
      case (null) { Runtime.trap("Schedule not found") };
      case (?schedule) {
        if (schedule.teacherId != caller) {
          Runtime.trap("Unauthorized: Only the schedule owner can create verification codes");
        };

        switch (verificationCodes.get(code)) {
          case (null) {
            let verificationCode : VerificationCode = {
              code;
              scheduleId;
              expirationTime;
            };
            verificationCodes.add(code, verificationCode);
          };
          case (?_) { Runtime.trap("Verification code already exists") };
        };
      };
    };
  };

  // Student Attendance Check-in
  public shared ({ caller }) func checkInWithCode(code : Text, location : Location) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check in");
    };

    if (not isStudent(caller)) {
      Runtime.trap("Unauthorized: Only students can check in with verification codes");
    };

    switch (verificationCodes.get(code)) {
      case (null) { Runtime.trap("Invalid verification code") };
      case (?verificationCode) {
        if (Time.now() > verificationCode.expirationTime) {
          Runtime.trap("Verification code has expired");
        };

        switch (schedules.get(verificationCode.scheduleId)) {
          case (null) { Runtime.trap("Schedule not found for verification code") };
          case (?schedule) {
            let attendanceRecord : AttendanceRecord = {
              studentId = caller;
              scheduleId = schedule.id;
              timestamp = Time.now();
              location;
              status = #present;
            };

            let existingRecords = switch (attendanceRecords.get(schedule.id)) {
              case (null) { List.empty<AttendanceRecord>() };
              case (?records) { records };
            };

            existingRecords.add(attendanceRecord);
            attendanceRecords.add(schedule.id, existingRecords);
          };
        };
      };
    };
  };

  // Attendance Records - Student View
  public query ({ caller }) func getMyAttendanceRecords() : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };

    if (not isStudent(caller)) {
      Runtime.trap("Unauthorized: Only students can view their attendance records");
    };

    var records = List.empty<AttendanceRecord>();
    for ((_, recordList) in attendanceRecords.entries()) {
      for (record in recordList.values()) {
        if (record.studentId == caller) {
          records.add(record);
        };
      };
    };

    records.toArray();
  };

  // Attendance Records - Teacher View (for specific student)
  public query ({ caller }) func getAttendanceRecords(studentId : Principal) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };

    // Students can only view their own records
    if (isStudent(caller) and caller != studentId) {
      Runtime.trap("Unauthorized: Students can only view their own attendance records");
    };

    // Teachers can view any student's records
    if (not isTeacher(caller) and caller != studentId) {
      Runtime.trap("Unauthorized: Only teachers can view other students' attendance records");
    };

    var records = List.empty<AttendanceRecord>();
    for ((_, recordList) in attendanceRecords.entries()) {
      for (record in recordList.values()) {
        if (record.studentId == studentId) {
          records.add(record);
        };
      };
    };

    records.toArray();
  };

  // Class Attendance - Teacher View
  public query ({ caller }) func getClassAttendance(scheduleId : Text) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view class attendance");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can view class attendance");
    };

    // Verify that the schedule belongs to the caller
    switch (schedules.get(scheduleId)) {
      case (null) { Runtime.trap("Schedule not found") };
      case (?schedule) {
        if (schedule.teacherId != caller) {
          Runtime.trap("Unauthorized: Only the schedule owner can view its attendance");
        };

        switch (attendanceRecords.get(scheduleId)) {
          case (null) { [] };
          case (?records) { records.toArray() };
        };
      };
    };
  };

  // Get all schedules for a specific teacher
  public query ({ caller }) func getMySchedules() : async [ClassSchedule] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view schedules");
    };

    if (not isTeacher(caller)) {
      Runtime.trap("Unauthorized: Only teachers can view their schedules");
    };

    var mySchedules = List.empty<ClassSchedule>();
    for ((_, schedule) in schedules.entries()) {
      if (schedule.teacherId == caller) {
        mySchedules.add(schedule);
      };
    };

    mySchedules.toArray();
  };
};
