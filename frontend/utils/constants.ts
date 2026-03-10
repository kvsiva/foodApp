export const PALETTE = {
  background: "#FAFAF9",
  card: "#FFFFFF",
  text: "#1C1917",
  mutedText: "#78716C",
  border: "#E7E5E4",
  primary: "#F97316",
  primarySoft: "#FFEDD5",
  success: "#16A34A",
  danger: "#DC2626",
};

const ORANGE_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mP4WSxGU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULADzqCFvAf1PqAAAAAElFTkSuQmCC";
const RED_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mN47+JCU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULAI023ExWY8ANAAAAAElFTkSuQmCC";
const GREEN_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mNQOhpHU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULACn2FEwuAGmGAAAAAElFTkSuQmCC";
const YELLOW_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42u3NoQ0AAAgDsHn+t3yJ5woESZP6ZrpORSAQCAQCgUAgEHwJFoCzeFtupP8XAAAAAElFTkSuQmCC";

export const CATEGORY_TILES = [
  {
    id: "all",
    title: "All",
    icon: "apps-outline",
    image: ORANGE_BASE64,
    color: "#FFF7ED",
  },
  {
    id: "american",
    title: "Burgers",
    icon: "fast-food-outline",
    image: RED_BASE64,
    color: "#FEF2F2",
  },
  {
    id: "italian",
    title: "Pizza",
    icon: "pizza-outline",
    image: YELLOW_BASE64,
    color: "#FFFBEB",
  },
  {
    id: "japanese",
    title: "Sushi",
    icon: "fish-outline",
    image: GREEN_BASE64,
    color: "#F0FDF4",
  },
];

export const STATUS_LABELS: Record<string, string> = {
  placed: "Order placed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};
