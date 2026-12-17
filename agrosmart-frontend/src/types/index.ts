export type Kind = "chili" | "rice" | "leaf" | "drone" | "hydro" | "pest" | "soil" | "tomato";

export type ArticleTag = "Tips" | "Artikel" | "Tutorial" | "Video";
export interface Article {
  id: number; tag: ArticleTag; title: string; summary: string; kind: Kind;
  videoUrl?: string | null;
  readMinutes: number; views: number; favorited: boolean; createdAt: string;
}

export interface ArticleDetail extends Article { content: string }

export type DiscussionTag = "Diskusi" | "Tanya Jawab" | "Tips";
export interface Author { id: number; name: string; avatarUrl?: string | null }

export interface Discussion {
  id: number; title: string; body: string; tag: DiscussionTag; photoUrl?: string | null; createdAt: string;
  author: Author; likes: number; comments: number; liked: boolean; saved: boolean;
}
export interface DiscussionComment { id: number; body: string; createdAt: string; author: Author }
export interface DiscussionDetail extends Discussion { commentList: DiscussionComment[] }

export interface Forecast {
  date?: string;
  day: string;
  icon: "rain" | "cloud" | "sun";
  label?: string;
  max: number;
  min: number;
  rainChance?: number;
}

export interface WeatherLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface WeatherData {
  location: WeatherLocation;
  locations: WeatherLocation[];
  updatedAt: string;
  source: string;
  stale?: boolean;
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    windKmh: number;
    uvIndex: number;
    uvLabel: string;
    icon: "rain" | "cloud" | "sun";
    label: string;
  };
  forecast: Forecast[];
}

export interface CareStep { id: string; label: string; everyDays: number }

export interface DiagnosisResult {
  id: number;
  plant: string;
  disease: string;
  confidence: number;
  healthy: boolean;
  symptoms: string;
  cause: string;
  treatment: string[];
  prevention: string[];
  date?: string;
  createdAt?: string;
  saved?: boolean;
  photo?: string;
  articleId?: number | null;
  plan?: CareStep[];
  durationDays?: number;
}

export type DiagnosisAnalyzeResponse =
  | { outcome: "ok"; diagnosis: DiagnosisResult; warning?: string }
  | { outcome: "not_plant" | "unclear"; message: string };

export interface CarePlan {
  id: number;
  diagnosisId?: number | null;
  plant: string;
  disease: string;
  startDate: string;
  durationDays: number;
  steps: CareStep[];
  articleId?: number | null;
  photo?: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  role: "anggota" | "pengurus";
}

export type NotificationType = "weather" | "care" | "community" | "diagnosis";

export interface AppNotification {
  key: string;
  type: NotificationType;
  title: string;
  text: string;
  link: string;
  createdAt: string;
  unread: boolean;
}

export interface NotificationsResponse {
  items: AppNotification[];
  unreadCount: number;
  updatedAt: string;
}
