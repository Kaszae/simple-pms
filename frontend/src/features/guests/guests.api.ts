import { apiClient } from "../../api/client";

// API-Aufrufe für Gäste (Backend: modules/guests)

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
}

// GET /api/guests?search=...  -> höchstens 10 Gäste, bei denen jedes Wort im Vor- oder Nachnamen vorkommt
export async function searchGuests(search: string): Promise<Guest[]> {
  const { data } = await apiClient.get<Guest[]>("/guests", { params: { search } });
  return data;
}
