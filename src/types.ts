// Row shapes mirror supabase/schema.sql column for column, so there is no mapping layer to drift.

/** interviewer: signs in only to mark the interviews they sit on. */
export type Role = 'admin' | 'hr' | 'viewer' | 'pending' | 'interviewer';

/**
 * Which part of the work a person does. Screening: receives and uploads CVs, screens them and hands the
 * selected ones over. Process: everything after the handover, from the call to joining. All: both.
 */
export type Desk = 'all' | 'screening' | 'process';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: Role;
  /** Shown beside the name, e.g. Assistant General Manager. */
  job_title: string;
  desk: Desk;
  /** For the interview form. */
  department: string;
  /** The saved signature, a PNG data URL, added to each interview form this person marks. */
  signature: string;
  created_at: string;
}

export type NotificationEvent =
  | 'new_cvs'
  | 'posting'
  | 'handover'
  | 'call_confirm'
  | 'call_reject'
  | 'primary_scheduled'
  | 'primary_selected'
  | 'primary_rejected'
  | 'final_scheduled'
  | 'final_selected'
  | 'final_rejected'
  | 'decision_confirmed'
  | 'decision_rejected'
  | 'joining_accepted'
  | 'joined'
  | 'joining_declined'
  | 'edit_request'
  | 'edit_approved'
  | 'edit_rejected'
  | 'edit_used';

/** One update for one person. Written by the database, never by the app, so no step can skip it. */
export interface AppNotification {
  id: string;
  recipient_id: string;
  event: NotificationEvent;
  actor_name: string;
  /** Several new CVs or handovers from the same person to the same bucket are counted on one line. */
  item_count: number;
  /** The candidate's name, for a single candidate. */
  subject: string;
  designation: string;
  /** The handover note, the posting's media, or the interview day and time. */
  detail: string;
  candidate_id: string | null;
  bucket_id: string | null;
  read_at: string | null;
  created_at: string;
}

export interface Settings {
  id: number;
  group_name: string;
  default_company: string;
  companies: string[];
  departments: string[];
  media: string[];
  corporate_address: string;
  interview_address: string;
  interview_landmark: string;
  hr_signature: string;
  signatory_name: string;
  signatory_designation: string;
  signatory_mobile: string;
  signatory_phone: string;
  signatory_ext: string;
  signatory_fax: string;
  signatory_email: string;
  seal_path: string | null;
  /** The most files one upload takes. */
  upload_max_files: number;
  /** A large upload is read this many files at a time. */
  upload_batch_size: number;
  /** Seconds of break between two batches. */
  upload_batch_pause: number;
  /** The Microsoft Forms "summary link" shown on Candidate Reviews. Staff only; never in the code. */
  review_form_url: string;
  /** The units, each with its departments, sections and subsections. */
  org_structure: OrgUnit[];
  updated_at?: string;
}

export interface OrgSection {
  name: string;
  subsections: string[];
}

export interface OrgDepartment {
  name: string;
  /** Short code, e.g. RHL-ESG. */
  code: string;
  sections: OrgSection[];
}

/** One unit of the group, e.g. RHL. */
export interface OrgUnit {
  code: string;
  /** The full name, when known. */
  name: string;
  departments: OrgDepartment[];
}

export interface MessageTemplate {
  key: string;
  name: string;
  stage: 'primary' | 'secondary' | 'review' | 'general';
  body: string;
  updated_at?: string;
}

export interface DocumentTemplate {
  key: string;
  title: string;
  body: string;
  sort_order: number;
  is_active: boolean;
  updated_at?: string;
}

export interface Designation {
  id: string;
  title: string;
  department: string;
  company: string;
  sanctioned: number;
  filled: number;
  is_active: boolean;
  created_at: string;
}

export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type RequisitionStatus = 'Pending approval' | 'Approved' | 'In progress' | 'Filled' | 'On hold' | 'Cancelled';

