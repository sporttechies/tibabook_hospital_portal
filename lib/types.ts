export type Role = 'hospital_admin' | 'doctor';
export type HospitalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export interface HospitalInfo {
  id: string; slug: string; name: string; town: string; address: string | null; phone: string | null; email: string | null;
  pay_type: 'paybill' | 'till'; pay_number: string; pay_account: string | null;
  registration_fee_cents: number; status: HospitalStatus; status_reason: string | null;
}
export interface StaffUser { id: string; name: string; email: string; role: Role; doctorId: string | null; hospital: HospitalInfo }
export interface AuthResponse { token: string; user: StaffUser }
export type Status = 'booked' | 'completed' | 'cancelled' | 'no_show';
export interface Appt {
  id: string; starts_at: string; ends_at: string; status: Status; reason: string | null; doctor_id: string;
  doctor_name: string; specialty: string; patient_name: string; patient_email: string; patient_phone: string | null;
}
export interface Stats { today: number; upcoming: number; completed_month: number; total: number; patients: number }
export interface DoctorRow { id: string; user_id: string; name: string; email: string; phone: string | null; specialty: string; bio: string | null; fee_cents: number; active: boolean }
export interface HoursBlock { weekday: number; start_time: string; end_time: string; slot_minutes: number }
export interface Notice { id: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string }
export interface NoticeList { items: Notice[]; unread: number }
