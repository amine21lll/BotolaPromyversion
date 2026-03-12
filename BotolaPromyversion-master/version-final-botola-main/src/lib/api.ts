// ============================================
// API Service Layer - Botola Ticket (Node.js)
// ============================================

const API_BASE = "http://localhost:5000/api";

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('botola_token');
  
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  const data = await res.json();
  
  if (!res.ok || data.success === false) {
    throw new Error(data.error || data.message || "Erreur serveur");
  }
  
  return data;
}

// ── Auth ──────────────────────────────────────
export async function apiLogin(email: string, password: string) {
  return request<{ success: true; user: ApiUser; token: string }>("auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function apiRegister(name: string, email: string, password: string) {
  return request<{ success: true; user: ApiUser; token: string }>("auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

// ── Matches ───────────────────────────────────
export async function apiGetMatches() {
  return request<{ success: true; matches: ApiMatch[] }>("matches");
}

export async function apiGetMatchDetails(id: number) {
  return request<{ success: true; match: ApiMatch }>(`matches/${id}`);
}

export async function apiAddMatch(data: AddMatchPayload) {
  return request<{ success: true; match: { id: number } }>("matches", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiDeleteMatch(id: number) {
  return request<{ success: true; message: string }>(`matches/${id}`, {
    method: "DELETE",
  });
}

// ── Teams & Stadiums ──────────────────────────
export async function apiGetTeams() {
  return request<{ success: true; teams: ApiTeam[] }>("teams");
}

export async function apiGetStadiums() {
  return request<{ success: true; stadiums: ApiStadium[] }>("stadiums");
}

// ── Tickets ───────────────────────────────────
export async function apiBookTicket(data: BookTicketPayload) {
  return request<{ success: true; ticket: ApiTicket }>("tickets/book", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetUserTickets() {
  return request<{ success: true; tickets: ApiUserTicket[] }>("tickets/my-tickets");
}

// ── Types ─────────────────────────────────────
export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  created_at?: string;
}

export interface ApiMatch {
  id: number;
  team1_id: number;
  team2_id: number;
  stadium_id: number;
  match_date: string;
  matchday: number;
  price_vip: number;
  price_tribune: number;
  price_populaire: number;
  available_seats: number;
  seats_total: number;
  status: "SCHEDULED" | "LIVE" | "FINISHED" | "CANCELLED";
  home_team: string;
  home_short: string;
  home_logo: string;
  home_color1: string;
  home_color2: string;
  home_city?: string;
  away_team: string;
  away_short: string;
  away_logo: string;
  away_color1: string;
  away_color2: string;
  away_city?: string;
  stadium_name: string;
  stadium_city: string;
  stadium_capacity: number;
  stadium_image?: string;
  stadium_description?: string;
}

export interface ApiTeam {
  id: number;
  name: string;
  short_name: string;
  city: string;
  logo: string;
  color1: string;
  color2: string;
}

export interface ApiStadium {
  id: number;
  name: string;
  city: string;
  capacity: number;
  image: string;
  description: string;
}

export interface ApiTicket {
  id: number;
  user_id: number;
  match_id: number;
  seat_number: string;
  zone: string;
  quantity: number;
  total_price: number;
  qr_code: string;
  booking_date?: string;
}

export interface ApiUserTicket {
  id: number;
  seat_number: string;
  zone: string;
  quantity: number;
  total_price: number;
  qr_code: string;
  booking_date: string;
  match_id: number;
  match_date: string;
  match_status: string;
  home_short: string;
  home_team_id: number;
  away_short: string;
  away_team_id: number;
  stadium_name: string;
}

export interface AddMatchPayload {
  team1_id: number;
  team2_id: number;
  stadium_id: number;
  match_date: string;
  matchday?: number;
  price_vip: number;
  price_tribune: number;
  price_populaire: number;
  available_seats: number;
  seats_total?: number;
}

export interface BookTicketPayload {
  match_id: number;
  zone: string;
  quantity: number;
  total_price: number;
}
