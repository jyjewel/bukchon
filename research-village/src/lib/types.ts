export type ResearchState = "offline" | "focus" | "open" | "library" | "rest";
export type DiaryVisibility = "private" | "village" | "selected";
export type DiaryKind = "daily" | "reading" | "progress" | "writing";

export interface Avatar {
  skin?: string;
  hair?: string; // 헤어스타일 id
  hairColor?: string;
  eyes?: string; // 표정(눈) id
  top?: string; // 옷 종류 id
  outfit?: string; // 옷 색(옷에 따라 바탕색·포인트색으로 쓰임)
  accent?: string; // 모자·머리핀·넥타이 등 소품 색
  beard?: string; // 수염 id
  features?: string[]; // 얼굴 특징(다크서클 등)
  pants?: string; // 바지 색
  shoes?: string; // 신발 id
  hat?: string; // 모자 id (하나만)
  accessories?: string[]; // 안경·마스크·헤드폰 등 (여러 개 동시에)
  props?: string[]; // 소품: 손에 든 것 최대 1개 + 가방 최대 1개
  /** 예전 저장 형식(소품 한 개) */
  prop?: string;
  /** 예전 저장 형식(한 개만 고르던 시절). 불러올 때 새 형식으로 바꾼다. */
  accessory?: string;
}

export type HouseType = "hut" | "office" | "classic" | "hanok" | "brick" | "tower" | "greenhouse";

export interface HouseStyle {
  /** 연구실 건물 종류. 없으면 기본 집 */
  type?: HouseType;
}

/** 연구실 안쪽 꾸미기 (선택지는 lib/labStyle.ts) */
export interface LabStyle {
  wall: string;
  pattern: string;
  floor: string;
  desk: string;
  deskItems: string[];
  accent: string;
  rug: string;
  view: string;
  pet: string;
  extras: string[];
}

export interface Profile {
  id: string;
  display_name: string;
  field: string;
  bio: string;
  keywords: string[];
  avatar: Avatar;
  onboarded: boolean;
  /** 저장된 연구실 꾸미기(없으면 기본). normalizeLabStyle 로 읽는다 */
  lab_style?: unknown;
  /** 연구실 이름(비어 있으면 "{이름}의 연구실") */
  lab_name?: string;
  /** 공부 달력을 방문한 이웃에게도 보일지 */
  show_study_calendar?: boolean;
}

export interface VillageInfo {
  id: string;
  name: string;
  role: "admin" | "member";
}

export interface Village {
  id: string;
  name: string;
  theme: string;
  library_style: "classic" | "bicheondang" | "castle";
  gate_locked?: boolean;
}

export interface StatusRow {
  village_id: string;
  user_id: string;
  status: ResearchState;
  topic: string;
  reading: string;
  last_seen_at: string;
  left_at: string | null;
  updated_at: string;
  message: string;
  message_at: string | null;
  /** 광장에서 쉬는 중일 때 지도에서 누른 자리 (없으면 기본 자리) */
  pos_x?: number | null;
  pos_y?: number | null;
  /** 방금 먹은 간식(한 시간 동안 지도에서 먹는 모습이 보인다) */
  snack_kind?: string | null;
  snack_until?: string | null;
}

export interface House {
  village_id: string;
  slot: number;
  owner_id: string | null;
  style: HouseStyle;
}

export interface Resident {
  user_id: string;
  role: "admin" | "member";
  joined_at: string;
  slot: number;
  profile: Profile;
  house: House;
  status: StatusRow;
  /** 머리 위 말풍선 (바꾸거나 지우기 전까지 유지) */
  say: string;
  /** 접속 여부를 반영한 실제 표시 상태 */
  shown: ResearchState;
  online: boolean;
}

export interface DiaryEntry {
  id: string;
  rev: number;
  author_id: string;
  kind: DiaryKind;
  title: string;
  body: string;
  link_url: string;
  visibility: DiaryVisibility;
  created_at: string;
  updated_at: string;
}

export type AchievementKind = "article" | "book" | "thesis" | "presentation" | "other";

export interface WhiteboardItem {
  id: string;
  owner_id: string;
  body: string;
  resolved: boolean;
  created_at: string;
}
export interface WhiteboardComment {
  id: string;
  item_id: string;
  author_id: string;
  body: string;
  reply_to: string | null;
  created_at: string;
}
export interface Postit {
  id: string;
  owner_id: string;
  author_id: string;
  body: string;
  color: string;
  reply_to: string | null;
  created_at: string;
}
export interface Achievement {
  id: string;
  owner_id: string;
  title: string;
  kind: AchievementKind;
  year: number | null;
  link_url: string;
  sort_order?: number;
  created_at: string;
}
export interface AppNotification {
  id: string;
  user_id: string;
  village_id: string;
  actor_id: string;
  kind: "postit" | "comment" | "chat_request" | "meeting" | "gesture" | "gift" | "book_tip" | "journal_reaction" | "journal_comment" | "cheer" | "nudge" | "moving_cake" | "award" | "postit_reply" | "moving_thanks" | "study_alarm" | "study_goal" | "news_comment";
  room_owner_id: string;
  summary: string;
  created_at: string;
  read_at: string | null;
}
export type BoardTab = "whiteboard" | "shelf";

export interface ResearchNote {
  id: string;
  rev: number;
  category: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
}
export interface DailyLog {
  log_date: string;
  body: string;
  updated_at: string;
}
export interface Conversation {
  id: string;
  village_id: string;
  user_a: string;
  user_b: string;
  status: "pending" | "active" | "declined" | "ended";
  created_at: string;
  updated_at: string;
  last_message_at: string | null;
  last_sender: string | null;
  read_a: string;
  read_b: string;
}
export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}
export interface Book {
  id: string;
  village_id: string;
  title: string;
  topic: string;
  status: "writing" | "finished";
  created_by: string | null;
  sort_order?: number;
  created_at: string;
}
export interface BookEntry {
  id: string;
  book_id: string;
  village_id: string;
  author_id: string | null;
  heading: string;
  body: string;
  created_at: string;
}
export interface Meeting {
  id: string;
  village_id: string;
  title: string;
  starts_at: string;
  zoom_url: string;
  note: string;
  created_by: string | null;
  created_at: string;
}

export type NewsCategory = "conference" | "job" | "funding" | "news" | "etc";
export interface NewsPost {
  id: string;
  village_id: string;
  author_id: string | null;
  category: NewsCategory;
  title: string;
  body: string;
  link_url: string;
  deadline: string | null;
  event_date: string | null;
  event_at: string | null;
  place: string | null;
  created_at: string;
}

export interface NewsComment {
  id: string;
  post_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

export interface Celebration {
  id: string;
  village_id: string;
  honoree_id: string;
  kind: "award" | "graduation";
  title: string;
  message: string;
  starts_at: string;
  ends_at: string;
  keepsake_until: string;
}

export interface Shout {
  id: string;
  village_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

/** 방문자가 보는 선물은 종류와 시각뿐이고, 보낸 사람·한마디는 받은 사람(과 보낸 사람)에게만 온다 */
export interface Gift { id: string; kind: string; created_at: string; from_user?: string; note?: string }
export interface BookTip { id: string; from_user: string; to_user: string; title: string; note: string; created_at: string }
