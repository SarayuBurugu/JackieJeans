import { DENIM_BRANDS } from "./constants";

const WORD_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100
};

// Converts text like "one hundred sixty" or "fifty two" or "52" into a number
export function parseSpokenNumber(text: string): number | null {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
  
  // Try direct numeric parse first
  for (const word of words) {
    const parsed = parseInt(word, 10);
    if (!isNaN(parsed)) return parsed;
  }

  let total = 0;
  let currentVal = 0;

  for (const word of words) {
    if (WORD_NUMBERS[word] !== undefined) {
      const val = WORD_NUMBERS[word];
      if (word === "hundred") {
        currentVal = (currentVal || 1) * 100;
      } else {
        currentVal += val;
      }
    }
  }
  total += currentVal;

  return total > 0 ? total : null;
}

// Parses height phrases like "five foot ten", "five eight", "6 foot 1", "5'10\""
export function parseSpokenHeight(text: string): string | null {
  const clean = text.toLowerCase().replace(/['"]/g, "").trim();

  // Try direct regex matches like "5 10" or "5 foot 10" or "five eight"
  // Find words of numbers or numeric digits
  const words = clean.split(/\s+/);
  
  // Let's resolve words to digits
  const resolvedWords = words.map(w => {
    if (WORD_NUMBERS[w] !== undefined) return WORD_NUMBERS[w].toString();
    if (w === "foot" || w === "feet" || w === "ft") return "foot";
    return w;
  });

  const resolvedText = resolvedWords.join(" ");

  // Matches "5 foot 10", "5 foot 8", "5 8", "5foot8"
  const match = resolvedText.match(/(4|5|6)\s*(?:foot|feet|ft)?\s*(10|11|0|1|2|3|4|5|6|7|8|9)?/);
  if (match) {
    const feet = match[1];
    const inches = match[2] || "0";
    return `${feet}'${inches}"`;
  }

  return null;
}

// Check if user is asking to skip (e.g. "skip", "pass", "no", "dont want to say")
export function isSkipRequested(text: string): boolean {
  const clean = text.toLowerCase().trim();
  return (
    clean.includes("skip") ||
    clean.includes("pass") ||
    clean.includes("dont want") ||
    clean.includes("no thanks") ||
    clean.includes("no thank you") ||
    clean.includes("next")
  );
}

// Detects which of the 20 brands were mentioned in the user statement
export function parseDenimBrands(text: string): string[] {
  const clean = text.toLowerCase();
  const found: string[] = [];

  // Match brand names phonetically or by direct substring
  for (const brand of DENIM_BRANDS) {
    // Normalizations for brands
    const brandLower = brand.toLowerCase();
    
    // Custom checks
    if (brandLower === "levi's") {
      if (clean.includes("levis") || clean.includes("levi")) found.push(brand);
    } else if (brandLower === "h&m") {
      if (clean.includes("h and m") || clean.includes("h & m") || clean.includes("handm") || clean.includes("h m")) found.push(brand);
    } else if (brandLower === "pepe jeans") {
      if (clean.includes("pepe")) found.push(brand);
    } else if (brandLower === "american eagle") {
      if (clean.includes("american eagle") || clean.includes("ae")) found.push(brand);
    } else if (brandLower === "calvin klein") {
      if (clean.includes("calvin klein") || clean.includes("calvin") || clean.includes("ck")) found.push(brand);
    } else if (brandLower === "jack & jones") {
      if (clean.includes("jack and jones") || clean.includes("jack & jones") || clean.includes("jack jones")) found.push(brand);
    } else if (brandLower === "forever 21") {
      if (clean.includes("forever") || clean.includes("forever 21")) found.push(brand);
    } else if (brandLower === "tommy hilfiger") {
      if (clean.includes("tommy") || clean.includes("hilfiger")) found.push(brand);
    } else {
      if (clean.includes(brandLower)) {
        found.push(brand);
      }
    }
  }

  return found;
}

// Checks if the user mentioned Snug, Slightly Relaxed, or Relaxed
export function parseWaistFit(text: string): "Snug" | "Slightly Relaxed" | "Relaxed" | null {
  const clean = text.toLowerCase();
  if (clean.includes("slightly relaxed") || clean.includes("slightly")) return "Slightly Relaxed";
  if (clean.includes("snug") || clean.includes("tight")) return "Snug";
  if (clean.includes("relaxed") || clean.includes("loose")) return "Relaxed";
  return null;
}

// Checks waistband position
export function parseWaistband(text: string): "High Rise" | "Mid Rise" | "Low Rise" | null {
  const clean = text.toLowerCase();
  if (clean.includes("high rise") || clean.includes("high")) return "High Rise";
  if (clean.includes("mid rise") || clean.includes("mid") || clean.includes("middle")) return "Mid Rise";
  if (clean.includes("low rise") || clean.includes("low")) return "Low Rise";
  return null;
}

// Checks thigh fit
export function parseThighFit(text: string): "Fitted" | "Relaxed" | "Loose" | null {
  const clean = text.toLowerCase();
  if (clean.includes("fitted") || clean.includes("tight") || clean.includes("skinny")) return "Fitted";
  if (clean.includes("relaxed") || clean.includes("straight")) return "Relaxed";
  if (clean.includes("loose") || clean.includes("baggy") || clean.includes("wide")) return "Loose";
  return null;
}

// Checks fit frustration
export function parseFrustration(text: string): "Waist Gap" | "Hip Tightness" | "Wrong Length" | "Rise Issues" | "Thigh Too Tight" | "Other" | null {
  const clean = text.toLowerCase();
  if (clean.includes("waist gap") || clean.includes("gap")) return "Waist Gap";
  if (clean.includes("hip tightness") || clean.includes("hip") || clean.includes("butt")) return "Hip Tightness";
  if (clean.includes("wrong length") || clean.includes("length") || clean.includes("short") || clean.includes("long") || clean.includes("tall")) return "Wrong Length";
  if (clean.includes("rise issues") || clean.includes("rise") || clean.includes("crotch")) return "Rise Issues";
  if (clean.includes("thigh too tight") || clean.includes("thigh") || clean.includes("thighs")) return "Thigh Too Tight";
  if (clean.includes("other") || clean.includes("frustration") || clean.includes("something else")) return "Other";
  return null;
}

// Parse custom size strings like XS, S, M, L, XL, XXL or numbers
export function parseBrandSize(text: string): string | null {
  const clean = text.toUpperCase().replace(/\s+/g, "");
  
  // Look for sizes like XS, S, M, L, XL, XXL
  if (clean.includes("XXL") || clean.includes("2XL")) return "XXL";
  if (clean.includes("XL")) return "XL";
  if (clean.includes("XS")) return "XS";
  if (clean.includes("S") && !clean.includes("SIZE")) return "S";
  if (clean.includes("M")) return "M";
  if (clean.includes("L") && !clean.includes("LEVIS") && !clean.includes("LEE")) return "L";

  // Look for a number
  const match = clean.match(/\d+/);
  if (match) {
    const sizeNum = parseInt(match[0], 10);
    // Standard waist range
    if (sizeNum >= 24 && sizeNum <= 44) {
      return sizeNum.toString();
    }
  }

  return null;
}
