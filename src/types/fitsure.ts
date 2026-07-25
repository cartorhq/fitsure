export type Verdict = "Buy" | "Consider" | "Skip for this purpose";
export type Candidate = { id: string; name: string; price: string; category: string; verdict: Verdict; tradeoff: string; scores: Record<"occasion" | "wardrobe" | "versatility" | "budget" | "visual", number> };
export type PurchaseBrief = { occasion: string; formality: string; budget: string; style: string; wardrobe: string; frequency: string; priority: string };
