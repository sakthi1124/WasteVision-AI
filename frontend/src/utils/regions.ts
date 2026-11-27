import type { RegionSelection } from "../types";

/**
 * Small, offline dataset used by the manual region selector.
 * The AI is told this region for tone/context only — it must never invent
 * municipal rules. Extend this map (or swap it for an API call) later.
 */
export const REGION_DATA: Record<string, Record<string, string[]>> = {
  India: {
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
    Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
    Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
    Delhi: ["New Delhi"],
    "West Bengal": ["Kolkata", "Howrah"],
    Gujarat: ["Ahmedabad", "Surat", "Vadodara"],
    Telangana: ["Hyderabad", "Warangal"],
    Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
    "Uttar Pradesh": ["Lucknow", "Noida", "Varanasi"],
    Rajasthan: ["Jaipur", "Udaipur"],
  },
  "United States": {
    California: ["San Francisco", "Los Angeles", "San Diego"],
    "New York": ["New York City", "Buffalo"],
    Texas: ["Austin", "Houston", "Dallas"],
    Washington: ["Seattle", "Spokane"],
  },
  "United Kingdom": {
    England: ["London", "Manchester", "Birmingham"],
    Scotland: ["Edinburgh", "Glasgow"],
    Wales: ["Cardiff"],
  },
  Canada: {
    Ontario: ["Toronto", "Ottawa"],
    "British Columbia": ["Vancouver", "Victoria"],
    Quebec: ["Montreal", "Quebec City"],
  },
  Australia: {
    "New South Wales": ["Sydney", "Newcastle"],
    Victoria: ["Melbourne"],
    Queensland: ["Brisbane"],
  },
  Singapore: {
    "Central Singapore": ["Singapore"],
  },
  "United Arab Emirates": {
    Dubai: ["Dubai"],
    "Abu Dhabi": ["Abu Dhabi"],
  },
};

export const COUNTRIES = Object.keys(REGION_DATA);

export function statesFor(country: string): string[] {
  return Object.keys(REGION_DATA[country] ?? {});
}

export function citiesFor(country: string, state: string): string[] {
  return REGION_DATA[country]?.[state] ?? [];
}

export function buildRegionLabel(region: RegionSelection): string {
  return [region.city, region.state, region.country].filter(Boolean).join(", ");
}
