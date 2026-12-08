import {
  CmsAbout,
  CmsBrandInfo,
  CmsCampaign,
  CmsCollection,
  CmsLookbookEntry,
  Coupon,
  Product,
} from "../types.ts";

export const CODFIT_BRAND: CmsBrandInfo = {
  name: "CODFIT",
  handle: "@codfit._",
  instagramUrl: "https://www.instagram.com/codfit._?jplx=dHFmcXduMGtxZ3o1",
  logoPath: "/assets/aistudio/image_302c79a8.png",
  tagline: "STYLE IS AN ATTITUDE · CONTEMPORARY MENSWEAR & LUXURY ACCESSORIES",
};

export const CODFIT_SHIRTS_TEES_IMAGES = {
  minimalistPlaidLookbook: "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png",
  espressoStarPlaid: "/assets/aistudio/Star-Patterned_Plaid_Shirt_Display_5320323f.png",
  navyStarPlaid: "/assets/aistudio/Navy_Star_Plaid_Shirt_Display_bc9e032b.png",
  firstTailor888Tee: "/assets/aistudio/Futuristic_Streetwear_Mannequin_Display_99f03559.png",
  tarotEyeletTee: "/assets/aistudio/Edgy_Tarot_Graphic_Store_Mannequin_f2d92f83.png",
  burgundyCultTee: "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png",
  dirtTheoryBlackTee: "/assets/aistudio/Dirt_Theory_Streetwear_Display_885385ff.png",
  raveLilacTee: "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png",
  navyLoveRageTee: "/assets/aistudio/Navy_Love_Rage_Graphic_Shirt_b227c3e2.png",
};

export const CODFIT_SUNGLASSES_IMAGES = {
  sportShieldWall: "/assets/aistudio/907237679_18108842465271782_8285909739441480166_n._ac65b982.jpg",
  yellowNightPolarized: "/assets/aistudio/936855400_18111974444271782_8880471337465156944_n._890efc53.jpg",
  emeraldCrystal: "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg",
  jetBlackPolarized: "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
};