export interface Requisition {
  id: string;
  ref_no: string;
  designation_id: string | null;
  designation: string;
  department: string;
  company: string;
  vacancies: number;
  priority: Priority;
  employment_type: string;
  location: string;
  hiring_manager: string;
  requested_by: string;
  budget_min: number | null;
  budget_max: number | null;
  target_date: string | null;
  status: RequisitionStatus;
  justification: string;
  job_description: string;
  created_at: string;
  filled_at: string | null;
  /** Unit code, e.g. TAL. */
  unit: string;
  section: string;
  subsection: string;
  /** The designation's grade on the company chart (MS-1 to MS-13), kept for reports and never shown. Blank when not on the chart. */
  grade: string;
  /** New, Replacement, or New & Replacement. */
  vacancy_type: string;
  /** For a replacement: who left, with their ID, as written. */
  replacing: string;
  requisition_date: string | null;
  approved_on: string | null;
  offer_date: string | null;
  expected_joining: string | null;
  /** Who was selected, as written in the vacancy sheet. Candidates handled in the app show on their own. */
  selected_names: string;
  remarks: string;
  /** Set for a row synced from the vacancy sheet: its SL. */
  sheet_key: string | null;
  /** The sheet's own figures for this row: CVs received, shortlisted, interview dates and so on. */
  sheet_data: Record<string, string | number | boolean | null>;
}

export interface JobPosting {
  id: string;
  requisition_id: string;
  media: string;
  url: string;
  posted_on: string;
  closes_on: string | null;
  cost: number;
  status: 'Planned' | 'Live' | 'Closed';
  notes: string;
  created_at: string;
}

export interface CvBucket {
  id: string;
  code: string;
  requisition_id: string | null;
  designation: string;
  department: string;
  company: string;
  color: string;
  status: 'Open' | 'Closed' | 'Archived';
  accepting_applications: boolean;
  description: string;
  created_at: string;
  unit: string;
  section: string;
  subsection: string;
  /** The primary interview day and time, set when the bucket is made. A candidate who confirms on the call is scheduled for it. */
  primary_date: string | null;
  primary_time: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  board?: string;
  result?: string;
  year?: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  duration?: string;
  details?: string;
}

export interface TrainingItem {
  title: string;
  institute?: string;
  year?: string;
}

export interface ReferenceItem {
  name: string;
  designation?: string;
  organization?: string;
  phone?: string;
  email?: string;
}

export type ScreeningStatus = 'new' | 'shortlisted' | 'rejected';
export type CallStatus = 'pending' | 'confirm' | 'followup' | 'reject';
export type MessageStatus = 'not_sent' | 'message_done';
export type InterviewStatus = 'pending' | 'scheduled' | 'selected' | 'rejected';
/**
 * A scheduled interview the candidate missed. cant_attend: told HR beforehand. absent: did not come and did
 * not say, so HR makes a follow-up call. not_interested: on that call the candidate said no (the interview is
 * then rejected). Empty: nothing missed, or a 2nd date was given.
 */
export type Attendance = '' | 'cant_attend' | 'absent' | 'not_interested';
export type JoiningStatus = 'pending' | 'offer_sent' | 'accepted' | 'joined' | 'declined';
export type ParseMethod = 'manual' | 'rules' | 'ai' | 'form';
export type SelectionCategory = 'merit' | 'waiting';
export type FinalDecision = 'confirmed' | 'rejected';
/** The salary call before the letter: not held yet, the candidate accepted, or turned the offer down. */
export type SalaryStatus = '' | 'accepted' | 'turned_down';

export interface InterviewerScore {
  name: string;
  score: number | null;
  /** Shown to users as "Recommended". The stored name stays, so saved panels keep working. */
  referred: boolean;
}

