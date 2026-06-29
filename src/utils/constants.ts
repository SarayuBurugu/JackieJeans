export const HEIGHTS = [
  "4'10\"", "4'11\"",
  "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"", "5'6\"", "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"",
  "6'0\"", "6'1\"", "6'2\""
];

export const WAISTS = Array.from({ length: 52 - 24 + 1 }, (_, i) => `${i + 24}"`);
export const HIPS = Array.from({ length: 60 - 32 + 1 }, (_, i) => `${i + 32}"`);

export const WAIST_FITS = [
  { value: "Snug", label: "Snug", description: "No gap, fits tight against your waist." },
  { value: "Slightly Relaxed", label: "Slightly Relaxed", description: "Comfortable with a tiny bit of breathing room." },
  { value: "Relaxed", label: "Relaxed", description: "Loose fit, can easily slip a finger or two in." }
];

export const WAISTBAND_POSITIONS = [
  { value: "High Rise", label: "High Rise", description: "Sits above the belly button." },
  { value: "Mid Rise", label: "Mid Rise", description: "Sits just below the belly button." },
  { value: "Low Rise", label: "Low Rise", description: "Sits low on the hips." }
];

export const THIGH_FITS = [
  { value: "Fitted", label: "Fitted", description: "Hugs the thigh closely." },
  { value: "Relaxed", label: "Relaxed", description: "Drapes comfortably, not too tight or too loose." },
  { value: "Loose", label: "Loose", description: "Roomy and baggy, maximum comfort." }
];

export const DENIM_BRANDS = [
  "Levi's", "Wrangler", "Lee", "Zara", "H&M",
  "Gap", "Uniqlo", "American Eagle", "Pepe Jeans", "Calvin Klein",
  "Diesel", "Flying Machine", "Spykar", "Roadster", "Jack & Jones",
  "Only", "Forever 21", "Tommy Hilfiger", "Mango", "Guess"
];

export const BRAND_SIZES = [
  "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "36", "38", "40", "42",
  "XS", "S", "M", "L", "XL", "XXL"
];

export const FIT_FRUSTRATIONS = [
  { value: "Waist Gap", label: "Waist Gap", description: "Jeans fit the hips but gap at the waist." },
  { value: "Hip Tightness", label: "Hip Tightness", description: "Too tight across the hips/butt." },
  { value: "Wrong Length", label: "Wrong Length", description: "Always too long or too short." },
  { value: "Rise Issues", label: "Rise Issues", description: "The crotch sits too high or too low." },
  { value: "Thigh Too Tight", label: "Thighs Too Tight", description: "Restricted movement in the legs." },
  { value: "Other", label: "Other", description: "Something else is bothering you." }
];
