import { Candidate } from "@/types/fitsure";
export const mockCandidates: Candidate[] = [
  { id: "a", name: "The Meridian Blazer", price: "$148", category: "Structured blazer", verdict: "Buy", tradeoff: "Its formal structure is less relaxed for a casual weekend.", scores: { occasion: 5, wardrobe: 5, versatility: 4, budget: 5, visual: 4 } },
  { id: "b", name: "The Softline Blazer", price: "$132", category: "Relaxed blazer", verdict: "Consider", tradeoff: "More casual flexibility, but a softer silhouette for a formal interview.", scores: { occasion: 3, wardrobe: 4, versatility: 5, budget: 5, visual: 4 } },
  { id: "c", name: "The Nightfall Jacket", price: "$168", category: "Leather jacket", verdict: "Skip for this purpose", tradeoff: "Strong personal style, but less aligned with business-formal expectations.", scores: { occasion: 1, wardrobe: 3, versatility: 3, budget: 4, visual: 4 } },
];