export interface CandidateProfileFields {
  full_name: string;
  email: string;
  phone: string;
  alt_phone: string;
  address: string;
  permanent_address: string;
  date_of_birth: string | null;
  father_name: string;
  mother_name: string;
  spouse_name: string;
  gender: string;
  marital_status: string;
  religion: string;
  nationality: string;
  blood_group: string;
  national_id: string;
  passport_no: string;
  tin_no: string;
  linkedin: string;
  current_designation: string;
  current_company: string;
  industry: string;
  total_experience_years: number | null;
  present_salary: string;
  expected_salary: string;
  notice_period: string;
  career_summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  training: TrainingItem[];
  skills: string[];
  languages: string[];
  references_list: ReferenceItem[];
}

export interface Candidate extends CandidateProfileFields {
  id: string;
  bucket_id: string;
  job_posting_id: string | null;
  source: string;
  received_at: string;
  sections?: Record<string, string>;
  raw_text?: string;
  cv_path: string | null;
  cv_file_name: string;
  photo_path: string | null;
  parse_method: ParseMethod;
  parse_warnings: string[];

  screening_status: ScreeningStatus;
  screening_note: string;

  /** Who on the process desk handles this candidate after screening. Empty: the whole process team. */
  assigned_to: string[];
  /** What the screener asked the process team to do, given at the handover. */
  handover_note: string;
  handed_over_by: string;
  handed_over_at: string | null;

  call_status: CallStatus;
  call_note: string;
  followup_on: string | null;
  followup_time: string;
  called_at: string | null;
  called_by: string;
  call_date: string | null;
  call_time: string;
  confirmed_date: string | null;
  confirmed_time: string;
  /** The day and time the candidate turned the job down on the call. */
  call_rejected_date: string | null;
  call_rejected_time: string;

  /** message_done means the interview schedule has been set. */
  message_status: MessageStatus;
  message_sent_at: string | null;
  message_channel: string;

  primary_status: InterviewStatus;
  primary_date: string | null;
  primary_time: string;
  primary_interviewer: string;
  primary_score: number | null;
  primary_feedback: string;
  primary_panel: InterviewerScore[];
  primary_attendance: Attendance;
  /** Why the candidate missed it, or what they said on the follow-up call. */
  primary_attendance_note: string;
  /** How many times a new date was given after a missed interview. Only an admin can give more than one. */
  primary_reschedules: number;

  secondary_message_status: MessageStatus;
  secondary_message_sent_at: string | null;
  secondary_status: InterviewStatus;
  secondary_date: string | null;
  secondary_time: string;
  secondary_interviewer: string;
  secondary_score: number | null;
  secondary_feedback: string;
  secondary_panel: InterviewerScore[];
  secondary_attendance: Attendance;
  secondary_attendance_note: string;
  secondary_reschedules: number;
  selection_category: SelectionCategory | null;

  /** HR or an admin calls a merit candidate about the salary. Accepted opens the letter; turned down rejects. */
  salary_status: SalaryStatus;
  salary_call_date: string | null;
  salary_call_time: string;
  /** What was said on the salary call: the figure asked for, the budget, the reason for saying no. */
  salary_note: string;
  salary_by: string;

  /** Set once a confirmation letter goes out or the candidate is rejected. From then on the process is locked. */
  final_decision: FinalDecision | null;
  /** The day the candidate was selected or rejected. */
  decision_date: string | null;
  decision_time: string;
  /** For a rejection: the day the candidate was told. */
  informed_date: string | null;
  informed_time: string;
  decided_by: string;
  decided_at: string | null;

  /** Time HR has spent with this CV open, across all reviews. */
  review_seconds: number;
  review_count: number;

  joining_status: JoiningStatus;
  /** The joining day and time HR offered in the confirmation letter. */
  joining_date: string | null;
  joining_time: string;
  /** When HR called the candidate to fix the joining. */
  joining_call_date: string | null;
  joining_call_time: string;
  /** The joining day and time the candidate confirmed on that call. Can differ from the offered one. */
  joining_confirmed_date: string | null;
  joining_confirmed_time: string;
  /** What HR noted on the joining call. */
  joining_remarks: string;
  offered_salary: number | null;
  employee_code: string;
  probation_period: string;
  reporting_to: string;
  documents_received: string[];
  offer_sent_at: string | null;
  selected_at: string | null;

