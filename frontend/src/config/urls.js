export const ROUTES = {
  LOGIN: '/',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  PATIENT_DASHBOARD: '/patient/dashboard',
  BOOK_APPOINTMENT: '/book',
  MY_APPOINTMENTS: '/my-appointments',
  DOCTOR_DASHBOARD: '/doctor',
  DOCTOR_LOGIN: '/doctor/login',
  DOCTOR_SIGNUP: '/doctor/signup',
  DOCTOR_PENDING: '/doctor/pending',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_LOGIN: '/admin/login',
}

export const ROLE_HOME = {
  patient: ROUTES.PATIENT_DASHBOARD,
  doctor: ROUTES.DOCTOR_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
}

export const ROLE_LOGIN = {
  patient: ROUTES.LOGIN,
  doctor: ROUTES.DOCTOR_LOGIN,
  admin: ROUTES.ADMIN_LOGIN,
}

export const SECTIONS = {
  APPOINTMENTS: 'appointments',
  AVAILABILITY: 'availability',
  DOCTORS: 'doctors',
  PATIENTS: 'patients',
}

export const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
export const API = {
  PATIENT_LOGIN: '/auth/patient/login',
  DOCTOR_LOGIN: '/auth/doctor/login',
  ADMIN_LOGIN: '/auth/admin/login',
  REGISTER: '/auth/register',
  DOCTOR_REGISTER: '/auth/doctor/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  DOCTORS: '/doctors',
  MY_APPOINTMENTS: '/appointments/my',
  BOOK_APPOINTMENT: '/appointments',
  CANCEL_APPOINTMENT: (id) => '/appointments/' + encodeURIComponent(id) + '/cancel',
  UPDATE_STATUS: (id) => '/appointments/' + encodeURIComponent(id) + '/status',
  REVIEW_BOOKING: (id) => '/appointments/' + encodeURIComponent(id) + '/approval',
  UPDATE_DOCTOR: (id) => '/doctors/' + encodeURIComponent(id),
  DOCTOR_PROFILE: '/doctor/profile',
  DOCTOR_APPOINTMENTS: '/doctor/appointments',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_REMOVE_USER: (id) => '/admin/users/' + encodeURIComponent(id),
  ADMIN_DOCTORS: '/admin/doctors',
  ADMIN_APPOINTMENTS: '/admin/appointments',
  ADMIN_UPDATE_DOCTOR: (id) => '/admin/doctors/' + encodeURIComponent(id),
  ADMIN_REVIEW_DOCTOR: (id) => '/admin/doctors/' + encodeURIComponent(id) + '/approval',
}
