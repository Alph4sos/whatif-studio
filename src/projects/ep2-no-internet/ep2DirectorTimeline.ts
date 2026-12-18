import { CaptionCue, Ep2SceneSegment } from "./ep2TimelineTypes";

export const EP2_TOTAL_DURATION_SEC = 479.96;
export const EP2_TOTAL_FRAMES = 14399;

export const EP2_ACT_SPLITS = {
  act1Start: 0.0, act1End: 101.74,
  act2aStart: 101.74, act2aEnd: 228.4,
  act2bStart: 228.4, act2bEnd: 363.18,
  act34Start: 363.18, act34End: 479.96,
};

export const EP2_SCENES: Ep2SceneSegment[] = [
  {
    "id": "act1a_bedroom_blackout",
    "title": "Cold Open & Act 1A: 7:02 AM Blackout",
    "startSec": 0.0,
    "endSec": 43.94,
    "set": "setA",
    "mood": "dark_coldopen",
    "chapterTitle": "7:02 AM \u2014 GLOBAL OUTAGE",
    "chapterDuration": 3.4,
    "cameraPath": [
      {
        "t": 0.0,
        "pos": [
          -0.35,
          1.56,
          1.05
        ],
        "look": [
          -0.55,
          1.44,
          -0.35
        ],
        "fov": 36,
        "aperture": 0.0028,
        "maxblur": 0.014
      },
      {
        "t": 10.74,
        "pos": [
          -0.3,
          1.54,
          1.25
        ],
        "look": [
          -0.55,
          1.44,
          -0.35
        ],
        "fov": 38,
        "aperture": 0.0026,
        "maxblur": 0.013
      },
      {
        "t": 13.940000000000001,
        "pos": [
          0.45,
          2.15,
          3.65
        ],
        "look": [
          -0.1,
          1.35,
          -1.6
        ],
        "fov": 46,
        "aperture": 0.0005,
        "maxblur": 0.005
      },
      {
        "t": 21.88,
        "pos": [
          -0.75,
          1.52,
          -0.25
        ],
        "look": [
          0.95,
          1.12,
          -2.85
        ],
        "fov": 40,
        "aperture": 0.0018,
        "maxblur": 0.01
      },
      {
        "t": 37.94,
        "pos": [
          0.65,
          2.25,
          3.95
        ],
        "look": [
          -0.45,
          1.45,
          -1.2
        ],
        "fov": 46,
        "aperture": 0.0006,
        "maxblur": 0.005
      },
      {
        "t": 43.94,
        "pos": [
          -0.25,
          1.85,
          0.45
        ],
        "look": [
          0.0,
          2.05,
          -4.5
        ],
        "fov": 44,
        "aperture": 0.0008,
        "maxblur": 0.006
      }
    ],
    "heroCues": [
      {
        "t": 0.0,
        "pos": [
          -0.55,
          0.0,
          -0.35
        ],
        "rotY": 0.18,
        "pose": "phone_glow",
        "expr": "neutral",
        "vfx": "none",
        "talk": false
      },
      {
        "t": 10.74,
        "pos": [
          -0.55,
          0.0,
          -0.35
        ],
        "rotY": 0.18,
        "pose": "phone_glow",
        "expr": "shocked",
        "vfx": "wifi_shatter",
        "talk": false
      },
      {
        "t": 21.88,
        "pos": [
          0.35,
          0.0,
          -1.55
        ],
        "rotY": 0.45,
        "pose": "phone_glow",
        "expr": "panicked",
        "vfx": "wifi_shatter",
        "talk": false
      },
      {
        "t": 29.88,
        "pos": [
          -0.25,
          0.0,
          -0.75
        ],
        "rotY": 0.1,
        "pose": "waving_taxi",
        "expr": "panicked",
        "vfx": "none",
        "talk": false
      }
    ]
  },
  {
    "id": "act1b_street_chaos",
    "title": "Act 1B: Downtown Chaos, Cash Only & ATM Collapse",
    "startSec": 43.94,
    "endSec": 101.74,
    "set": "setB",
    "mood": "chaos_overcast",
    "chapterTitle": "HOUR 2 \u2014 TOTAL CHAOS",
    "chapterDuration": 3.0,
    "cameraPath": [
      {
        "t": 43.94,
        "pos": [
          0.5,
          4.2,
          16.2
        ],
        "look": [
          0.0,
          2.4,
          -6.5
        ],
        "fov": 48,
        "aperture": 0.0002,
        "maxblur": 0.002
      },
      {
        "t": 58.9,
        "pos": [
          -6.5,
          2.4,
          6.2
        ],
        "look": [
          -9.2,
          1.8,
          -6.5
        ],
        "fov": 46,
        "aperture": 0.0005,
        "maxblur": 0.004
      },
      {
        "t": 61.9,
        "pos": [
          -8.6,
          1.75,
          -0.2
        ],
        "look": [
          -10.0,
          1.65,
          -6.2
        ],
        "fov": 40,
        "aperture": 0.0014,
        "maxblur": 0.008
      },
      {
        "t": 75.34,
        "pos": [
          -1.2,
          2.15,
          1.8
        ],
        "look": [
          -1.6,
          2.05,
          -6.2
        ],
        "fov": 42,
        "aperture": 0.0012,
        "maxblur": 0.008
      },
      {
        "t": 93.74,
        "pos": [
          -10.5,
          8.2,
          15.0
        ],
        "look": [
          0.5,
          2.2,
          -5.5
        ],
        "fov": 46,
        "aperture": 0.0002,
        "maxblur": 0.002
      },
      {
        "t": 101.74,
        "pos": [
          -12.5,
          9.6,
          16.5
        ],
        "look": [
          0.8,
          2.4,
          -5.5
        ],
        "fov": 46,
        "aperture": 0.0002,
        "maxblur": 0.002
      }
    ],
    "heroCues": [
      {
        "t": 43.94,
        "pos": [
          -3.8,
          0.18,
          -3.4
        ],
        "rotY": 0.25,
        "pose": "phone_glow",
        "expr": "shocked",
        "vfx": "wifi_shatter"
      },
      {
        "t": 59.9,
        "pos": [
          -8.6,
          0.18,
          -4.6
        ],
        "rotY": -0.45,
        "pose": "shrug",
        "expr": "panicked",
        "vfx": "none"
      },
      {
        "t": 75.34,
        "pos": [
          -0.25,
          0.18,
          -4.6
        ],
        "rotY": 0.15,
        "pose": "phone_glow",
        "expr": "worried",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2a_morning_routine",
    "title": "Act 2A: 1 Month Later \u2014 Morning Without Internet",
    "startSec": 101.74,
    "endSec": 175.18,
    "set": "setA",
    "mood": "morning_day",
    "chapterTitle": "1 MONTH LATER \u2014 DAILY LIFE",
    "chapterDuration": 3.4,
    "fadeInSec": 0.8,
    "cameraPath": [
      {
        "t": 101.74,
        "pos": [
          0.4,
          2.45,
          4.7
        ],
        "look": [
          -0.2,
          1.25,
          -1.5
        ],
        "fov": 46,
        "aperture": 0.0004,
        "maxblur": 0.004
      },
      {
        "t": 113.74,
        "pos": [
          -0.35,
          1.82,
          0.55
        ],
        "look": [
          0.0,
          1.95,
          -4.2
        ],
        "fov": 42,
        "aperture": 0.0012,
        "maxblur": 0.008
      },
      {
        "t": 125.24,
        "pos": [
          0.65,
          1.65,
          1.65
        ],
        "look": [
          2.8,
          1.38,
          0.45
        ],
        "fov": 40,
        "aperture": 0.0018,
        "maxblur": 0.01
      },
      {
        "t": 140.58,
        "pos": [
          1.15,
          1.55,
          1.15
        ],
        "look": [
          3.4,
          1.22,
          0.15
        ],
        "fov": 38,
        "aperture": 0.002,
        "maxblur": 0.011
      },
      {
        "t": 163.4,
        "pos": [
          0.85,
          1.95,
          -0.35
        ],
        "look": [
          4.05,
          2.02,
          -1.65
        ],
        "fov": 40,
        "aperture": 0.0015,
        "maxblur": 0.009
      },
      {
        "t": 175.18,
        "pos": [
          0.45,
          2.25,
          3.8
        ],
        "look": [
          1.2,
          1.55,
          -1.2
        ],
        "fov": 44,
        "aperture": 0.0006,
        "maxblur": 0.005
      }
    ],
    "heroCues": [
      {
        "t": 101.74,
        "pos": [
          -0.65,
          0.0,
          -0.55
        ],
        "rotY": 0.15,
        "pose": "idle",
        "expr": "neutral",
        "vfx": "none"
      },
      {
        "t": 111.74,
        "pos": [
          -0.25,
          0.0,
          -2.15
        ],
        "rotY": 3.05,
        "pose": "shrug",
        "expr": "thinking",
        "vfx": "none"
      },
      {
        "t": 125.24,
        "pos": [
          2.15,
          0.0,
          0.55
        ],
        "rotY": 1.35,
        "pose": "reading_book",
        "expr": "exhausted",
        "vfx": "none"
      },
      {
        "t": 140.58,
        "pos": [
          2.25,
          0.0,
          0.15
        ],
        "rotY": 1.45,
        "pose": "shrug",
        "expr": "shocked",
        "vfx": "youtube_x"
      },
      {
        "t": 163.4,
        "pos": [
          2.65,
          0.0,
          -1.35
        ],
        "rotY": 1.45,
        "pose": "idle",
        "expr": "worried",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2b_bus_money_trip",
    "title": "Act 2B: Sending $50 Cash & 90-Minute Bus Ride",
    "startSec": 175.18,
    "endSec": 228.4,
    "set": "setC",
    "mood": "sunny_day",
    "chapterTitle": "SENDING $50 WITHOUT BANK APPS",
    "chapterDuration": 3.0,
    "cameraPath": [
      {
        "t": 175.18,
        "pos": [
          -3.6,
          1.75,
          -0.8
        ],
        "look": [
          -4.4,
          1.48,
          -5.4
        ],
        "fov": 42,
        "aperture": 0.0014,
        "maxblur": 0.009
      },
      {
        "t": 206.8,
        "pos": [
          -6.5,
          2.45,
          6.2
        ],
        "look": [
          -1.2,
          1.65,
          -1.5
        ],
        "fov": 46,
        "aperture": 0.0005,
        "maxblur": 0.004
      },
      {
        "t": 208.8,
        "pos": [
          0.0,
          1.88,
          3.85
        ],
        "look": [
          0.0,
          1.55,
          -2.5
        ],
        "fov": 48,
        "aperture": 0.001,
        "maxblur": 0.007
      },
      {
        "t": 220.8,
        "pos": [
          -0.75,
          1.82,
          1.35
        ],
        "look": [
          0.35,
          1.62,
          -0.35
        ],
        "fov": 40,
        "aperture": 0.002,
        "maxblur": 0.011
      },
      {
        "t": 228.4,
        "pos": [
          0.25,
          1.92,
          3.65
        ],
        "look": [
          0.0,
          1.55,
          -3.5
        ],
        "fov": 48,
        "aperture": 0.0008,
        "maxblur": 0.006
      }
    ],
    "heroCues": [
      {
        "t": 175.18,
        "pos": [
          -4.4,
          0.0,
          -4.9
        ],
        "rotY": 0.25,
        "pose": "cash_envelope",
        "expr": "thinking",
        "vfx": "cash_thought"
      },
      {
        "t": 208.8,
        "pos": [
          0.08,
          0.0,
          -0.25
        ],
        "rotY": 0.55,
        "pose": "cash_envelope",
        "expr": "exhausted",
        "vfx": "none"
      },
      {
        "t": 224.8,
        "pos": [
          0.08,
          0.0,
          -0.25
        ],
        "rotY": 0.35,
        "pose": "cash_envelope",
        "expr": "neutral",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2c_maps_and_mailbox",
    "title": "Act 2C: Giant Paper Maps, Knocking Doors & 4-Day Letters",
    "startSec": 228.4,
    "endSec": 278.5,
    "set": "setB",
    "mood": "sunny_day",
    "cameraPath": [
      {
        "t": 228.4,
        "pos": [
          1.8,
          1.85,
          3.2
        ],
        "look": [
          3.6,
          1.48,
          -3.8
        ],
        "fov": 42,
        "aperture": 0.0014,
        "maxblur": 0.009
      },
      {
        "t": 249.08,
        "pos": [
          4.2,
          1.75,
          1.4
        ],
        "look": [
          5.2,
          1.65,
          -5.6
        ],
        "fov": 40,
        "aperture": 0.0018,
        "maxblur": 0.01
      },
      {
        "t": 263.08000000000004,
        "pos": [
          1.6,
          1.62,
          0.85
        ],
        "look": [
          3.0,
          1.32,
          -2.55
        ],
        "fov": 38,
        "aperture": 0.002,
        "maxblur": 0.011
      },
      {
        "t": 278.5,
        "pos": [
          3.8,
          2.55,
          6.2
        ],
        "look": [
          4.5,
          1.65,
          -4.5
        ],
        "fov": 46,
        "aperture": 0.0005,
        "maxblur": 0.004
      }
    ],
    "heroCues": [
      {
        "t": 228.4,
        "pos": [
          3.5,
          0.18,
          -3.8
        ],
        "rotY": 0.25,
        "pose": "shrug",
        "expr": "panicked",
        "vfx": "gps_lost"
      },
      {
        "t": 249.08,
        "pos": [
          5.35,
          0.54,
          -5.4
        ],
        "rotY": 3.05,
        "pose": "waving_taxi",
        "expr": "exhausted",
        "vfx": "none"
      },
      {
        "t": 261.08000000000004,
        "pos": [
          2.25,
          0.18,
          -2.6
        ],
        "rotY": 0.75,
        "pose": "cash_envelope",
        "expr": "smug",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2d_local_shop",
    "title": "Act 2D: Shopping Without Reviews",
    "startSec": 278.5,
    "endSec": 308.26,
    "set": "setF",
    "mood": "morning_day",
    "cameraPath": [
      {
        "t": 278.5,
        "pos": [
          0.0,
          2.45,
          5.2
        ],
        "look": [
          0.0,
          1.35,
          -1.8
        ],
        "fov": 48,
        "aperture": 0.0005,
        "maxblur": 0.004
      },
      {
        "t": 287.5,
        "pos": [
          0.95,
          1.68,
          1.75
        ],
        "look": [
          4.2,
          1.55,
          -0.45
        ],
        "fov": 44,
        "aperture": 0.0014,
        "maxblur": 0.008
      },
      {
        "t": 295.5,
        "pos": [
          0.35,
          1.55,
          0.85
        ],
        "look": [
          -0.15,
          1.38,
          -2.5
        ],
        "fov": 40,
        "aperture": 0.002,
        "maxblur": 0.011
      },
      {
        "t": 308.26,
        "pos": [
          -0.55,
          1.85,
          2.65
        ],
        "look": [
          -0.2,
          1.35,
          -2.2
        ],
        "fov": 44,
        "aperture": 0.0012,
        "maxblur": 0.008
      }
    ],
    "heroCues": [
      {
        "t": 278.5,
        "pos": [
          -0.55,
          0.0,
          -0.95
        ],
        "rotY": 2.9,
        "pose": "idle",
        "expr": "thinking",
        "vfx": "reviews_vanish"
      },
      {
        "t": 292.5,
        "pos": [
          -0.55,
          0.0,
          -0.95
        ],
        "rotY": 2.9,
        "pose": "shrug",
        "expr": "worried",
        "vfx": "reviews_vanish",
        "talk": true
      }
    ]
  },
  {
    "id": "act2e_office_library",
    "title": "Act 2E: Fax Machines, Filing Cabinets & Heavy Textbooks",
    "startSec": 308.26,
    "endSec": 327.74,
    "set": "setE",
    "mood": "morning_day",
    "cameraPath": [
      {
        "t": 308.26,
        "pos": [
          -0.6,
          1.72,
          2.4
        ],
        "look": [
          -2.5,
          1.28,
          -1.6
        ],
        "fov": 42,
        "aperture": 0.0014,
        "maxblur": 0.008
      },
      {
        "t": 319.26,
        "pos": [
          0.2,
          2.55,
          5.4
        ],
        "look": [
          0.0,
          1.35,
          -1.6
        ],
        "fov": 48,
        "aperture": 0.0005,
        "maxblur": 0.004
      },
      {
        "t": 327.74,
        "pos": [
          0.65,
          1.75,
          2.45
        ],
        "look": [
          2.45,
          1.35,
          -1.4
        ],
        "fov": 42,
        "aperture": 0.0016,
        "maxblur": 0.009
      }
    ],
    "heroCues": [
      {
        "t": 308.26,
        "pos": [
          -0.45,
          0.0,
          -0.55
        ],
        "rotY": -0.65,
        "pose": "shrug",
        "expr": "exhausted",
        "vfx": "none"
      },
      {
        "t": 320.26,
        "pos": [
          0.85,
          0.0,
          -0.55
        ],
        "rotY": 0.85,
        "pose": "reading_book",
        "expr": "worried",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2f_dvd_rental_night",
    "title": "Act 2F: Friday Night DVD Rental Store",
    "startSec": 327.74,
    "endSec": 338.12,
    "set": "setB",
    "mood": "evening_neon",
    "cameraPath": [
      {
        "t": 327.74,
        "pos": [
          8.6,
          2.6,
          5.2
        ],
        "look": [
          11.6,
          2.25,
          -6.5
        ],
        "fov": 46,
        "aperture": 0.0006,
        "maxblur": 0.005
      },
      {
        "t": 338.12,
        "pos": [
          11.3,
          1.95,
          0.2
        ],
        "look": [
          11.8,
          1.85,
          -6.4
        ],
        "fov": 40,
        "aperture": 0.0018,
        "maxblur": 0.01
      }
    ],
    "heroCues": [
      {
        "t": 327.74,
        "pos": [
          10.4,
          0.18,
          -4.4
        ],
        "rotY": 0.35,
        "pose": "walk",
        "expr": "happy",
        "vfx": "none"
      },
      {
        "t": 333.74,
        "pos": [
          11.4,
          0.18,
          -4.6
        ],
        "rotY": 2.95,
        "pose": "idle",
        "expr": "happy",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act2g_living_room_photos_debate",
    "title": "Act 2G: Printed Photos & The 2008 Movie Argument",
    "startSec": 338.12,
    "endSec": 363.18,
    "set": "setG",
    "mood": "warm_night",
    "cameraPath": [
      {
        "t": 338.12,
        "pos": [
          -0.45,
          1.55,
          1.85
        ],
        "look": [
          -2.2,
          1.02,
          -1.2
        ],
        "fov": 42,
        "aperture": 0.0016,
        "maxblur": 0.009
      },
      {
        "t": 344.52,
        "pos": [
          0.1,
          2.45,
          5.2
        ],
        "look": [
          0.4,
          1.25,
          -1.5
        ],
        "fov": 48,
        "aperture": 0.0005,
        "maxblur": 0.004
      },
      {
        "t": 348.02,
        "pos": [
          1.55,
          1.62,
          2.25
        ],
        "look": [
          2.25,
          1.28,
          -1.05
        ],
        "fov": 40,
        "aperture": 0.0022,
        "maxblur": 0.012
      },
      {
        "t": 363.18,
        "pos": [
          2.15,
          1.58,
          1.95
        ],
        "look": [
          1.85,
          1.32,
          -1.05
        ],
        "fov": 38,
        "aperture": 0.0024,
        "maxblur": 0.013
      }
    ],
    "heroCues": [
      {
        "t": 338.12,
        "pos": [
          -0.65,
          0.0,
          -0.95
        ],
        "rotY": -1.15,
        "pose": "reading_book",
        "expr": "happy",
        "vfx": "none"
      },
      {
        "t": 346.02,
        "pos": [
          1.15,
          0.0,
          -0.95
        ],
        "rotY": 1.35,
        "pose": "shrug",
        "expr": "glare",
        "vfx": "debate_2008",
        "talk": true
      }
    ]
  },
  {
    "id": "act3_year1_rooftop_peace",
    "title": "Act 3: One Year Later \u2014 More Alive Than Ever",
    "startSec": 363.18,
    "endSec": 413.84,
    "set": "setD",
    "mood": "starry_night",
    "chapterTitle": "1 YEAR LATER",
    "chapterDuration": 3.5,
    "fadeInSec": 0.9,
    "cameraPath": [
      {
        "t": 363.18,
        "pos": [
          7.8,
          5.2,
          7.2
        ],
        "look": [
          -1.2,
          0.9,
          -4.2
        ],
        "fov": 48,
        "aperture": 0.0004,
        "maxblur": 0.004
      },
      {
        "t": 381.18,
        "pos": [
          3.2,
          2.25,
          4.2
        ],
        "look": [
          -0.2,
          1.35,
          -2.2
        ],
        "fov": 44,
        "aperture": 0.0012,
        "maxblur": 0.008
      },
      {
        "t": 399.18,
        "pos": [
          1.45,
          1.58,
          -0.55
        ],
        "look": [
          0.0,
          1.42,
          -2.85
        ],
        "fov": 38,
        "aperture": 0.0028,
        "maxblur": 0.015
      },
      {
        "t": 413.84,
        "pos": [
          -1.85,
          1.75,
          1.45
        ],
        "look": [
          0.4,
          1.65,
          -5.5
        ],
        "fov": 42,
        "aperture": 0.0016,
        "maxblur": 0.01
      }
    ],
    "heroCues": [
      {
        "t": 363.18,
        "pos": [
          0.0,
          0.0,
          -2.85
        ],
        "rotY": 0.35,
        "pose": "idle",
        "expr": "relieved",
        "vfx": "none"
      },
      {
        "t": 389.18,
        "pos": [
          0.0,
          0.0,
          -2.85
        ],
        "rotY": 0.15,
        "pose": "idle",
        "expr": "happy",
        "vfx": "none"
      }
    ]
  },
  {
    "id": "act4_twist_ending",
    "title": "Act 4: Quiet Tuesday Night \u2014 The Internet Is Back?!",
    "startSec": 413.84,
    "endSec": 479.96,
    "set": "setA",
    "mood": "warm_night",
    "chapterTitle": "ONE QUIET TUESDAY NIGHT...",
    "chapterDuration": 3.0,
    "fadeInSec": 0.7,
    "cameraPath": [
      {
        "t": 413.84,
        "pos": [
          0.35,
          1.85,
          2.95
        ],
        "look": [
          -1.65,
          1.15,
          -0.85
        ],
        "fov": 44,
        "aperture": 0.0014,
        "maxblur": 0.009
      },
      {
        "t": 424.84,
        "pos": [
          -0.45,
          1.55,
          0.65
        ],
        "look": [
          0.95,
          1.12,
          -2.65
        ],
        "fov": 40,
        "aperture": 0.002,
        "maxblur": 0.011
      },
      {
        "t": 439.46,
        "pos": [
          0.45,
          1.75,
          2.45
        ],
        "look": [
          -0.35,
          1.42,
          -0.55
        ],
        "fov": 42,
        "aperture": 0.0018,
        "maxblur": 0.01
      },
      {
        "t": 458.54,
        "pos": [
          -0.15,
          1.54,
          0.95
        ],
        "look": [
          -0.35,
          1.46,
          -0.55
        ],
        "fov": 34,
        "aperture": 0.0032,
        "maxblur": 0.015
      },
      {
        "t": 479.96,
        "pos": [
          -0.12,
          1.54,
          0.78
        ],
        "look": [
          -0.35,
          1.46,
          -0.55
        ],
        "fov": 33,
        "aperture": 0.0034,
        "maxblur": 0.016
      }
    ],
    "heroCues": [
      {
        "t": 413.84,
        "pos": [
          -1.45,
          0.0,
          -0.55
        ],
        "rotY": 0.45,
        "pose": "reading_book",
        "expr": "relieved",
        "vfx": "none"
      },
      {
        "t": 425.84,
        "pos": [
          -0.35,
          0.0,
          -0.55
        ],
        "rotY": 0.25,
        "pose": "phone_glow",
        "expr": "shocked",
        "vfx": "none"
      },
      {
        "t": 439.46,
        "pos": [
          -0.35,
          0.0,
          -0.55
        ],
        "rotY": 0.15,
        "pose": "panic_burst",
        "expr": "panicked",
        "vfx": "notif_storm"
      },
      {
        "t": 458.54,
        "pos": [
          -0.35,
          0.0,
          -0.55
        ],
        "rotY": 0.1,
        "pose": "phone_glow",
        "expr": "smug",
        "vfx": "gold_question",
        "talk": true
      }
    ]
  }
];

export const EP2_CAPTIONS: CaptionCue[] = [
  {
    "startSec": 0.0,
    "endSec": 2.42,
    "text": "At 7:02 tomorrow morning, every phone"
  },
  {
    "startSec": 2.34,
    "endSec": 4.24,
    "text": "on Earth freezes at the exact"
  },
  {
    "startSec": 4.16,
    "endSec": 4.88,
    "text": "same second."
  },
  {
    "startSec": 5.32,
    "endSec": 6.16,
    "text": "No loading circle."
  },
  {
    "startSec": 6.46,
    "endSec": 7.24,
    "text": "No signal bars."
  },
  {
    "startSec": 7.68,
    "endSec": 9.88,
    "text": "Just two cold words glowing in"
  },
  {
    "startSec": 9.8,
    "endSec": 11.52,
    "text": "the dark: No Service."
  },
  {
    "startSec": 12.1,
    "endSec": 12.98,
    "text": "Not for ten minutes."
  },
  {
    "startSec": 13.36,
    "endSec": 14.14,
    "text": "Not for a day."
  },
  {
    "startSec": 14.66,
    "endSec": 16.9,
    "text": "Forever. And in the next seventy-two"
  },
  {
    "startSec": 16.82,
    "endSec": 18.84,
    "text": "hours, you're about to discover just"
  },
  {
    "startSec": 18.76,
    "endSec": 20.38,
    "text": "how much of your life quietly"
  },
  {
    "startSec": 20.3,
    "endSec": 21.36,
    "text": "vanishes with it."
  },
  {
    "startSec": 21.88,
    "endSec": 23.66,
    "text": "At minute one, nobody panics."
  },
  {
    "startSec": 23.94,
    "endSec": 25.78,
    "text": "Everyone runs the exact same ritual."
  },
  {
    "startSec": 25.7,
    "endSec": 27.72,
    "text": "You flick Airplane Mode on and"
  },
  {
    "startSec": 27.64,
    "endSec": 29.78,
    "text": "off. Unplug your blinking red router,"
  },
  {
    "startSec": 30.02,
    "endSec": 31.52,
    "text": "count to ten, plug it back"
  },
  {
    "startSec": 31.44,
    "endSec": 33.6,
    "text": "in. You pace around holding your"
  },
  {
    "startSec": 33.52,
    "endSec": 34.8,
    "text": "phone near the ceiling like an"
  },
  {
    "startSec": 34.72,
    "endSec": 37.0,
    "text": "old TV antenna, convinced the signal"
  },
  {
    "startSec": 36.92,
    "endSec": 38.28,
    "text": "is just weak in your room."
  },
  {
    "startSec": 38.62,
    "endSec": 40.4,
    "text": "By minute fifteen, you try calling"
  },
  {
    "startSec": 40.32,
    "endSec": 42.54,
    "text": "your internet provider\u2014and realize even the"
  },
  {
    "startSec": 42.46,
    "endSec": 43.46,
    "text": "phone line is dead."
  },
  {
    "startSec": 43.94,
    "endSec": 45.36,
    "text": "Then you step outside\u2026"
  },
  {
    "startSec": 45.28,
    "endSec": 47.08,
    "text": "and your stomach drops."
  },
  {
    "startSec": 47.54,
    "endSec": 50.24,
    "text": "The entire street is frozen, staring"
  },
  {
    "startSec": 50.16,
    "endSec": 51.12,
    "text": "at dark glass."
  },
  {
    "startSec": 51.56,
    "endSec": 53.14,
    "text": "Traffic lights are stuck on red,"
  },
  {
    "startSec": 53.42,
    "endSec": 54.94,
    "text": "drivers are leaning on their horns,"
  },
  {
    "startSec": 54.86,
    "endSec": 56.78,
    "text": "and delivery riders are stranded on"
  },
  {
    "startSec": 56.7,
    "endSec": 58.68,
    "text": "the curb because their GPS vanished"
  },
  {
    "startSec": 58.6,
    "endSec": 60.8,
    "text": "mid-trip. You step into a corner"
  },
  {
    "startSec": 60.72,
    "endSec": 62.28,
    "text": "caf\u00e9 and tap your phone for"
  },
  {
    "startSec": 62.2,
    "endSec": 63.68,
    "text": "coffee. Declined."
  },
  {
    "startSec": 64.08,
    "endSec": 64.64,
    "text": "Debit card?"
  },
  {
    "startSec": 65.04,
    "endSec": 67.64,
    "text": "Declined. Every payment terminal needs the"
  },
  {
    "startSec": 67.56,
    "endSec": 68.96,
    "text": "internet just to ask your bank"
  },
  {
    "startSec": 68.88,
    "endSec": 69.6,
    "text": "if you have money."
  },
  {
    "startSec": 70.08,
    "endSec": 72.14,
    "text": "Within an hour, shopkeepers are taping"
  },
  {
    "startSec": 72.06,
    "endSec": 74.5,
    "text": "handwritten \"Cash Only\" signs across every"
  },
  {
    "startSec": 74.42,
    "endSec": 76.8,
    "text": "window. Panic hits the banks next."
  },
  {
    "startSec": 77.3,
    "endSec": 79.08,
    "text": "Lines stretch three blocks down the"
  },
  {
    "startSec": 79.0,
    "endSec": 81.28,
    "text": "street\u2014until the ATMs go blank too,"
  },
  {
    "startSec": 81.2,
    "endSec": 83.12,
    "text": "because even they can't verify your"
  },
  {
    "startSec": 83.04,
    "endSec": 85.52,
    "text": "balance. Overhead, flights halt."
  },
  {
    "startSec": 85.9,
    "endSec": 87.44,
    "text": "Live news turns to static."
  },
  {
    "startSec": 87.88,
    "endSec": 89.94,
    "text": "People drag dusty battery radios out"
  },
  {
    "startSec": 89.86,
    "endSec": 91.86,
    "text": "of closets until a crackling voice"
  },
  {
    "startSec": 91.78,
    "endSec": 94.74,
    "text": "confirms the unthinkable: the global network"
  },
  {
    "startSec": 94.66,
    "endSec": 97.0,
    "text": "is gone\u2014and it's not coming back."
  },
  {
    "startSec": 97.54,
    "endSec": 99.02,
    "text": "At first, it feels like the"
  },
  {
    "startSec": 98.94,
    "endSec": 99.6,
    "text": "end of the world."
  },
  {
    "startSec": 100.2,
    "endSec": 101.82,
    "text": "Then\u2026 humans adapt."
  },
  {
    "startSec": 101.74,
    "endSec": 103.68,
    "text": "Fast-forward one month."
  },
  {
    "startSec": 103.98,
    "endSec": 105.68,
    "text": "The chaos has settled, and life"
  },
  {
    "startSec": 105.6,
    "endSec": 106.64,
    "text": "still has to move."
  },
  {
    "startSec": 106.98,
    "endSec": 108.42,
    "text": "So what does a completely normal"
  },
  {
    "startSec": 108.34,
    "endSec": 109.72,
    "text": "day look like when the internet"
  },
  {
    "startSec": 109.64,
    "endSec": 110.46,
    "text": "doesn't exist?"
  },
  {
    "startSec": 110.38,
    "endSec": 111.9,
    "text": "You wake up at seven."
  },
  {
    "startSec": 112.28,
    "endSec": 113.98,
    "text": "Out of pure muscle memory, your"
  },
  {
    "startSec": 113.9,
    "endSec": 115.3,
    "text": "thumb reaches for your phone to"
  },
  {
    "startSec": 115.22,
    "endSec": 116.34,
    "text": "check the weather and news\u2026"
  },
  {
    "startSec": 116.26,
    "endSec": 118.16,
    "text": "and taps a useless brick of"
  },
  {
    "startSec": 118.08,
    "endSec": 119.66,
    "text": "glass. Want to know if you"
  },
  {
    "startSec": 119.58,
    "endSec": 120.12,
    "text": "need a jacket?"
  },
  {
    "startSec": 120.46,
    "endSec": 122.02,
    "text": "You push the window open, stick"
  },
  {
    "startSec": 121.94,
    "endSec": 123.62,
    "text": "your hand outside, stare at the"
  },
  {
    "startSec": 123.54,
    "endSec": 124.7,
    "text": "clouds, and guess."
  },
  {
    "startSec": 125.24,
    "endSec": 127.16,
    "text": "Next, you head to the bathroom\u2014and"
  },
  {
    "startSec": 127.08,
    "endSec": 129.0,
    "text": "hit your first brutal reality check."
  },
  {
    "startSec": 129.42,
    "endSec": 129.98,
    "text": "No TikTok."
  },
  {
    "startSec": 130.44,
    "endSec": 131.02,
    "text": "No Shorts."
  },
  {
    "startSec": 131.32,
    "endSec": 133.02,
    "text": "No endless feed to scroll while"
  },
  {
    "startSec": 132.94,
    "endSec": 133.54,
    "text": "you sit there."
  },
  {
    "startSec": 133.98,
    "endSec": 136.94,
    "text": "Congratulations: humanity has officially returned to"
  },
  {
    "startSec": 136.86,
    "endSec": 138.3,
    "text": "the ancient art of reading the"
  },
  {
    "startSec": 138.22,
    "endSec": 139.5,
    "text": "ingredients on the back of a"
  },
  {
    "startSec": 139.42,
    "endSec": 140.14,
    "text": "shampoo bottle."
  },
  {
    "startSec": 140.58,
    "endSec": 141.86,
    "text": "In the kitchen, you spot a"
  },
  {
    "startSec": 141.78,
    "endSec": 143.46,
    "text": "slow leak dripping under your sink."
  },
  {
    "startSec": 143.84,
    "endSec": 146.64,
    "text": "Before? Five-second Google search, two-minute YouTube"
  },
  {
    "startSec": 146.56,
    "endSec": 147.7,
    "text": "tutorial, fixed!"
  },
  {
    "startSec": 148.26,
    "endSec": 149.92,
    "text": "Now? You stare at that pipe"
  },
  {
    "startSec": 149.84,
    "endSec": 151.12,
    "text": "in complete silence."
  },
  {
    "startSec": 151.6,
    "endSec": 153.72,
    "text": "Without video tutorials for every skill"
  },
  {
    "startSec": 153.64,
    "endSec": 155.18,
    "text": "on Earth, you either walk to"
  },
  {
    "startSec": 155.1,
    "endSec": 156.68,
    "text": "the public library for a dusty"
  },
  {
    "startSec": 156.6,
    "endSec": 157.54,
    "text": "home-repair book\u2026"
  },
  {
    "startSec": 157.84,
    "endSec": 159.82,
    "text": "or instantly become best friends with"
  },
  {
    "startSec": 159.74,
    "endSec": 161.58,
    "text": "the one grumpy old neighbor who"
  },
  {
    "startSec": 161.5,
    "endSec": 162.84,
    "text": "actually knows how to fix things."
  },
  {
    "startSec": 163.4,
    "endSec": 165.28,
    "text": "Before leaving, you check the giant"
  },
  {
    "startSec": 165.2,
    "endSec": 166.84,
    "text": "paper calendar taped to your wall,"
  },
  {
    "startSec": 166.98,
    "endSec": 168.16,
    "text": "covered in red circles."
  },
  {
    "startSec": 168.08,
    "endSec": 170.4,
    "text": "Because without phone reminders, if you"
  },
  {
    "startSec": 170.32,
    "endSec": 171.82,
    "text": "forgot to circle your best friend's"
  },
  {
    "startSec": 171.74,
    "endSec": 173.48,
    "text": "birthday in ink, you just ruined"
  },
  {
    "startSec": 173.4,
    "endSec": 174.48,
    "text": "a ten-year friendship."
  },
  {
    "startSec": 175.18,
    "endSec": 176.74,
    "text": "Now comes the part nobody thinks"
  },
  {
    "startSec": 176.66,
    "endSec": 178.62,
    "text": "about until it hits them: sending"
  },
  {
    "startSec": 178.54,
    "endSec": 180.62,
    "text": "money. Imagine you owe your friend"
  },
  {
    "startSec": 180.54,
    "endSec": 182.82,
    "text": "fifty dollars, or family across town"
  },
  {
    "startSec": 182.74,
    "endSec": 183.86,
    "text": "urgently needs cash."
  },
  {
    "startSec": 184.32,
    "endSec": 186.52,
    "text": "Before? Open an app, tap three"
  },
  {
    "startSec": 186.44,
    "endSec": 188.92,
    "text": "buttons, instant transfer: done in four"
  },
  {
    "startSec": 188.84,
    "endSec": 190.14,
    "text": "seconds. Now?"
  },
  {
    "startSec": 190.46,
    "endSec": 191.46,
    "text": "No mobile banking."
  },
  {
    "startSec": 191.76,
    "endSec": 192.62,
    "text": "No cash apps."
  },
  {
    "startSec": 192.88,
    "endSec": 194.6,
    "text": "Instead, you wait in a slow"
  },
  {
    "startSec": 194.52,
    "endSec": 196.36,
    "text": "bank line with a paper passbook,"
  },
  {
    "startSec": 196.28,
    "endSec": 198.28,
    "text": "count bills into a sealed envelope,"
  },
  {
    "startSec": 198.56,
    "endSec": 199.6,
    "text": "and walk to the bus stop."
  },
  {
    "startSec": 200.02,
    "endSec": 202.3,
    "text": "And remember\u2014no live bus-tracker app."
  },
  {
    "startSec": 202.54,
    "endSec": 203.74,
    "text": "You have no idea if the"
  },
  {
    "startSec": 203.66,
    "endSec": 205.2,
    "text": "bus is two minutes away or"
  },
  {
    "startSec": 205.12,
    "endSec": 205.78,
    "text": "just left."
  },
  {
    "startSec": 206.12,
    "endSec": 207.64,
    "text": "You simply squint down the road"
  },
  {
    "startSec": 207.56,
    "endSec": 208.3,
    "text": "and wait."
  },
  {
    "startSec": 208.8,
    "endSec": 210.36,
    "text": "Once you board for a ninety-minute"
  },
  {
    "startSec": 210.28,
    "endSec": 211.9,
    "text": "ride across town just to hand"
  },
  {
    "startSec": 211.82,
    "endSec": 214.38,
    "text": "over fifty dollars, another tiny shock"
  },
  {
    "startSec": 214.3,
    "endSec": 215.76,
    "text": "hits. No Spotify."
  },
  {
    "startSec": 216.3,
    "endSec": 216.96,
    "text": "No podcasts."
  },
  {
    "startSec": 217.5,
    "endSec": 219.38,
    "text": "Look down that aisle: one guy"
  },
  {
    "startSec": 219.3,
    "endSec": 221.08,
    "text": "guards a scratched CD player like"
  },
  {
    "startSec": 221.0,
    "endSec": 223.06,
    "text": "solid gold, someone else reads a"
  },
  {
    "startSec": 222.98,
    "endSec": 225.5,
    "text": "paperback novel, and two complete strangers"
  },
  {
    "startSec": 225.42,
    "endSec": 227.5,
    "text": "are actually making eye contact and"
  },
  {
    "startSec": 227.42,
    "endSec": 229.38,
    "text": "talking. You step off in a"
  },
  {
    "startSec": 229.3,
    "endSec": 231.82,
    "text": "neighborhood you barely know\u2014and instantly miss"
  },
  {
    "startSec": 231.74,
    "endSec": 233.54,
    "text": "that tiny blue GPS dot."
  },
  {
    "startSec": 233.98,
    "endSec": 235.86,
    "text": "You unfold a massive paper city"
  },
  {
    "startSec": 235.78,
    "endSec": 237.62,
    "text": "map that snaps across your face"
  },
  {
    "startSec": 237.54,
    "endSec": 238.14,
    "text": "in the wind."
  },
  {
    "startSec": 238.5,
    "endSec": 240.1,
    "text": "After losing a wrestling match folding"
  },
  {
    "startSec": 240.02,
    "endSec": 241.46,
    "text": "it back up, you ask a"
  },
  {
    "startSec": 241.38,
    "endSec": 242.38,
    "text": "stranger for directions."
  },
  {
    "startSec": 242.92,
    "endSec": 243.9,
    "text": "\"Easy,\" he says."
  },
  {
    "startSec": 244.24,
    "endSec": 245.66,
    "text": "\"Left at the bakery, past the"
  },
  {
    "startSec": 245.58,
    "endSec": 247.72,
    "text": "red gas station\u2014actually wait, they painted"
  },
  {
    "startSec": 247.64,
    "endSec": 249.54,
    "text": "it yellow last week!\" You hand"
  },
  {
    "startSec": 249.46,
    "endSec": 251.34,
    "text": "over the cash envelope\u2014then swing by"
  },
  {
    "startSec": 251.26,
    "endSec": 252.46,
    "text": "another friend's place nearby."
  },
  {
    "startSec": 252.94,
    "endSec": 255.14,
    "text": "Before, you'd text \"Hey, you home?\""
  },
  {
    "startSec": 255.42,
    "endSec": 257.1,
    "text": "and watch three typing dots bounce"
  },
  {
    "startSec": 257.02,
    "endSec": 258.16,
    "text": "back. Now?"
  },
  {
    "startSec": 258.48,
    "endSec": 259.92,
    "text": "You climb the stairs and knock"
  },
  {
    "startSec": 259.84,
    "endSec": 260.82,
    "text": "like it's 1995\u2026"
  },
  {
    "startSec": 261.5,
    "endSec": 263.04,
    "text": "only to realize they left twenty"
  },
  {
    "startSec": 262.96,
    "endSec": 263.54,
    "text": "minutes ago."
  },
  {
    "startSec": 263.74,
    "endSec": 265.08,
    "text": "So you scribble a note and"
  },
  {
    "startSec": 265.0,
    "endSec": 265.82,
    "text": "tape it to the door."
  },
  {
    "startSec": 266.32,
    "endSec": 267.42,
    "text": "And keeping up with someone in"
  },
  {
    "startSec": 267.34,
    "endSec": 267.94,
    "text": "another city?"
  },
  {
    "startSec": 268.36,
    "endSec": 270.1,
    "text": "You're back to buying envelopes, licking"
  },
  {
    "startSec": 270.02,
    "endSec": 272.22,
    "text": "stamps, dropping handwritten letters in a"
  },
  {
    "startSec": 272.14,
    "endSec": 274.38,
    "text": "street mailbox, and waiting four whole"
  },
  {
    "startSec": 274.3,
    "endSec": 275.8,
    "text": "days just to get a reply"
  },
  {
    "startSec": 275.72,
    "endSec": 277.98,
    "text": "saying: \"Haha yeah, I'm free Saturday.\""
  },
  {
    "startSec": 278.5,
    "endSec": 280.14,
    "text": "Even shopping flips overnight."
  },
  {
    "startSec": 280.54,
    "endSec": 281.82,
    "text": "Need new headphones or shoes?"
  },
  {
    "startSec": 281.74,
    "endSec": 284.58,
    "text": "No two-day shipping\u2014and no scrolling through"
  },
  {
    "startSec": 284.5,
    "endSec": 286.4,
    "text": "two thousand five-star reviews first."
  },
  {
    "startSec": 286.82,
    "endSec": 288.1,
    "text": "You walk into a real shop,"
  },
  {
    "startSec": 288.28,
    "endSec": 289.54,
    "text": "turn the box in your hands,"
  },
  {
    "startSec": 289.76,
    "endSec": 290.94,
    "text": "and look the clerk dead in"
  },
  {
    "startSec": 290.86,
    "endSec": 292.28,
    "text": "the eye: \"Be honest\u2026"
  },
  {
    "startSec": 292.66,
    "endSec": 295.1,
    "text": "is this actually good?\" Hungry at"
  },
  {
    "startSec": 295.02,
    "endSec": 295.7,
    "text": "eleven at night?"
  },
  {
    "startSec": 296.08,
    "endSec": 297.6,
    "text": "No delivery apps showing a little"
  },
  {
    "startSec": 297.52,
    "endSec": 298.76,
    "text": "car approaching your door."
  },
  {
    "startSec": 299.18,
    "endSec": 300.64,
    "text": "You cook from a stained paper"
  },
  {
    "startSec": 300.56,
    "endSec": 302.74,
    "text": "cookbook, walk down the block, or"
  },
  {
    "startSec": 302.66,
    "endSec": 304.12,
    "text": "dig through a drawer of crumpled"
  },
  {
    "startSec": 304.04,
    "endSec": 305.8,
    "text": "takeout flyers and call on a"
  },
  {
    "startSec": 305.72,
    "endSec": 307.6,
    "text": "landline\u2014praying it isn't busy."
  },
  {
    "startSec": 308.26,
    "endSec": 310.16,
    "text": "Work and school transform just as"
  },
  {
    "startSec": 310.08,
    "endSec": 312.78,
    "text": "fast. No Zoom, no Slack, no"
  },
  {
    "startSec": 312.7,
    "endSec": 315.16,
    "text": "cloud docs, and no AI summarizing"
  },
  {
    "startSec": 315.08,
    "endSec": 316.66,
    "text": "thirty pages in three seconds."
  },
  {
    "startSec": 317.14,
    "endSec": 318.9,
    "text": "Offices fill back up with metal"
  },
  {
    "startSec": 318.82,
    "endSec": 321.46,
    "text": "filing cabinets, loud fax machines, and"
  },
  {
    "startSec": 321.38,
    "endSec": 324.68,
    "text": "real in-person meetings\u2014while students haul backpacks"
  },
  {
    "startSec": 324.6,
    "endSec": 326.74,
    "text": "stuffed with heavy textbooks and handwritten"
  },
  {
    "startSec": 326.66,
    "endSec": 329.36,
    "text": "notebooks. When Friday night arrives, there's"
  },
  {
    "startSec": 329.28,
    "endSec": 330.88,
    "text": "no Netflix menu to scroll for"
  },
  {
    "startSec": 330.8,
    "endSec": 331.4,
    "text": "forty minutes."
  },
  {
    "startSec": 331.82,
    "endSec": 333.28,
    "text": "You walk to a packed local"
  },
  {
    "startSec": 333.2,
    "endSec": 335.24,
    "text": "DVD rental store, where half the"
  },
  {
    "startSec": 335.16,
    "endSec": 336.7,
    "text": "neighborhood is racing for the last"
  },
  {
    "startSec": 336.62,
    "endSec": 337.66,
    "text": "copy of the new movie."
  },
  {
    "startSec": 338.12,
    "endSec": 339.26,
    "text": "Want to share a cool sunset"
  },
  {
    "startSec": 339.18,
    "endSec": 340.9,
    "text": "photo? You don't post it for"
  },
  {
    "startSec": 340.82,
    "endSec": 342.56,
    "text": "likes\u2014you print it at a photo"
  },
  {
    "startSec": 342.48,
    "endSec": 344.14,
    "text": "shop, slide it into an album,"
  },
  {
    "startSec": 344.38,
    "endSec": 345.4,
    "text": "and pass it around the living"
  },
  {
    "startSec": 345.32,
    "endSec": 347.38,
    "text": "room. And maybe the funniest loss"
  },
  {
    "startSec": 347.3,
    "endSec": 349.16,
    "text": "isn't even big\u2014it's tiny."
  },
  {
    "startSec": 349.6,
    "endSec": 350.98,
    "text": "You can no longer settle a"
  },
  {
    "startSec": 350.9,
    "endSec": 352.04,
    "text": "dumb argument with Google."
  },
  {
    "startSec": 352.5,
    "endSec": 353.94,
    "text": "When your friend swears an actor"
  },
  {
    "startSec": 353.86,
    "endSec": 355.54,
    "text": "was in a 2008 movie and"
  },
  {
    "startSec": 355.46,
    "endSec": 357.42,
    "text": "you swear he wasn't, nobody can"
  },
  {
    "startSec": 357.34,
    "endSec": 358.42,
    "text": "check in three seconds."
  },
  {
    "startSec": 358.8,
    "endSec": 360.78,
    "text": "You just argue passionately for forty"
  },
  {
    "startSec": 360.7,
    "endSec": 362.42,
    "text": "minutes\u2026 and go to bed never"
  },
  {
    "startSec": 362.34,
    "endSec": 363.26,
    "text": "knowing who was right."
  },
  {
    "startSec": 363.18,
    "endSec": 365.52,
    "text": "Fast-forward one full year."
  },
  {
    "startSec": 365.92,
    "endSec": 367.68,
    "text": "Everyone assumed losing the internet would"
  },
  {
    "startSec": 367.6,
    "endSec": 368.7,
    "text": "destroy society."
  },
  {
    "startSec": 368.62,
    "endSec": 371.58,
    "text": "And sure\u2014global markets slowed down, remote"
  },
  {
    "startSec": 371.5,
    "endSec": 373.64,
    "text": "jobs vanished, and quick errands started"
  },
  {
    "startSec": 373.56,
    "endSec": 375.34,
    "text": "taking hours instead of milliseconds."
  },
  {
    "startSec": 375.84,
    "endSec": 377.58,
    "text": "Yet look closely at the city"
  },
  {
    "startSec": 377.5,
    "endSec": 378.34,
    "text": "one year later."
  },
  {
    "startSec": 378.86,
    "endSec": 380.34,
    "text": "Nobody lies awake at two in"
  },
  {
    "startSec": 380.26,
    "endSec": 382.5,
    "text": "the morning doomscrolling bad news or"
  },
  {
    "startSec": 382.42,
    "endSec": 383.9,
    "text": "comparing their real life to a"
  },
  {
    "startSec": 383.82,
    "endSec": 384.9,
    "text": "stranger's highlight reel."
  },
  {
    "startSec": 385.34,
    "endSec": 387.7,
    "text": "Your brain stops chasing ten-second dopamine"
  },
  {
    "startSec": 387.62,
    "endSec": 389.76,
    "text": "hits. Your attention span heals."
  },
  {
    "startSec": 390.3,
    "endSec": 391.9,
    "text": "Evenings feel twice as long."
  },
  {
    "startSec": 392.3,
    "endSec": 393.94,
    "text": "You memorize your best friend's phone"
  },
  {
    "startSec": 393.86,
    "endSec": 394.44,
    "text": "number again."
  },
  {
    "startSec": 394.82,
    "endSec": 396.06,
    "text": "You know your neighbors' names."
  },
  {
    "startSec": 396.52,
    "endSec": 398.5,
    "text": "Kids play outside until the streetlights"
  },
  {
    "startSec": 398.42,
    "endSec": 401.04,
    "text": "flicker on, caf\u00e9s and bookstores overflow,"
  },
  {
    "startSec": 401.56,
    "endSec": 403.18,
    "text": "and nobody glances down at a"
  },
  {
    "startSec": 403.1,
    "endSec": 404.8,
    "text": "glowing screen every thirty seconds."
  },
  {
    "startSec": 405.34,
    "endSec": 406.04,
    "text": "Weirdly enough\u2026"
  },
  {
    "startSec": 406.42,
    "endSec": 408.68,
    "text": "the world got slower, harder, and"
  },
  {
    "startSec": 408.6,
    "endSec": 410.8,
    "text": "way less convenient\u2014yet for the first"
  },
  {
    "startSec": 410.72,
    "endSec": 412.98,
    "text": "time in years, almost nobody feels"
  },
  {
    "startSec": 412.9,
    "endSec": 415.24,
    "text": "lonely. Then comes a quiet Tuesday"
  },
  {
    "startSec": 415.16,
    "endSec": 417.46,
    "text": "night. You're relaxing in your warm"
  },
  {
    "startSec": 417.38,
    "endSec": 419.72,
    "text": "lamp-lit bedroom, halfway through a real"
  },
  {
    "startSec": 419.64,
    "endSec": 421.82,
    "text": "paperback book, completely at peace."
  },
  {
    "startSec": 422.38,
    "endSec": 424.12,
    "text": "Across the room, your old phone"
  },
  {
    "startSec": 424.04,
    "endSec": 425.5,
    "text": "gathers dust on the corner of"
  },
  {
    "startSec": 425.42,
    "endSec": 425.92,
    "text": "your desk."
  },
  {
    "startSec": 425.84,
    "endSec": 428.5,
    "text": "Suddenly\u2014ding. You freeze."
  },
  {
    "startSec": 429.0,
    "endSec": 430.4,
    "text": "Your book drops onto the blanket."
  },
  {
    "startSec": 430.64,
    "endSec": 432.8,
    "text": "On that dusty glass, one tiny"
  },
  {
    "startSec": 432.72,
    "endSec": 434.82,
    "text": "green Wi-Fi bar flickers to life."
  },
  {
    "startSec": 435.28,
    "endSec": 437.36,
    "text": "You walk over slowly, staring in"
  },
  {
    "startSec": 437.28,
    "endSec": 440.46,
    "text": "disbelief\u2014and all at once, fifty thousand"
  },
  {
    "startSec": 440.38,
    "endSec": 442.46,
    "text": "notifications explode onto the screen."
  },
  {
    "startSec": 442.92,
    "endSec": 443.64,
    "text": "Missed messages."
  },
  {
    "startSec": 443.94,
    "endSec": 445.22,
    "text": "Emails. Group chats."
  },
  {
    "startSec": 445.52,
    "endSec": 446.24,
    "text": "Breaking news."
  },
  {
    "startSec": 446.52,
    "endSec": 448.24,
    "text": "Memes. Password resets."
  },
  {
    "startSec": 448.7,
    "endSec": 450.44,
    "text": "Wait\u2026 the internet is back?"
  },
  {
    "startSec": 450.9,
    "endSec": 452.76,
    "text": "You stand there holding that glowing"
  },
  {
    "startSec": 452.68,
    "endSec": 454.4,
    "text": "screen in one hand, while through"
  },
  {
    "startSec": 454.32,
    "endSec": 455.9,
    "text": "your window you can still hear"
  },
  {
    "startSec": 455.82,
    "endSec": 457.66,
    "text": "your neighbors laughing outside under the"
  },
  {
    "startSec": 457.58,
    "endSec": 460.7,
    "text": "stars. Be completely honest: after one"
  },
  {
    "startSec": 460.62,
    "endSec": 462.14,
    "text": "full year of real life\u2026"
  },
  {
    "startSec": 462.44,
    "endSec": 464.06,
    "text": "if that little Wi-Fi symbol popped"
  },
  {
    "startSec": 463.98,
    "endSec": 465.84,
    "text": "back up tomorrow, would you reconnect"
  },
  {
    "startSec": 465.76,
    "endSec": 467.64,
    "text": "in two seconds\u2014or leave it off"
  },
  {
    "startSec": 467.56,
    "endSec": 469.56,
    "text": "forever? Drop your answer in the"
  },
  {
    "startSec": 469.48,
    "endSec": 472.24,
    "text": "comments, and subscribe to Nexalph Studio\u2014because"
  },
  {
    "startSec": 472.16,
    "endSec": 473.78,
    "text": "next time, we're finding out what"
  },
  {
    "startSec": 473.7,
    "endSec": 475.5,
    "text": "happens if nobody on Earth had"
  },
  {
    "startSec": 475.42,
    "endSec": 477.04,
    "text": "to pay taxes ever again."
  }
];
