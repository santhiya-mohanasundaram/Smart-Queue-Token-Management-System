/**
 * Mock authentication directory for frontend-only demonstration.
 *
 * SECURITY WARNING:
 * Client-side credentials are NOT production security.
 * Replace this module with a real backend authentication API
 * (e.g. Spring Boot + Spring Security + JWT + MySQL) before production use.
 *
 * These credentials are documented in Frontend/MOCK_ACCOUNTS.md and
 * intentionally NEVER displayed or autofilled in the UI.
 */
export const MOCK_ACCOUNTS = [
  {
    id: 'usr-admin-1',
    name: 'Dr. Sundaravel (Admin)',
    email: 'admin@verdantcare.in',
    password: 'Admin@2026',
    role: 'admin',
    title: 'Hospital Administrator',
    departmentId: null,
    counterId: null,
  },
  {
    id: 'usr-staff-1',
    name: 'Anitha R.',
    email: 'staff.general@verdantcare.in',
    password: 'Staff@2026',
    role: 'staff',
    title: 'Queue Operator',
    departmentId: 'general',
    counterId: 'C1',
  },
  {
    id: 'usr-staff-2',
    name: 'Karthik V.',
    email: 'staff.cardio@verdantcare.in',
    password: 'Cardio@2026',
    role: 'staff',
    title: 'Queue Operator',
    departmentId: 'cardiology',
    counterId: 'C2',
  },
];

export function authenticateMockUser(email, password, selectedRole) {
  const normalized = email.trim().toLowerCase();
  const match = MOCK_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalized && acc.password === password
  );
  if (!match) {
    return { error: 'Invalid email or password. Please try again.' };
  }
  if (selectedRole && match.role !== selectedRole) {
    return {
      error: `This account is not registered as ${selectedRole === 'admin' ? 'Admin' : 'Staff'}. Please select the correct role.`,
    };
  }
  const { password: _removed, ...safeUser } = match;
  return { user: safeUser };
}