  /** Steps taken back with Undo, newest last, so Redo can put each one back. */
  redo_steps: RedoStep[];

  created_at: string;
  updated_at?: string;
}

/** One Undo, kept so it can be redone: the values it cleared, and what it left in their place. */
export interface RedoStep {
  /** The Undo button's words, such as "Undo final schedule". */
  label: string;
  /** The columns as they were before the Undo. Redo writes these back. */
  before: Partial<Candidate>;
  /** The same columns as the Undo left them. Redo is offered only while they still hold these values. */
  after: Partial<Candidate>;
  by: string;
  at: string;
}

export interface CandidateEvent {
  id: string;
  candidate_id: string;
  field: string;
  from_value: string | null;
  to_value: string | null;
  actor_name: string;
  /** The account that did it. Empty for the company form and for records made before it was kept. */
  actor_id: string | null;
  created_at: string;
}

/** A step that can be corrected after an admin approves. */
export type EditStep = 'call' | 'primary_schedule' | 'primary' | 'final_schedule' | 'final' | 'decision';
export type EditRequestStatus = 'pending' | 'approved' | 'rejected' | 'used' | 'cancelled';

/** HR asks to correct one recorded step; an admin approves or turns it down; then HR corrects it once. */
export interface EditRequest {
  id: string;
  candidate_id: string;
  step: EditStep;
  reason: string;
  status: EditRequestStatus;
  requested_by: string;
  requested_by_name: string;
  decided_by: string | null;
  decided_by_name: string;
  decided_at: string | null;
  decision_note: string;
  used_at: string | null;
  created_at: string;
}

/** One review: from opening a candidate's CV to closing it. */
export interface CvReviewSession {
  id: string;
  candidate_id: string;
  reviewer_name: string;
  reviewer_id?: string | null;
  started_at: string;
  ended_at: string;
  seconds: number;
}

export interface MessageLogEntry {
  id: string;
  candidate_id: string;
  template_key: string;
  channel: string;
  body: string;
  sent_by: string;
  created_at: string;
}

export interface CandidateReview {
  id: string;
  candidate_id: string;
  stage: 'primary' | 'secondary';
  token: string;
  invited_at: string;
  submitted_at: string | null;
  overall: number | null;
  communication: number | null;
  professionalism: number | null;
  clarity: number | null;
  would_recommend: boolean | null;
  comments: string;
}

export type QuestionKind = 'written' | 'mcq' | 'interview';
export type Difficulty = 'easy' | 'medium' | 'hard';

/** One question in the library, for a written test, an MCQ test or an interview. */
export interface Question {
  id: string;
  kind: QuestionKind;
  question: string;
  /** MCQ only: the choices, in order. */
  options: string[];
  /** MCQ only: which choice is right, counted from 0. */
  correct_option: number | null;
  /** Written and interview: the model answer, or what a good answer covers. */
  answer: string;
  marks: number;
  difficulty: Difficulty;
  /** Blank: any department. */
  department: string;
  /** Blank: any post. */
  designation: string;
  topic: string;
  /** Interview only. */
  round: 'any' | 'primary' | 'final';
  is_active: boolean;
  created_by_name: string;
  created_at: string;
  updated_at?: string;
}

export type InterviewStage = 'primary' | 'secondary';

/**
 * Which side a primary interviewer sits for: HRD, or the team (the department that asked for the post).
 * It decides their column on the primary selection report. Blank on the final interview.
 */
export type PanelSide = '' | 'hrd' | 'team';