export const CODFIT_ACCESSORIES_IMAGES = {
  paveCrossPendant: "/assets/aistudio/900730908_18108775445271782_165041466152192755_n._d7fe741d.jpg",
  emeraldStarPendant: "/assets/aistudio/905618727_18108775124271782_7301749536669928319_n._7d61dc8a.jpg",
  rubyCrossPendant: "/assets/aistudio/905677095_18108775217271782_1321411056158957936_n._b4a94b55.jpg",
};

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: "CODFIT10",
    description: "10% off your initial purchase at CODFIT",
    discountPercent: 10,
    minOrderINR: 1999,
    active: true,
  },
  {
    code: "CODFIT15",
    description: "15% off orders above ₹4,999",
    discountPercent: 15,
    minOrderINR: 4999,
    active: true,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    "id": "cf-sg-001",
    "sku": "CF-RB0502S-BLK-P",
    "name": "CODFIT RB0502S Jet Black Polarized",
    "subtitle": "Glossy jet black acetate frame (48□23-142) with polarized obsidian UV400 lenses",
    "department": "Sunglasses",
    "category": "Polarized Sunglasses",
    "collection": "Signature",
    "priceINR": 2999,
    "discountPriceINR": 1999,
    "colors": [
      {
        "name": "Jet Black / Polarized Obsidian",
        "hex": "#0B0B0B"
      },
      {
        "name": "Jet Black / Polarized Yellow",
        "hex": "#EAB308"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)",
      "50□23-145 mm (Wide)"
    ],
    "primaryImage": "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
    "secondaryImage": "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg",
    "gallery": [
      "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
      "/assets/aistudio/936855400_18111974444271782_8880471337465156944_n._890efc53.jpg",
      "/assets/aistudio/934301389_18111974357271782_6593644305525101210_n._d6b497eb.jpg",
      "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "is3DShowcaseAvailable": false,
    "threeDModelType": "sunglasses",
    "stock": 28,
    "description": "Signature CODFIT (@codfit._) RB0502S silhouette crafted in hand-polished glossy jet black acetate with sculpted nose bridge and polarized obsidian UV400 lenses for crisp anti-glare daylight clarity.",
    "editorialNote": "Bestselling polarized frame from the @codfit._ Eyewear Drop.",
    "specs": {
      "fabricOrMaterial": "Hand-Polished Cellulose Acetate · 5-Barrel Metal Hinges",
      "origin": "CODFIT Eyewear Division · Italian-Cut Spec",
      "careInstructions": "Clean with optical lens spray and CODFIT microfiber pouch.",
      "fitOrDimensions": "48□23-142 mm (Lens 48mm · Bridge 23mm · Temple 142mm)",
      "frameColour": "Glossy Jet Black",
      "lensColour": "Obsidian Dark Polarized (Cat. 3)",
      "frameMaterial": "High-Density Polished Acetate",
      "lensMaterial": "TAC Polarized Anti-Glare Optical Lens",
      "uvProtection": "100% UVA / UVB Protection (UV400)",
      "polarization": "True Multi-Layer Glare-Blocking Polarized"
    },
    "reviews": [
      {
        "id": "rev-fazhan-1",
        "author": "Fazhan",
        "roleOrCity": "Chavakkad · CODFIT Client",
        "rating": 5,
        "date": "05 Dec 2026",
        "title": "Unmatched optical clarity for coastal glare",
        "comment": "Picked up the RB0502S Jet Black Polarized acetate for daily rides around Chavakkad — crisp UV400 anti-glare lenses and zero frame fatigue.",
        "verifiedPurchase": true
      }
    ],
    "displayOrder": 1,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-002",
    "sku": "CF-RB0502S-YLW-P",
    "name": "CODFIT RB0502S Amber Yellow Polarized",
    "subtitle": "Glossy black acetate frame (48□23-142) with high-contrast night & day yellow lenses",
    "department": "Sunglasses",
    "category": "Polarized Sunglasses",
    "collection": "New Arrivals",
    "priceINR": 2999,
    "discountPriceINR": 1999,
    "colors": [
      {
        "name": "Glossy Black / Polarized Yellow",
        "hex": "#FACC15"
      },
      {
        "name": "Glossy Black / Obsidian Dark",
        "hex": "#0B0B0B"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/936855400_18111974444271782_8880471337465156944_n._890efc53.jpg",
    "secondaryImage": "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
    "gallery": [
      "/assets/aistudio/936855400_18111974444271782_8880471337465156944_n._890efc53.jpg",
      "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
      "/assets/aistudio/941184479_18111974609271782_3587824238289631939_n._fcc357eb.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "is3DShowcaseAvailable": false,
    "threeDModelType": "sunglasses",
    "stock": 22,
    "description": "High-contrast amber-yellow polarized lenses paired with a glossy black RB0502S frame. Engineered for low-light city riding, late-evening drives, and statement streetwear styling.",
    "editorialNote": "High-contrast night/day tint featured on @codfit._",
    "specs": {
      "fabricOrMaterial": "Polished Black Cellulose Acetate · Steel Core Temple",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Store in rigid protective case after wear.",
      "fitOrDimensions": "48□23-142 mm (Universal Medium Fit)",
      "frameColour": "Glossy Jet Black",
      "lensColour": "Amber-Yellow Contrast Polarized",
      "frameMaterial": "High-Density Polished Acetate",
      "lensMaterial": "High-Contrast Polarized Optical Nylon",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Glare Night & Daylight Polarized Filter"
    },
    "reviews": [],
    "displayOrder": 2,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-003",
    "sku": "CF-RB0502S-AMB-P",
    "name": "CODFIT Burnt Amber Crystal Polarized",
    "subtitle": "Translucent burnt rust-amber crystal frame with polarized warm brown lenses",
    "department": "Sunglasses",
    "category": "Polarized Sunglasses",
    "collection": "Signature",
    "priceINR": 3199,
    "discountPriceINR": 2199,
    "colors": [
      {
        "name": "Burnt Amber Crystal / Brown Polarized",
        "hex": "#9A3412"
      },
      {
        "name": "Smoked Espresso / G-15 Green",
        "hex": "#451A03"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/941184479_18111974609271782_3587824238289631939_n._fcc357eb.jpg",
    "secondaryImage": "/assets/aistudio/934301389_18111974357271782_6593644305525101210_n._d6b497eb.jpg",
    "gallery": [
      "/assets/aistudio/941184479_18111974609271782_3587824238289631939_n._fcc357eb.jpg",
      "/assets/aistudio/934301389_18111974357271782_6593644305525101210_n._d6b497eb.jpg",
      "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 18,
    "description": "Warm translucent burnt amber crystal acetate revealing the brushed metal temple core wire inside, fitted with glare-eliminating warm brown polarized lenses.",
    "editorialNote": "Sun-catching translucent crystal acetate colorway.",
    "specs": {
      "fabricOrMaterial": "Translucent Burnt Amber Crystal Acetate · Exposed Metal Core",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Rinse gently and polish with microfiber cloth.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Translucent Burnt Amber / Rust Crystal",
      "lensColour": "Warm Brown Polarized (Cat. 3)",
      "frameMaterial": "Translucent Crystal Cellulose Acetate",
      "lensMaterial": "Polarized UV400 Optical Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Full Glare-Reduction Polarized"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 3,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-004",
    "sku": "CF-RB0502S-ESP-P",
    "name": "CODFIT Smoked Espresso G-15 Polarized",
    "subtitle": "Translucent smoked espresso tortoise frame with classic G-15 dark green lenses",
    "department": "Sunglasses",
    "category": "Polarized Sunglasses",
    "collection": "Best Sellers",
    "priceINR": 3199,
    "discountPriceINR": 2199,
    "colors": [
      {
        "name": "Smoked Espresso / G-15 Polarized",
        "hex": "#3B2314"
      },
      {
        "name": "Burnt Amber Crystal / Brown",
        "hex": "#9A3412"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/934301389_18111974357271782_6593644305525101210_n._d6b497eb.jpg",
    "secondaryImage": "/assets/aistudio/941184479_18111974609271782_3587824238289631939_n._fcc357eb.jpg",
    "gallery": [
      "/assets/aistudio/934301389_18111974357271782_6593644305525101210_n._d6b497eb.jpg",
      "/assets/aistudio/941184479_18111974609271782_3587824238289631939_n._fcc357eb.jpg",
      "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg"
    ],
    "isNewArrival": false,
    "isFeatured": true,
    "stock": 20,
    "description": "Deep smoked espresso translucent acetate paired with heritage G-15 dark bottle-green polarized lenses for natural color balance under intense daylight.",
    "editorialNote": "Timeless smoked tortoise meets precision everyday comfort.",
    "specs": {
      "fabricOrMaterial": "Smoked Espresso Translucent Acetate",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Wipe with microfiber cloth; avoid harsh chemicals.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Translucent Smoked Espresso Tortoise",
      "lensColour": "Classic G-15 Dark Green Polarized",
      "frameMaterial": "Cured Cellulose Acetate",
      "lensMaterial": "G-15 Polarized UV400 Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "True Polarized Sun Filter"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 4,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-005",
    "sku": "CF-SHLD-Y2K-18",
    "name": "CODFIT Velocity Y2K Sport & Speed Shield",
    "subtitle": "Wraparound iridescent mirror, stealth matte black & silver Y2K speed shields",
    "department": "Sunglasses",
    "category": "Sport & Shield",
    "collection": "Atelier Limited",
    "priceINR": 3499,
    "discountPriceINR": 2499,
    "colors": [
      {
        "name": "Iridescent Fire Mirror / Matte Black",
        "hex": "#EA580C"
      },
      {
        "name": "Stealth Matte Black / Obsidian Shield",
        "hex": "#111111"
      },
      {
        "name": "Chrome Silver / Arctic Blue Mirror",
        "hex": "#38BDF8"
      },
      {
        "name": "Volt Yellow / Carbon Wrap",
        "hex": "#EAB308"
      }
    ],
    "sizes": [
      "One Size — Ergonomic Wraparound"
    ],
    "primaryImage": "/assets/aistudio/907237679_18108842465271782_8285909739441480166_n._ac65b982.jpg",
    "secondaryImage": "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
    "gallery": [
      "/assets/aistudio/907237679_18108842465271782_8285909739441480166_n._ac65b982.jpg",
      "/assets/aistudio/936855400_18111974444271782_8880471337465156944_n._890efc53.jpg",
      "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "is3DShowcaseAvailable": false,
    "threeDModelType": "sunglasses",
    "stock": 32,
    "description": "Full CODFIT Velocity Y2K wraparound speed-shield series from our flagship eyewear wall. Featherweight aerodynamic TR-90 frames with curved panoramic iridescent mirror, stealth black, and high-visibility sport shields built for transit, cycling, and bold street silhouettes.",
    "editorialNote": "Direct from the @codfit._ 18-piece Flagship Eyewear Wall.",
    "specs": {
      "fabricOrMaterial": "Ultra-Light TR-90 Aerodynamic Frame · Rubberized Grip Temples",
      "origin": "CODFIT Performance Eyewear Division",
      "careInstructions": "Rinse mirror lens with clean water before wiping dry.",
      "fitOrDimensions": "144mm Panoramic Shield Width · Non-Slip Nose Bridge",
      "frameColour": "Matte Black / Chrome Silver / White Sport",
      "lensColour": "Iridescent Revo Mirror & Stealth Smoke",
      "frameMaterial": "Impact-Resistant TR-90 Polymer",
      "lensMaterial": "Shatterproof Polycarbonate Curved Shield",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Glare Revo Mirror & UV Shield Coating"
    },
    "reviews": [],
    "displayOrder": 5,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-006",
    "sku": "CF-RB0502S-BLK-CLR",
    "name": "CODFIT RB0502S Jet Black Crystal Clear",
    "subtitle": "Glossy jet black classic frame (48□23-142) with blue-light & UV400 clear lenses",
    "department": "Sunglasses",
    "category": "Crystal Optical",
    "collection": "New Arrivals",
    "priceINR": 2699,
    "discountPriceINR": 1799,
    "colors": [
      {
        "name": "Glossy Jet Black / Crystal Clear",
        "hex": "#0B0B0B"
      },
      {
        "name": "Black-to-Teal Fade / Clear",
        "hex": "#0F766E"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg",
    "secondaryImage": "/assets/aistudio/942014637_18111974315271782_6542243172685268553_n._817e82c3.jpg",
    "gallery": [
      "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg",
      "/assets/aistudio/939352247_18111975140271782_6118957166299049564_n._ee3ab562.jpg",
      "/assets/aistudio/940094456_18111975203271782_8092910302467821179_n._1146ae91.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 26,
    "description": "Clean architectural RB0502S silhouette in glossy jet black acetate with crystal clear zero-power optical lenses. Prescription-ready and coated for all-day screen and UV400 protection.",
    "editorialNote": "Everyday indoor-to-street clear lens staple from @codfit._",
    "specs": {
      "fabricOrMaterial": "Hand-Polished Cellulose Acetate · Italian-Cut Hardware",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Polish with dry optical microfiber cloth.",
      "fitOrDimensions": "48□23-142 mm (Rx / Prescription Compatible)",
      "frameColour": "Glossy Jet Black",
      "lensColour": "Crystal Clear Anti-Reflective",
      "frameMaterial": "Cured Cellulose Acetate",
      "lensMaterial": "Zero-Power Blue-Cut & UV400 Optical Lens",
      "uvProtection": "100% UVA / UVB + Blue-Light Filter",
      "polarization": "Anti-Reflective Clear Coating"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 6,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-007",
    "sku": "CF-RB0502S-TEAL-CLR",
    "name": "CODFIT Black-to-Forest Teal Gradient",
    "subtitle": "Two-tone obsidian to translucent forest teal acetate frame with clear optical lens",
    "department": "Sunglasses",
    "category": "Crystal Optical",
    "collection": "New Arrivals",
    "priceINR": 2899,
    "discountPriceINR": 1899,
    "colors": [
      {
        "name": "Black / Forest Teal Gradient",
        "hex": "#115E59"
      },
      {
        "name": "Black / Cobalt Blue Gradient",
        "hex": "#1D4ED8"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/939352247_18111975140271782_6118957166299049564_n._ee3ab562.jpg",
    "secondaryImage": "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg",
    "gallery": [
      "/assets/aistudio/939352247_18111975140271782_6118957166299049564_n._ee3ab562.jpg",
      "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg",
      "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 19,
    "description": "Sculpted dual-tone acetate fading seamlessly from deep glossy black across the browline into translucent forest teal along the lower rim, paired with crisp clear lenses.",
    "editorialNote": "Distinctive bi-gradient crystal finish.",
    "specs": {
      "fabricOrMaterial": "Dual-Tone Gradient Cellulose Acetate",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Clean with mild optical spray and microfiber cloth.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Glossy Black to Translucent Forest Teal",
      "lensColour": "Crystal Clear Optical",
      "frameMaterial": "Layered Gradient Acetate",
      "lensMaterial": "Anti-Reflective Clear UV400 Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Glare Optical Clear"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 7,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-008",
    "sku": "CF-RB0502S-COB-CLR",
    "name": "CODFIT Black-to-Cobalt Blue Gradient",
    "subtitle": "Two-tone obsidian to electric cobalt blue fade frame with crystal clear lenses",
    "department": "Sunglasses",
    "category": "Crystal Optical",
    "collection": "New Arrivals",
    "priceINR": 2899,
    "discountPriceINR": 1899,
    "colors": [
      {
        "name": "Black / Cobalt Blue Gradient",
        "hex": "#1D4ED8"
      },
      {
        "name": "Royal Sapphire Crystal",
        "hex": "#2563EB"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/940094456_18111975203271782_8092910302467821179_n._1146ae91.jpg",
    "secondaryImage": "/assets/aistudio/937599136_18111975104271782_4871230827138158935_n._cfe52fbd.jpg",
    "gallery": [
      "/assets/aistudio/940094456_18111975203271782_8092910302467821179_n._1146ae91.jpg",
      "/assets/aistudio/937599136_18111975104271782_4871230827138158935_n._cfe52fbd.jpg",
      "/assets/aistudio/938864295_18111974933271782_4067789058537353998_n._eaec85bb.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 21,
    "description": "Architectural RB0502S frame with a sharp jet-black browline transitioning into translucent cobalt blue acetate on the lower rim and temples.",
    "editorialNote": "Crisp electric-blue edge without overpowering monochrome fits.",
    "specs": {
      "fabricOrMaterial": "Dual-Tone Gradient Cellulose Acetate",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Store in CODFIT hard case.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Black to Translucent Cobalt Blue",
      "lensColour": "Crystal Clear Optical",
      "frameMaterial": "Layered Gradient Acetate",
      "lensMaterial": "Anti-Reflective Clear UV400 Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Glare Optical Clear"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 8,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-009",
    "sku": "CF-RB0502S-EMR-CLR",
    "name": "CODFIT Translucent Emerald Green Crystal",
    "subtitle": "Full translucent emerald green crystal acetate frame (48□23-142) with clear lens",
    "department": "Sunglasses",
    "category": "Crystal Optical",
    "collection": "Signature",
    "priceINR": 2899,
    "discountPriceINR": 1899,
    "colors": [
      {
        "name": "Translucent Emerald Crystal",
        "hex": "#047857"
      },
      {
        "name": "Black / Forest Teal Gradient",
        "hex": "#115E59"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg",
    "secondaryImage": "/assets/aistudio/939352247_18111975140271782_6118957166299049564_n._ee3ab562.jpg",
    "gallery": [
      "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg",
      "/assets/aistudio/939352247_18111975140271782_6118957166299049564_n._ee3ab562.jpg",
      "/assets/aistudio/937599136_18111975104271782_4871230827138158935_n._cfe52fbd.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 17,
    "description": "Jewel-toned translucent emerald green crystal acetate that illuminates subtly in natural light while showcasing precision internal steel temple cores.",
    "editorialNote": "Standout emerald crystal colorway from the @codfit._ drop.",
    "specs": {
      "fabricOrMaterial": "Translucent Emerald Cellulose Acetate · Steel Temple Wire",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Polish with optical microfiber cloth.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Translucent Emerald Green Crystal",
      "lensColour": "Crystal Clear Optical",
      "frameMaterial": "Full-Crystal Acetate",
      "lensMaterial": "Zero-Power Blue-Cut & UV400 Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Reflective Clear"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 9,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-sg-010",
    "sku": "CF-RB0502S-SAP-CLR",
    "name": "CODFIT Royal Sapphire Blue Crystal",
    "subtitle": "Translucent royal sapphire blue crystal acetate frame (48□23-142) with clear lens",
    "department": "Sunglasses",
    "category": "Crystal Optical",
    "collection": "Signature",
    "priceINR": 2899,
    "discountPriceINR": 1899,
    "colors": [
      {
        "name": "Royal Sapphire Blue Crystal",
        "hex": "#1E40AF"
      },
      {
        "name": "Black / Cobalt Blue Gradient",
        "hex": "#1D4ED8"
      }
    ],
    "sizes": [
      "48□23-142 mm (Standard)"
    ],
    "primaryImage": "/assets/aistudio/937599136_18111975104271782_4871230827138158935_n._cfe52fbd.jpg",
    "secondaryImage": "/assets/aistudio/940094456_18111975203271782_8092910302467821179_n._1146ae91.jpg",
    "gallery": [
      "/assets/aistudio/937599136_18111975104271782_4871230827138158935_n._cfe52fbd.jpg",
      "/assets/aistudio/940094456_18111975203271782_8092910302467821179_n._1146ae91.jpg",
      "/assets/aistudio/934301389_18111975440271782_6755332297327001841_n._f9050e6b.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 20,
    "description": "Deep translucent royal sapphire crystal acetate cut in the signature RB0502S 48□23-142 frame profile with clear optical lenses and exposed metallic hinge detailing.",
    "editorialNote": "Rich royal sapphire crystal edition.",
    "specs": {
      "fabricOrMaterial": "Translucent Sapphire Blue Acetate · Exposed Metal Core",
      "origin": "CODFIT Eyewear Division",
      "careInstructions": "Wipe with microfiber pouch included in box.",
      "fitOrDimensions": "48□23-142 mm",
      "frameColour": "Translucent Royal Sapphire Blue",
      "lensColour": "Crystal Clear Optical",
      "frameMaterial": "Full-Crystal Cellulose Acetate",
      "lensMaterial": "Zero-Power Anti-Reflective UV400 Lens",
      "uvProtection": "100% UVA / UVB (UV400)",
      "polarization": "Anti-Reflective Clear"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 10,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-004",
    "sku": "CF-26-SHT-04",
    "name": "CODFIT Star-Dust Navy Plaid Button-Down Shirt",
    "subtitle": "Brushed navy & white check cotton flannel with scattered star motif print",
    "department": "Clothing",
    "category": "Shirts",
    "collection": "New Arrivals",
    "priceINR": 3499,
    "discountPriceINR": 2499,
    "colors": [
      {
        "name": "Midnight Navy / White Star Check",
        "hex": "#1E3A5F"
      },
      {
        "name": "Espresso / Slate Star Check",
        "hex": "#3B2B26"
      }
    ],
    "sizes": [
      "38 / S",
      "40 / M",
      "42 / L",
      "44 / XL"
    ],
    "primaryImage": "/assets/aistudio/Navy_Star_Plaid_Shirt_Display_bc9e032b.png",
    "secondaryImage": "/assets/aistudio/Star-Patterned_Plaid_Shirt_Display_5320323f.png",
    "gallery": [
      "/assets/aistudio/Navy_Star_Plaid_Shirt_Display_bc9e032b.png",
      "/assets/aistudio/Star-Patterned_Plaid_Shirt_Display_5320323f.png",
      "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 28,
    "description": "Relaxed-fit brushed cotton twill button-down woven in midnight navy and chalk plaid with scattered cosmic star distressing and pearlized buttons.",
    "editorialNote": "Signature @codfit._ layered street button-down.",
    "specs": {
      "fabricOrMaterial": "100% Brushed Twill Flannel Cotton (240 GSM)",
      "origin": "CODFIT Menswear",
      "careInstructions": "Machine wash cold inside-out. Hang dry.",
      "fitOrDimensions": "Dropped boxy shoulder, curved shirt hem."
    },
    "reviews": [
      {
        "id": "rev-fazhan-2",
        "author": "Fazhan",
        "roleOrCity": "Chavakkad · CODFIT Client",
        "rating": 5,
        "date": "05 Dec 2026",
        "title": "Star-Dust Navy Plaid drapes effortlessly",
        "comment": "The Star-Dust Navy Plaid drapes effortlessly right out of the box — heavyweight cotton and clean boutique stitching.",
        "verifiedPurchase": true
      }
    ],
    "is3DShowcaseAvailable": false,
    "displayOrder": 11,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-006",
    "sku": "CF-26-SHT-06",
    "name": "CODFIT Espresso & Slate Star-Splatter Plaid Shirt",
    "subtitle": "Dark espresso & slate check overshirt accented with distressed star splatters",
    "department": "Clothing",
    "category": "Shirts",
    "collection": "New Arrivals",
    "priceINR": 3499,
    "discountPriceINR": 2499,
    "colors": [
      {
        "name": "Espresso / Slate Star Check",
        "hex": "#3B2B26"
      },
      {
        "name": "Midnight Navy / White Star Check",
        "hex": "#1E3A5F"
      }
    ],
    "sizes": [
      "38 / S",
      "40 / M",
      "42 / L",
      "44 / XL"
    ],
    "primaryImage": "/assets/aistudio/Star-Patterned_Plaid_Shirt_Display_5320323f.png",
    "secondaryImage": "/assets/aistudio/Navy_Star_Plaid_Shirt_Display_bc9e032b.png",
    "gallery": [
      "/assets/aistudio/Star-Patterned_Plaid_Shirt_Display_5320323f.png",
      "/assets/aistudio/Navy_Star_Plaid_Shirt_Display_bc9e032b.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 22,
    "description": "Boutique-washed dark espresso brown and slate grey plaid button-down featuring white star splatter graphics and button-down collar.",
    "editorialNote": "Pairs cleanly with washed black wide-leg denim.",
    "specs": {
      "fabricOrMaterial": "100% Heavyweight Enzyme-Washed Cotton Flannel",
      "origin": "CODFIT Menswear",
      "careInstructions": "Cold gentle wash. Do not bleach.",
      "fitOrDimensions": "Relaxed street silhouette, structured cuff placket."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 12,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-007",
    "sku": "CF-26-SHT-07",
    "name": "CODFIT Ochre & Earth Woven Plaid Shirt",
    "subtitle": "Warm rust-ochre and chocolate tartan check shirt with button-down collar",
    "department": "Clothing",
    "category": "Shirts",
    "collection": "Signature",
    "priceINR": 3299,
    "discountPriceINR": 2299,
    "colors": [
      {
        "name": "Ochre Rust / Chocolate Plaid",
        "hex": "#854D0E"
      }
    ],
    "sizes": [
      "38 / S",
      "40 / M",
      "42 / L",
      "44 / XL"
    ],
    "primaryImage": "/assets/aistudio/Brown_Plaid_Shirt_Boutique_Display_86dbd35c.png",
    "secondaryImage": "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png",
    "gallery": [
      "/assets/aistudio/Brown_Plaid_Shirt_Boutique_Display_86dbd35c.png",
      "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 24,
    "description": "Yarn-dyed heritage plaid woven in warm ochre, cinnamon brown, and cream stripes for effortless layering over heavyweight tees and baggy denim.",
    "editorialNote": "Earthy tone counterweight to monochrome outerwear.",
    "specs": {
      "fabricOrMaterial": "100% Yarn-Dyed Brushed Cotton Check",
      "origin": "CODFIT Menswear",
      "careInstructions": "Machine wash cold. Steam lightly.",
      "fitOrDimensions": "Relaxed boxy drape with full-length sleeve."
    },
    "reviews": [
      {
        "id": "rev-shanavas-1",
        "author": "Shanavas",
        "roleOrCity": "Pavaratty · CODFIT Client",
        "rating": 5,
        "date": "06 Dec 2026",
        "title": "Top-tier flannel weave and relaxed cut",
        "comment": "Ordered the Heritage Check Shirt for evening rotation around Pavaratty. The yarn-dyed flannel weave and stitching are top tier.",
        "verifiedPurchase": true
      }
    ],
    "is3DShowcaseAvailable": false,
    "displayOrder": 13,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-008",
    "sku": "CF-26-SHT-08",
    "name": "CODFIT Olive-Charcoal Heritage Check Shirt",
    "subtitle": "Minimalist olive-khaki and obsidian grid flannel worn in editorial drape",
    "department": "Clothing",
    "category": "Shirts",
    "collection": "Best Sellers",
    "priceINR": 3299,
    "discountPriceINR": 2299,
    "colors": [
      {
        "name": "Olive Charcoal / Sand Grid",
        "hex": "#3F3F34"
      }
    ],
    "sizes": [
      "38 / S",
      "40 / M",
      "42 / L",
      "44 / XL"
    ],
    "primaryImage": "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png",
    "secondaryImage": "/assets/aistudio/Brown_Plaid_Shirt_Boutique_Display_86dbd35c.png",
    "gallery": [
      "/assets/aistudio/Minimalist_Plaid_Streetwear_Lookbook_230e5c96.png",
      "/assets/aistudio/Brown_Plaid_Shirt_Boutique_Display_86dbd35c.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 20,
    "description": "Fine-gauge olive-taupe and charcoal tartan flannel cut with a clean elongated drape for monochrome wide-leg denim styling.",
    "editorialNote": "Featured editorial lookbook silhouette.",
    "specs": {
      "fabricOrMaterial": "100% Combed Soft-Touch Tartan Twill",
      "origin": "CODFIT Menswear",
      "careInstructions": "Gentle cold wash. Dry flat in shade.",
      "fitOrDimensions": "Model wears 40 / M for relaxed street proportions."
    },
    "reviews": [
      {
        "id": "rev-shanavas-2",
        "author": "Shanavas",
        "roleOrCity": "Pavaratty · CODFIT Client",
        "rating": 5,
        "date": "06 Dec 2026",
        "title": "Clean olive-charcoal check and street drape",
        "comment": "Wore the Olive-Charcoal Heritage Check Shirt around Pavaratty — heavyweight brushed cotton and effortless boxy fit.",
        "verifiedPurchase": true
      }
    ],
    "is3DShowcaseAvailable": false,
    "displayOrder": 14,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-009",
    "sku": "CF-26-TEE-09",
    "name": "CODFIT Acid-Wash Tarot Eyelet Long-Sleeve Tee",
    "subtitle": "Heavyweight vintage acid-wash charcoal tee with silver shoulder eyelets",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "Atelier Limited",
    "priceINR": 2999,
    "discountPriceINR": 2199,
    "colors": [
      {
        "name": "Acid-Wash Charcoal / Metallic Grommet",
        "hex": "#1F2937"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Edgy_Tarot_Graphic_Store_Mannequin_f2d92f83.png",
    "secondaryImage": "/assets/aistudio/Dirt_Theory_Streetwear_Display_885385ff.png",
    "gallery": [
      "/assets/aistudio/Edgy_Tarot_Graphic_Store_Mannequin_f2d92f83.png",
      "/assets/aistudio/Dirt_Theory_Streetwear_Display_885385ff.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 19,
    "description": "420 GSM vintage acid-washed cotton long-sleeve tee detailed with metal grommet eyelets along the collar and shoulders and bold gothic tarot back-hand artwork.",
    "editorialNote": "Heavyweight drop-shoulder street piece.",
    "specs": {
      "fabricOrMaterial": "100% Acid-Wash French Terry / Heavy Jersey (420 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Cold hand wash inside-out to protect print & eyelets.",
      "fitOrDimensions": "Boxy dropped shoulder with ribbed cuffs."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 15,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-010",
    "sku": "CF-26-TEE-10",
    "name": "CODFIT \"First Tailor 888\" Flame-Sleeve Long Tee",
    "subtitle": "Jet black oversized jersey tee with crimson-chrome 888 crest & flame sleeves",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "New Arrivals",
    "priceINR": 2699,
    "discountPriceINR": 1899,
    "colors": [
      {
        "name": "Jet Black / Crimson & Chrome Print",
        "hex": "#0B0B0B"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Futuristic_Streetwear_Mannequin_Display_99f03559.png",
    "secondaryImage": "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png",
    "gallery": [
      "/assets/aistudio/Futuristic_Streetwear_Mannequin_Display_99f03559.png",
      "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 27,
    "description": "High-impact Y2K futuristic motorsport graphic tee in dense 280 GSM combed black jersey featuring metallic chrome & red chest typography and tribal flame sleeve prints.",
    "editorialNote": "Motor-inspired graphic drop from @codfit._",
    "specs": {
      "fabricOrMaterial": "100% Heavyweight Combed Cotton (280 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Machine wash cold inside-out. Do not iron graphic.",
      "fitOrDimensions": "Relaxed oversized streetwear block."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 16,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-011",
    "sku": "CF-26-TEE-11",
    "name": "CODFIT Burgundy Contrast-Stitch Archive Crew Tee",
    "subtitle": "Deep oxblood maroon ringer-collar long sleeve with white contrast overlock",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "Signature",
    "priceINR": 2799,
    "discountPriceINR": 1999,
    "colors": [
      {
        "name": "Deep Oxblood Burgundy / Contrast White",
        "hex": "#4C0519"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png",
    "secondaryImage": "/assets/aistudio/LostDivision_Skull_Sweatshirt_Display_78d2cf0c.png",
    "gallery": [
      "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png",
      "/assets/aistudio/LostDivision_Skull_Sweatshirt_Display_78d2cf0c.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 23,
    "description": "Deep burgundy heavyweight knit long-sleeve tee accented with crisp white contrast flatlock seam stitching, contrast mock-layer rib collar, and archival gothic sleeve script.",
    "editorialNote": "Rich burgundy tonal statement piece.",
    "specs": {
      "fabricOrMaterial": "100% Heavy Loopback Cotton Knit (340 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Gentle cold wash with like colors.",
      "fitOrDimensions": "Boxy dropped shoulder, ribbed hem and cuffs."
    },
    "reviews": [
      {
        "id": "rev-ajmal-1",
        "author": "Ajmal",
        "roleOrCity": "Guruvayoor · CODFIT Client",
        "rating": 5,
        "date": "04 Dec 2026",
        "title": "Heavyweight boxy drape holds up all day",
        "comment": "The 290 GSM Burgundy Archive Tee holds its boxy streetwear drape effortlessly through the Guruvayoor weather.",
        "verifiedPurchase": true
      }
    ],
    "is3DShowcaseAvailable": false,
    "displayOrder": 17,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-012",
    "sku": "CF-26-TEE-12",
    "name": "CODFIT Forest Green Gothic-Script Contrast Tee",
    "subtitle": "Dark pine green heavyweight crewneck tee with exposed white overlock seams",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "Best Sellers",
    "priceINR": 2799,
    "discountPriceINR": 1999,
    "colors": [
      {
        "name": "Dark Pine Green / Chalk Stitch",
        "hex": "#14281D"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/LostDivision_Skull_Sweatshirt_Display_78d2cf0c.png",
    "secondaryImage": "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png",
    "gallery": [
      "/assets/aistudio/LostDivision_Skull_Sweatshirt_Display_78d2cf0c.png",
      "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png"
    ],
    "isNewArrival": false,
    "isFeatured": true,
    "stock": 21,
    "description": "Dense pine-forest cotton crewneck featuring contrast white cover-stitch seams along the shoulders, sleeves, and hem paired with gothic archival graphic prints.",
    "editorialNote": "Built to pair with black utility cargo trousers.",
    "specs": {
      "fabricOrMaterial": "100% Heavyweight Brushed Fleece Cotton (360 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Wash cold inside-out. Air dry.",
      "fitOrDimensions": "Structured streetwear silhouette."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 18,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-013",
    "sku": "CF-26-TEE-13",
    "name": "CODFIT \"Rave No One Else\" Lilac Box Graphic Tee",
    "subtitle": "Jet black long-sleeve jersey with halftone lilac portrait chest print",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "New Arrivals",
    "priceINR": 2499,
    "discountPriceINR": 1799,
    "colors": [
      {
        "name": "Jet Black / Lilac Halftone",
        "hex": "#18181B"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png",
    "secondaryImage": "/assets/aistudio/Futuristic_Streetwear_Mannequin_Display_99f03559.png",
    "gallery": [
      "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png",
      "/assets/aistudio/Futuristic_Streetwear_Mannequin_Display_99f03559.png"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 29,
    "description": "Minimalist underground club editorial long-sleeve tee featuring a crisp lilac-and-white halftone screen print at the chest and sleeve typography.",
    "editorialNote": "Clean graphic focal print for late-night city rotation.",
    "specs": {
      "fabricOrMaterial": "100% Combed Ring-Spun Cotton (260 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Machine wash cold. Tumble dry low.",
      "fitOrDimensions": "Relaxed fit with classic ribbed crew neck."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 19,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-014",
    "sku": "CF-26-TEE-14",
    "name": "CODFIT Crimson & Noir Contrast-Stitch Graphic Tee",
    "subtitle": "Jet black heavyweight crewneck with white contrast seams & crimson typography",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "Signature",
    "priceINR": 2799,
    "discountPriceINR": 1999,
    "colors": [
      {
        "name": "Obsidian Black / Crimson & White",
        "hex": "#09090B"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Dirt_Theory_Streetwear_Display_885385ff.png",
    "secondaryImage": "/assets/aistudio/Edgy_Tarot_Graphic_Store_Mannequin_f2d92f83.png",
    "gallery": [
      "/assets/aistudio/Dirt_Theory_Streetwear_Display_885385ff.png",
      "/assets/aistudio/Edgy_Tarot_Graphic_Store_Mannequin_f2d92f83.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 25,
    "description": "Monochrome black heavyweight long-sleeve highlighted by precision white overlock stitching, calligraphic sleeve flourishes, and a high-contrast crimson-and-white crest.",
    "editorialNote": "Signature contrast-seam construction.",
    "specs": {
      "fabricOrMaterial": "100% Heavyweight Jersey Cotton (340 GSM)",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Wash cold inside-out.",
      "fitOrDimensions": "Dropped shoulder boxy fit."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 20,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-015",
    "sku": "CF-26-TEE-15",
    "name": "CODFIT Deep Navy Eyelet Collar \"3021\" Graphic Tee",
    "subtitle": "Midnight navy contrast-stitch crew with studded white rib collar & crimson print",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "New Arrivals",
    "priceINR": 2899,
    "discountPriceINR": 2099,
    "colors": [
      {
        "name": "Midnight Navy / White Rib & Grommets",
        "hex": "#172554"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Navy_Love_Rage_Graphic_Shirt_b227c3e2.png",
    "secondaryImage": "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png",
    "gallery": [
      "/assets/aistudio/Navy_Love_Rage_Graphic_Shirt_b227c3e2.png",
      "/assets/aistudio/Burgundy_Cult_Studios_Streetwear_Display_81d658cb.png"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 18,
    "description": "Deep navy heavyweight crewneck topped with a stark white eyelet-grommet mock collar, matching cuff hardware, and bold crimson/white typographic print.",
    "editorialNote": "Layered hardware collar design without extra bulk.",
    "specs": {
      "fabricOrMaterial": "100% Heavyweight French Terry (360 GSM) · Metal Grommets",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Hand wash cold inside-out; dry flat.",
      "fitOrDimensions": "Relaxed street proportions."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 21,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-cl-016",
    "sku": "CF-26-TEE-16",
    "name": "CODFIT Heather Grey & Contrast Sleeve Gothic Tee",
    "subtitle": "Two-tone ash grey torso & printed jet black raglan sleeves with high-density puff crest",
    "department": "Clothing",
    "category": "T-Shirts",
    "collection": "Atelier Limited",
    "priceINR": 2999,
    "discountPriceINR": 2199,
    "colors": [
      {
        "name": "Heather Ash / Jet Black Contrast Sleeves",
        "hex": "#D4D4D8"
      }
    ],
    "sizes": [
      "S / 38",
      "M / 40",
      "L / 42",
      "XL / 44"
    ],
    "primaryImage": "/assets/aistudio/Trapstar_Gothic_Streetwear_Display_4525d019.png",
    "secondaryImage": "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png",
    "gallery": [
      "/assets/aistudio/Trapstar_Gothic_Streetwear_Display_4525d019.png",
      "/assets/aistudio/Rave_Streetwear_Mannequin_in_Modern_Store_02228728.png"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 16,
    "description": "Ash heather grey heavyweight body panelled with high-contrast black graphic sleeves, ribbed monochrome neckline, and embossed puff-ink architectural crest.",
    "editorialNote": "Two-tone monochrome statement tee.",
    "specs": {
      "fabricOrMaterial": "100% Combed Heavy Jersey (320 GSM) · High-Density Puff Ink",
      "origin": "CODFIT Streetwear Division",
      "careInstructions": "Wash cold inside-out. Do not tumble dry.",
      "fitOrDimensions": "Boxy cut with contrast panelled sleeves."
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 22,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-006",
    "sku": "CF-26-JWL-06",
    "name": "CODFIT Floral-Bale Pavé Crystal Cross Snake Chain",
    "subtitle": "Anti-tarnish silver snake chain with sculpted black floral bale & crystal-pavé cross",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Atelier Limited",
    "priceINR": 1799,
    "discountPriceINR": 1299,
    "colors": [
      {
        "name": "Silver / Oxidized Black Bale & Pavé CZ",
        "hex": "#D4D4D8"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/900730908_18108775445271782_165041466152192755_n._d7fe741d.jpg",
    "secondaryImage": "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg",
    "gallery": [
      "/assets/aistudio/900730908_18108775445271782_165041466152192755_n._d7fe741d.jpg",
      "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg",
      "/assets/aistudio/905677095_18108775217271782_1321411056158957936_n._b4a94b55.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 22,
    "description": "High-polish 316L stainless steel snake chain suspended from an oxidized dark floral bale with a flared gothic cross micro-set in brilliant clear cubic zirconia stones.",
    "editorialNote": "Lead pendant piece from the @codfit._ Jewellery Drop.",
    "specs": {
      "fabricOrMaterial": "316L Surgical Stainless Steel · Rhodium Plated · Micro-Pavé CZ",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Wipe with dry chamois; waterproof & sweat-resistant.",
      "fitOrDimensions": "1.5mm Snake Chain · 24mm Cross Drop · Lobster Clasp",
      "movementOrHardware": "Custom Dark Floral Articulated Bale"
    },
    "reviews": [
      {
        "id": "rev-ajmal-2",
        "author": "Ajmal",
        "roleOrCity": "Guruvayoor · CODFIT Client",
        "rating": 5,
        "date": "04 Dec 2026",
        "title": "Solid 316L steel hardware",
        "comment": "Heavy anti-tarnish 316L snake chain and crisp pavé cross detailing. Daily staple in Guruvayoor.",
        "verifiedPurchase": true
      }
    ],
    "is3DShowcaseAvailable": false,
    "displayOrder": 23,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-009",
    "sku": "CF-26-JWL-09",
    "name": "CODFIT Matte Obsidian Beaded Double-Strand Cross Chain",
    "subtitle": "PVD black double-strand beaded cable chain with all-black gothic cross pendant",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "New Arrivals",
    "priceINR": 1899,
    "discountPriceINR": 1399,
    "colors": [
      {
        "name": "Matte Gunmetal Black / Black Crystal",
        "hex": "#111111"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/906651781_18108775502271782_1461802884878881280_n._6fcfe337.jpg",
    "secondaryImage": "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg",
    "gallery": [
      "/assets/aistudio/906651781_18108775502271782_1461802884878881280_n._6fcfe337.jpg",
      "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 19,
    "description": "Vacuum-plated matte obsidian steel double-strand beaded station chain anchored by a sculpted black chrome gothic cross with a dark central crystal stone.",
    "editorialNote": "Stealth tonal layering piece worn over black tees and shirts.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Matte Black PVD Vacuum Plating",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Wipe with microfiber pouch; fade-proof PVD coating.",
      "fitOrDimensions": "Twin Layered Strand · 26mm Flared Cross Pendant",
      "movementOrHardware": "Dual Station Beaded Link Construction"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 24,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-010",
    "sku": "CF-26-JWL-10",
    "name": "CODFIT Emerald Enamel 4-Point Star Snake Chain",
    "subtitle": "Flat herringbone-snake chain with sculptural sage-emerald star pendant & CZ accents",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Signature",
    "priceINR": 1799,
    "discountPriceINR": 1299,
    "colors": [
      {
        "name": "Polished Silver / Sage-Emerald Enamel",
        "hex": "#4D7C5B"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/905618727_18108775124271782_7301749536669928319_n._7d61dc8a.jpg",
    "secondaryImage": "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg",
    "gallery": [
      "/assets/aistudio/905618727_18108775124271782_7301749536669928319_n._7d61dc8a.jpg",
      "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 24,
    "description": "Liquid-metal sculpted four-point Y2K star charm hand-inlaid with translucent sage-emerald marble enamel and twin flush-set cubic zirconia sparks on a high-shine flat snake chain.",
    "editorialNote": "Distinctive emerald color accent from @codfit._ drop.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Translucent Emerald Enamel · Cubic Zirconia",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Anti-tarnish & sweatproof; wipe gently after wear.",
      "fitOrDimensions": "2.0mm Flat Snake Chain · 22mm 4-Point Star Charm",
      "movementOrHardware": "Articulated Open Jump-Ring Bale"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 25,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-011",
    "sku": "CF-26-JWL-11",
    "name": "CODFIT Mother-of-Pearl Medallion Snake Chain",
    "subtitle": "Minimalist circular bezel pendant inlaid with iridescent white mother-of-pearl",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Best Sellers",
    "priceINR": 1699,
    "discountPriceINR": 1199,
    "colors": [
      {
        "name": "Polished Silver / White Mother-of-Pearl",
        "hex": "#F3F4F6"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n._80a9e13e.jpg",
    "secondaryImage": "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n.__1__80a9e13e.jpg",
    "gallery": [
      "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n._80a9e13e.jpg",
      "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n.__1__80a9e13e.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 27,
    "description": "Clean architectural disc bezel in mirror-polished stainless steel cradling a natural iridescent white mother-of-pearl cabochon stone on a supple flat snake chain.",
    "editorialNote": "Versatile everyday coin necklace built for open-collar plaid shirts.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Natural White Mother-of-Pearl Inlay",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Wipe with dry cloth; avoid harsh abrasive cleaners.",
      "fitOrDimensions": "1.8mm Flat Snake Chain · 16mm Medallion Bezel",
      "movementOrHardware": "Machined Mirror Step Bezel"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 26,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-012",
    "sku": "CF-26-JWL-12",
    "name": "CODFIT Twisted Rope Halo & Marquise Crystal Chain",
    "subtitle": "Fine cable chain with twisted rope circle halo & marquise crystal arc",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "New Arrivals",
    "priceINR": 1699,
    "discountPriceINR": 1249,
    "colors": [
      {
        "name": "Rhodium Silver / Clear Marquise CZ",
        "hex": "#E4E4E7"
      }
    ],
    "sizes": [
      "45 cm (18\") Chain",
      "50 cm (20\") Chain"
    ],
    "primaryImage": "/assets/aistudio/902450891_18108775172271782_7727505226125492897_n._f03275c6.jpg",
    "secondaryImage": "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n._80a9e13e.jpg",
    "gallery": [
      "/assets/aistudio/902450891_18108775172271782_7727505226125492897_n._f03275c6.jpg",
      "/assets/aistudio/893578792_18108775148271782_2868649014388123805_n._80a9e13e.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 20,
    "description": "Delicate diamond-cut silver cable chain carrying a textured rope-twist ring pendant accented with five marquise-cut crystal stones and a pavé-set bale.",
    "editorialNote": "Refined understated light-catcher for layering.",
    "specs": {
      "fabricOrMaterial": "Rhodium-Plated Brass & 316L Steel Chain · AAA Grade CZ",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Store flat in soft pouch; keep dry when possible.",
      "fitOrDimensions": "1.2mm Cable Link Chain · 18mm Open Halo Ring",
      "movementOrHardware": "Pavé-Inlaid Integrated Bail"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 27,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-013",
    "sku": "CF-26-JWL-13",
    "name": "CODFIT Crimson Ruby Cabochon Gothic Cross Chain",
    "subtitle": "Silver flat snake chain with gothic cross inlaid with 5 crimson ruby stones",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Atelier Limited",
    "priceINR": 1849,
    "discountPriceINR": 1349,
    "colors": [
      {
        "name": "Silver / Crimson Ruby Stone",
        "hex": "#991B1B"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/905677095_18108775217271782_1321411056158957936_n._b4a94b55.jpg",
    "secondaryImage": "/assets/aistudio/900730908_18108775445271782_165041466152192755_n._d7fe741d.jpg",
    "gallery": [
      "/assets/aistudio/905677095_18108775217271782_1321411056158957936_n._b4a94b55.jpg",
      "/assets/aistudio/900730908_18108775445271782_165041466152192755_n._d7fe741d.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 18,
    "description": "Classic flared cross pendant set with five deep crimson ruby-red faceted stones and mirror-beveled silver borders suspended from a flat high-shine snake chain.",
    "editorialNote": "Bold crimson statement piece that pops cleanly against charcoal knitwear.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Faceted Synthetic Ruby Zirconia",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Waterproof & tarnish-free; buff with soft cotton cloth.",
      "fitOrDimensions": "2.0mm Flat Snake Chain · 22mm Tapered Cross",
      "movementOrHardware": "Mirror-Polished Tapered Paddle Bale"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 28,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-014",
    "sku": "CF-26-JWL-14",
    "name": "CODFIT Black Onyx Fleur-de-Lis Cross Snake Chain",
    "subtitle": "Mirror steel snake chain with elongated gothic cross & 6 black onyx stones",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Signature",
    "priceINR": 1849,
    "discountPriceINR": 1349,
    "colors": [
      {
        "name": "Polished Silver / Black Onyx",
        "hex": "#27272A"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg",
    "secondaryImage": "/assets/aistudio/906651781_18108775502271782_1461802884878881280_n._6fcfe337.jpg",
    "gallery": [
      "/assets/aistudio/905659819_18108775418271782_4389895895522961008_n._6b14ba74.jpg",
      "/assets/aistudio/906651781_18108775502271782_1461802884878881280_n._6fcfe337.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": true,
    "stock": 21,
    "description": "Elongated gothic fleur-de-lis cross detailed with claw-prong points and six glossy jet-black onyx-cut stones paired with a fluid silver snake chain.",
    "editorialNote": "Sharp architectural silhouette built for monochrome streetwear.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Glossy Black Onyx Stones",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Tarnish-resistant 316L steel; wipe dry after swimming.",
      "fitOrDimensions": "1.8mm Snake Chain · 28mm Elongated Gothic Cross",
      "movementOrHardware": "Sculpted Split-V Gothic Bale"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 29,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-015",
    "sku": "CF-26-JWL-15",
    "name": "CODFIT Oxidized Rose-Vine Gothic Cross Snake Chain",
    "subtitle": "Silver snake chain with oxidized silver rose-wrapped cross silhouette",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "New Arrivals",
    "priceINR": 1799,
    "discountPriceINR": 1299,
    "colors": [
      {
        "name": "Oxidized Sterling Tone Silver",
        "hex": "#71717A"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/906895671_18108775472271782_1455072078129807175_n._ae6854b3.jpg",
    "secondaryImage": "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg",
    "gallery": [
      "/assets/aistudio/906895671_18108775472271782_1455072078129807175_n._ae6854b3.jpg",
      "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 23,
    "description": "High-relief sculpted cross entangled with a blooming oxidized rose and thorny botanical vine carving in antique-finished 316L stainless steel.",
    "editorialNote": "Textured vintage metalwork silhouette.",
    "specs": {
      "fabricOrMaterial": "316L Stainless Steel · Antique Oxidized Recess Finish",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Wipe lightly; avoid silver dip liquids to preserve patina.",
      "fitOrDimensions": "1.8mm Snake Chain · 24mm Relief Cross",
      "movementOrHardware": "Wide Brushed Triangle Bale"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 30,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  },
  {
    "id": "cf-ac-016",
    "sku": "CF-26-JWL-16",
    "name": "CODFIT Solitaire Dagger Cross Snake Chain",
    "subtitle": "Architectural beveled dagger-point cross with solitary center stone",
    "department": "Accessories",
    "category": "Jewellery",
    "collection": "Best Sellers",
    "priceINR": 1649,
    "discountPriceINR": 1199,
    "colors": [
      {
        "name": "Mirror Silver / Clear Center Crystal",
        "hex": "#D4D4D8"
      }
    ],
    "sizes": [
      "50 cm (20\") Chain",
      "55 cm (22\") Chain"
    ],
    "primaryImage": "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg",
    "secondaryImage": "/assets/aistudio/905618727_18108775124271782_7301749536669928319_n._7d61dc8a.jpg",
    "gallery": [
      "/assets/aistudio/907464859_18108775484271782_1808802736158847574_n._90160936.jpg",
      "/assets/aistudio/905618727_18108775124271782_7301749536669928319_n._7d61dc8a.jpg"
    ],
    "isNewArrival": true,
    "isFeatured": false,
    "stock": 26,
    "description": "Minimalist faceted dagger-blade cross with recessed borders, sharp bevel lines, and a single crisp solitaire stone set at the intersection.",
    "editorialNote": "Clean geometric metal staple for daily rotation.",
    "specs": {
      "fabricOrMaterial": "316L Surgical Stainless Steel · Center Clear Cubic Zirconia",
      "origin": "CODFIT Metalwork Studio",
      "careInstructions": "Daily waterproof stainless construction.",
      "fitOrDimensions": "1.8mm Flat Snake Chain · 22mm Dagger Cross",
      "movementOrHardware": "Oversized Architectural O-Ring Bale"
    },
    "reviews": [],
    "is3DShowcaseAvailable": false,
    "displayOrder": 31,
    "visible": true,
    "status": "published",
    "updatedAt": "2026-12-07T08:47:27.808Z"
  }
];

export const INITIAL_CAMPAIGNS: CmsCampaign[] = [
  {
    id: "camp-01",
    title: "CODFIT CONTEMPORARY MENSWEAR",
    eyebrow: "FW/2026 NEW COLLECTION",
    description:
      "Transit Series Drop 01 — signature shirts, graphic tees, Italian-cut eyewear, and 316L steel hardware.",
    bannerImage: "/assets/aistudio/image_d4d493e7.png",
    ctaText: "EXPLORE DROP 01",
    targetSection: "shirts-tees-drop-section",
    displayOrder: 1,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
];

export const INITIAL_COLLECTIONS: CmsCollection[] = [
  {
    id: "col-shirts-tees",
    name: "SHIRTS & TEES DROP.",
    eyebrow: "CODFIT APPAREL ARCHIVE · @codfit._",
    description:
      "Star-splatter woven button-down shirts and heavyweight boutique graphic long-sleeve tees in true garment color — from boxy washed jerseys to tailored heritage checks.",
    coverImage: CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
    images: [
      CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
      CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
      CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
    ],
    departmentLink: "Clothing",
    displayOrder: 1,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "col-sunglasses",
    name: "SUNGLASSES DROP.",
    eyebrow: "CODFIT EYEWEAR ARCHIVE · @codfit._",
    description:
      "Italian-cut RB0502S 48□23-142 acetate in polarized & translucent crystal colorways alongside our flagship Y2K wraparound speed shields — captured in true finish.",
    coverImage: CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
    images: [
      CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
      CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized,
      CODFIT_SUNGLASSES_IMAGES.emeraldCrystal,
    ],
    departmentLink: "Sunglasses",
    displayOrder: 2,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "col-accessories",
    name: "ACCESSORIES DROP.",
    eyebrow: "CODFIT 316L STEEL CHAINS & PENDANTS · @codfit._",
    description:
      "Anti-tarnish 316L steel snake chains, Pavé & Ruby Gothic Crosses, Emerald 4-Point Stars, and Mother-of-Pearl medallions.",
    coverImage: CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
    images: [
      CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
      CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
      CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
    ],
    departmentLink: "Accessories",
    displayOrder: 3,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
];

export const INITIAL_LOOKBOOK: CmsLookbookEntry[] = [
  {
    id: "lb-01",
    title: "CODFIT Heritage Check & Star Plaid Shirts",
    description:
      "Brushed yarn-dyed flannel and star-splatter plaid shirts in urban transit rotation.",
    tag: "SHIRTING ARCHIVE",
    images: [
      CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
      CODFIT_SHIRTS_TEES_IMAGES.espressoStarPlaid,
      CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
    ],
    linkedProductId: "cf-cl-008",
    displayOrder: 1,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "lb-02",
    title: "CODFIT Graphic Long-Sleeve Streetwear Archive",
    description:
      "Heavyweight 420 GSM acid-wash and motorsport graphic jerseys with grommet detailing.",
    tag: "GRAPHIC TEES",
    images: [
      CODFIT_SHIRTS_TEES_IMAGES.firstTailor888Tee,
      CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
      CODFIT_SHIRTS_TEES_IMAGES.burgundyCultTee,
    ],
    linkedProductId: "cf-cl-010",
    displayOrder: 2,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "lb-03",
    title: "CODFIT RB0502S Polarized & Velocity Y2K Speed Shields",
    description:
      "Italian-cut polarized acetate eyewear alongside curved iridescent UV400 shields.",
    tag: "EYEWEAR DROP",
    images: [
      CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
      CODFIT_SUNGLASSES_IMAGES.yellowNightPolarized,
      CODFIT_SUNGLASSES_IMAGES.emeraldCrystal,
    ],
    linkedProductId: "cf-sg-005",
    displayOrder: 3,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "lb-04",
    title: "CODFIT Contrast-Stitch & Box Graphic Tees",
    description:
      "Drop-shoulder contrast flatlock knitwear engineered for layered city silhouettes.",
    tag: "NIGHT ROTATION",
    images: [
      CODFIT_SHIRTS_TEES_IMAGES.dirtTheoryBlackTee,
      CODFIT_SHIRTS_TEES_IMAGES.raveLilacTee,
      CODFIT_SHIRTS_TEES_IMAGES.navyLoveRageTee,
    ],
    linkedProductId: "cf-cl-014",
    displayOrder: 4,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
  {
    id: "lb-05",
    title: "CODFIT 316L Chains & Gothic Pendant Hardware",
    description:
      "Anti-tarnish 316L stainless snake chains topped with pavé & emerald sculpted pendants.",
    tag: "316L HARDWARE",
    images: [
      CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
      CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
      CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
    ],
    linkedProductId: "cf-ac-006",
    displayOrder: 5,
    visible: true,
    status: "published",
    updatedAt: "2026-12-07T08:47:27.808Z",
  },
];

export const INITIAL_ABOUT: CmsAbout = {
  id: "about-main",
  eyebrow: "BRAND STORY · @codfit._",
  heading: "STYLE IS MORE THAN WHAT YOU WEAR.",
  paragraphs: [
    "Made for the streets, built for everyday expression.",
    "At CODFIT, we bring together modern streetwear, relaxed silhouettes and bold designs. From oversized graphic tees to statement shirts and baggy denim, every fit is made to express your individuality.",
  ],
  metaItems: [
    { label: "STYLE", value: "Street Culture" },
    { label: "FIT", value: "Relaxed & Oversized" },
    { label: "COLLECTION", value: "Tees + Shirts + Denim" },
  ],
  ctaText: "INSPECT LOOK",
  caption: "LOOKBOOK — CODFIT STREET ARCHIVE & RB0502S POLARIZED (@codfit._)",
  images: [
    {
      id: "abt-img-1",
      url: "/assets/aistudio/image_8c051f5c.png",
      caption: "CODFIT Streetwear Lookbook",
      displayOrder: 1,
    },
    {
      id: "abt-img-2",
      url: CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized,
      caption: "CODFIT RB0502S Jet Black Polarized Sunglasses",
      displayOrder: 2,
    },
  ],
  status: "published",
  updatedAt: "2026-12-07T08:47:27.808Z",
};

