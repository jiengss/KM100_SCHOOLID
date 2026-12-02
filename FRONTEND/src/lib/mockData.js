export const DIPLOMA_COURSES = [
  "Computer Engineering Technology (3 Year Diploma)",
  "Hospitality Technology (3 Year Diploma)",
  "Electrical Engineering Technology (3 Year Diploma)",
  "Electronics Engineering Technology (3 Year Diploma)",
  "Tourism Technology (3 Year Diploma)",
  "Culinary Arts Technology (3 Year Diploma)",
  "Restaurant Operations Technology (3 Year Diploma)"
];

export const NCII_COURSES = [
  "Bread and Pastry Production (NC II)",
  "Driving School (NC II)",
  "Shielded Metal Arc Welding (NC II)",
  "Computer System Servicing (NC II)"
];

export const COURSE_OPTIONS = [
  ...DIPLOMA_COURSES,
  ...NCII_COURSES
];

export const EMPLOYEE_ROLES = [
  'INSTRUCTOR',
  'STAFF',
  'EMPLOYEE'
];

export const EMPLOYEE_DEPARTMENTS = [
  'Academic Faculty',
  'Technical Education & Training',
  'Administration & Registrar',
  'Finance & Accounting',
  'Information Technology',
  'Human Resources',
  'Facilities & Maintenance',
  'Security & Safety',
  'General Operations'
];

// Mock data removed: Production database starts fresh with 0 registered students
export const INITIAL_STUDENTS = [];

// Mock attendance logs removed: System logs live turnstile & scanner scans
export const INITIAL_LOGS = [];