/** One interviewer on one bucket's primary or final interview. */
export interface InterviewPanelMember {
  id: string;
  bucket_id: string;
  stage: InterviewStage;
  interviewer_id: string;
  /** Missing on rows saved before sides existed. */
  side?: PanelSide;
  created_at: string;
}

/** A link for an interviewer without an account. It works on valid_on only. */
export interface GuestLink {
  id: string;
  token: string;
  bucket_id: string;
  stage: InterviewStage;
  valid_on: string;
  created_by: string | null;
  created_by_name: string;
  created_at: string;
}

export type MarksBy = 'interviewer' | 'guest' | 'moderator';
export type Recommendation = '' | 'employ' | 'turn_down';

/** What an interviewer fills in. Everything else on the form comes from the system. */
export interface AssessmentInput {
  /** Ten marks, 1 to 5, in the form's order; null for an area left empty (it counts as 0). */
  ratings: (number | null)[];
  strengths: string[];
  weaknesses: string[];
  comment: string;
  recommendation: Recommendation;
}

/** One interviewer's Interview Assessment Form for one candidate and one interview. */
export interface InterviewAssessment extends AssessmentInput {
  id: string;
  candidate_id: string;
  stage: InterviewStage;
  /** 'user:<account id>', 'guest:<link id>:<name>' or 'name:<name>'. */
  interviewer_key: string;
  interviewer_id: string | null;
  guest_link_id: string | null;
  interviewer_name: string;
  interviewer_designation: string;
  interviewer_department: string;
  /** Out of 50. */
  obtained: number;
  /** How many areas were marked. 0 is an empty form, which is not counted. */
  rated: number;
  signature: string;
  marks_by: MarksBy;
  entered_by?: string | null;
  entered_by_name: string;
  created_at: string;
  updated_at: string;
}

/** A candidate as an interviewer sees them: the profile to read before marking, never contact details or IDs. */
export interface InterviewCandidate extends Pick<
  CandidateProfileFields,
  | 'full_name' | 'current_designation' | 'gender' | 'date_of_birth' | 'address' | 'current_company' | 'industry'
  | 'total_experience_years' | 'present_salary' | 'expected_salary' | 'notice_period' | 'career_summary'
  | 'education' | 'experience' | 'training' | 'skills' | 'languages' | 'linkedin'
> {
  id: string;
  bucket_id: string;
  date: string | null;
  time: string;
  status: InterviewStatus;
  attendance: Attendance;
  photo_path: string | null;
  cv_path: string | null;
  cv_file_name: string;
}

/** Where the position sits, printed at the top of the form. */
export interface InterviewPosition {
  designation: string;
  department: string;
  section: string;
  subsection: string;
  unit: string;
  company: string;
}

export interface InterviewAssignment extends InterviewPosition {
  bucket_id: string;
  stage: InterviewStage;
  color: string;
  primary_date: string | null;
  primary_time: string;
  created_at: string;
  candidates: InterviewCandidate[];
}

export interface InterviewerDetails {
  id: string;
  full_name: string;
  email: string;
  job_title: string;
  department: string;
  signature: string;
}

/** What my_interviews returns to a signed-in interviewer. */
export interface MyInterviews {
  profile: InterviewerDetails;
  assignments: InterviewAssignment[];
  assessments: InterviewAssessment[];
}

/** What a guest link shows. */
export interface GuestInterview extends InterviewPosition {
  open: boolean;
  valid_on: string;
  stage: InterviewStage;
  group_name: string;
  candidates: InterviewCandidate[];
  assessments: InterviewAssessment[];
}

export interface PublicBucket {
  designation: string;
  department: string;
  company: string;
  group_name: string;
  description: string;
  job_description: string;
  accepting: boolean;
}

export interface ReviewInvite {
  first_name: string;
  designation: string;
  group_name: string;
  stage: 'primary' | 'secondary';
  submitted: boolean;
  /** False once the candidate has moved past this interview. Missing from databases set up before it existed. */
  open?: boolean;
}
