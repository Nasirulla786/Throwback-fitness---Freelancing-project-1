import facilityConditioningImg from "@/assets/images/facility-conditioning.jpg";
import facilityStrengthImg from "@/assets/images/facility-strength.jpg";
import heroGymImg from "@/assets/images/hero-gym.jpg";
import ptCoachingImg from "@/assets/images/pt-coaching.jpg";
import supplementWheyImg from "@/assets/images/supplement-whey.jpg";

export const BRAND_CONFIG = {
  brandName: "Throwback Fitness",
  tagline: "Train Hard. Transform Strong.",
  heroMantra: "BUILT DIFFERENT. TRAIN DIFFERENT.",
  heroImage: heroGymImg,
  ptShowcaseImage: ptCoachingImg,
  defaultProductImage: supplementWheyImg,
  defaultFacilityImage: facilityStrengthImg,
  galleryImages: [
    { id: "gal-1", image: heroGymImg, caption: "Obsidian Main Lifting Floor" },
    { id: "gal-2", image: facilityStrengthImg, caption: "Calibrated Barbell & Plate Stations" },
    { id: "gal-3", image: facilityConditioningImg, caption: "Sprint Turf & Sled Conditioning" },
    { id: "gal-4", image: ptCoachingImg, caption: "Focused 1-on-1 Coaching Environment" },
  ],
};
