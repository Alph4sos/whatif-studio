import json
import math
import os
import re
import wave
import numpy as np

ROOT = r"c:\Users\Alphonsus\Documents\roblox-animation\whatif-studio"
PROJ = os.path.join(ROOT, "projects", "ep2-no-internet")
WORDS_PATH = os.path.join(PROJ, "words.json")
NARR_WAV = os.path.join(PROJ, "narration.wav")
OUT_MIX_WAV = os.path.join(ROOT, "public", "ep2-no-internet-mix.wav")
OUT_TS = os.path.join(ROOT, "src", "projects", "ep2-no-internet", "ep2DirectorTimeline.ts")

with open(WORDS_PATH, "r", encoding="utf-8") as f:
    raw = json.load(f)
words = raw["words"] if isinstance(raw, dict) and "words" in raw else raw

def clean_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())

cleaned = [clean_tok(w["w"]) for w in words]

def find_time(phrase: str, after_idx: int = 0) -> tuple[int, float]:
    toks = [clean_tok(p) for p in phrase.split() if clean_tok(p)]
    for i in range(after_idx, len(cleaned) - len(toks) + 1):
        if all(toks[j] in cleaned[i + j] for j in range(len(toks))):
            return i, round(float(words[i]["t"]), 2)
    raise RuntimeError(f"Anchor not found: {phrase}")

# Locate exact millisecond timestamps of every Act & Scene anchor!
i_cold, t_cold = 0, 0.0
_, t_no_service = find_time("No Service", 0)
i_m1, t_m1 = find_time("At minute one", 0)
i_street, t_street = find_time("Then you step outside", i_m1)
i_cafe, t_cafe = find_time("You step into a corner", i_street)
i_bank, t_bank = find_time("Panic hits the banks", i_cafe)
i_month1, t_month1 = find_time("Fast-forward one month", i_bank)
i_bath, t_bath = find_time("Next you head to the bathroom", i_month1)
i_sink, t_sink = find_time("In the kitchen", i_bath)
i_cal, t_cal = find_time("Before leaving", i_sink)
i_money, t_money = find_time("Now comes the part", i_cal)
i_bus_board, t_bus_board = find_time("Once you board", i_money)
i_map, t_map = find_time("You step off in a neighborhood", i_bus_board)
i_knock, t_knock = find_time("You hand over the cash", i_map)
i_shop, t_shop = find_time("Even shopping flips", i_knock)
i_work, t_work = find_time("Work and school transform", i_shop)
i_dvd, t_dvd = find_time("When Friday night arrives", i_work)
i_photo, t_photo = find_time("Want to share a cool sunset", i_dvd)
i_argue, t_argue = find_time("And maybe the funniest loss", i_photo)
i_year1, t_year1 = find_time("Fast-forward one full year", i_argue)
i_tuesday, t_tuesday = find_time("Then comes a quiet Tuesday", i_year1)
i_ding, t_ding = find_time("Suddenly—ding", i_tuesday)
i_notifs, t_notifs = find_time("fifty thousand notifications", i_ding)
i_honest, t_honest = find_time("Be completely honest", i_notifs)
t_end = round(float(words[-1]["end"]) + 3.0, 2)  # ~480.1s (8:00!)

print("=== EXACT ALIGNED ANCHORS ===")
for name, val in [
    ("Cold Open", t_cold), ("No Service VFX", t_no_service), ("Act 1A Router", t_m1),
    ("Act 1B Street", t_street), ("Cafe Declined", t_cafe), ("Bank ATM", t_bank),
    ("Act 2A 1 Month", t_month1), ("Shampoo", t_bath), ("Leaking Sink", t_sink),
    ("Wall Calendar", t_cal), ("Act 2B Money/Bus Stop", t_money), ("Moving Bus", t_bus_board),
    ("Act 2C Paper Map", t_map), ("Knock & Mailbox", t_knock), ("Set F Local Shop", t_shop),
    ("Set E Office/Lib", t_work), ("DVD Rental", t_dvd), ("Set G Photos", t_photo),
    ("2008 Argument", t_argue), ("Act 3 Year 1 Roof", t_year1), ("Act 4 Quiet Book", t_tuesday),
    ("DING!", t_ding), ("50K Notifs", t_notifs), ("Final Question", t_honest), ("Film End", t_end),
]:
    print(f"  {name:24s}: {val:6.2f}s  ({int(val//60)}:{val%60:05.2f})")

# =========================================================================
# 1. AUTO-GENERATE CLEAN 4-6 WORD CINEMA CAPTIONS FROM words.json
# =========================================================================
captions = []
buf = []
for w in words:
    buf.append(w)
    txt = w["w"]
    ends_sentence = txt.endswith((".", "!", "?", "—", "…"))
    if len(buf) >= 6 or (ends_sentence and len(buf) >= 2):
        captions.append({
            "startSec": round(float(buf[0]["t"]), 2),
            "endSec": round(float(buf[-1]["end"]) + 0.08, 2),
            "text": " ".join(x["w"] for x in buf),
        })
        buf = []
if buf:
    captions.append({
        "startSec": round(float(buf[0]["t"]), 2),
        "endSec": round(float(buf[-1]["end"]) + 0.15, 2),
        "text": " ".join(x["w"] for x in buf),
    })

# =========================================================================
# 2. BUILD 13 CONTINUOUS ONE-CAMERA SCENE SEGMENTS ACROSS ALL 7 SETS (A-G)!
# =========================================================================
scenes = [
    # 1. COLD OPEN + ACT 1A (Set A: Dark Cold Open -> Router Panic!)
    {
        "id": "act1a_bedroom_blackout",
        "title": "Cold Open & Act 1A: 7:02 AM Blackout",
        "startSec": 0.0,
        "endSec": t_street,
        "set": "setA",
        "mood": "dark_coldopen",
        "chapterTitle": "7:02 AM — GLOBAL OUTAGE",
        "chapterDuration": 3.4,
        "cameraPath": [
            {"t": 0.0, "pos": [-0.35, 1.56, 1.05], "look": [-0.55, 1.44, -0.35], "fov": 36, "aperture": 0.0028, "maxblur": 0.014},
            {"t": t_no_service, "pos": [-0.30, 1.54, 1.25], "look": [-0.55, 1.44, -0.35], "fov": 38, "aperture": 0.0026, "maxblur": 0.013},
            {"t": t_no_service + 3.2, "pos": [0.45, 2.15, 3.65], "look": [-0.1, 1.35, -1.6], "fov": 46, "aperture": 0.0005, "maxblur": 0.005},
            {"t": t_m1, "pos": [-0.75, 1.52, -0.25], "look": [0.95, 1.12, -2.85], "fov": 40, "aperture": 0.0018, "maxblur": 0.010},
            {"t": t_street - 6.0, "pos": [0.65, 2.25, 3.95], "look": [-0.45, 1.45, -1.2], "fov": 46, "aperture": 0.0006, "maxblur": 0.005},
            {"t": t_street, "pos": [-0.25, 1.85, 0.45], "look": [0.0, 2.05, -4.5], "fov": 44, "aperture": 0.0008, "maxblur": 0.006},
        ],
        "heroCues": [
            {"t": 0.0, "pos": [-0.55, 0.0, -0.35], "rotY": 0.18, "pose": "phone_glow", "expr": "neutral", "vfx": "none", "talk": False},
            {"t": t_no_service, "pos": [-0.55, 0.0, -0.35], "rotY": 0.18, "pose": "phone_glow", "expr": "shocked", "vfx": "wifi_shatter", "talk": False},
            {"t": t_m1, "pos": [0.35, 0.0, -1.55], "rotY": 0.45, "pose": "phone_glow", "expr": "panicked", "vfx": "wifi_shatter", "talk": False},
            {"t": t_m1 + 8.0, "pos": [-0.25, 0.0, -0.75], "rotY": 0.10, "pose": "waving_taxi", "expr": "panicked", "vfx": "none", "talk": False},
        ],
    },
    # 2. ACT 1B (Set B: City Street Chaos -> Cafe Declined -> Bank ATM Offline!)
    {
        "id": "act1b_street_chaos",
        "title": "Act 1B: Downtown Chaos, Cash Only & ATM Collapse",
        "startSec": t_street,
        "endSec": t_month1,
        "set": "setB",
        "mood": "chaos_overcast",
        "chapterTitle": "HOUR 2 — TOTAL CHAOS",
        "chapterDuration": 3.0,
        "cameraPath": [
            {"t": t_street, "pos": [0.5, 4.2, 16.2], "look": [0.0, 2.4, -6.5], "fov": 48, "aperture": 0.0002, "maxblur": 0.002},
            {"t": t_cafe - 1.0, "pos": [-6.5, 2.4, 6.2], "look": [-9.2, 1.8, -6.5], "fov": 46, "aperture": 0.0005, "maxblur": 0.004},
            {"t": t_cafe + 2.0, "pos": [-8.6, 1.75, -0.2], "look": [-10.0, 1.65, -6.2], "fov": 40, "aperture": 0.0014, "maxblur": 0.008},
            {"t": t_bank, "pos": [-1.2, 2.15, 1.8], "look": [-1.6, 2.05, -6.2], "fov": 42, "aperture": 0.0012, "maxblur": 0.008},
            {"t": t_month1 - 8.0, "pos": [-10.5, 8.2, 15.0], "look": [0.5, 2.2, -5.5], "fov": 46, "aperture": 0.0002, "maxblur": 0.002},
            {"t": t_month1, "pos": [-12.5, 9.6, 16.5], "look": [0.8, 2.4, -5.5], "fov": 46, "aperture": 0.0002, "maxblur": 0.002},
        ],
        "heroCues": [
            {"t": t_street, "pos": [-3.8, 0.18, -3.4], "rotY": 0.25, "pose": "phone_glow", "expr": "shocked", "vfx": "wifi_shatter"},
            {"t": t_cafe, "pos": [-8.6, 0.18, -4.6], "rotY": -0.45, "pose": "shrug", "expr": "panicked", "vfx": "none"},
            {"t": t_bank, "pos": [-0.25, 0.18, -4.6], "rotY": 0.15, "pose": "phone_glow", "expr": "worried", "vfx": "none"},
        ],
    },
    # 3. ACT 2A (Set A Morning: Weather Check, Shampoo Bottle, Leaking Sink, Wall Calendar!)
    {
        "id": "act2a_morning_routine",
        "title": "Act 2A: 1 Month Later — Morning Without Internet",
        "startSec": t_month1,
        "endSec": t_money,
        "set": "setA",
        "mood": "morning_day",
        "chapterTitle": "1 MONTH LATER — DAILY LIFE",
        "chapterDuration": 3.4,
        "fadeInSec": 0.8,
        "cameraPath": [
            {"t": t_month1, "pos": [0.4, 2.45, 4.7], "look": [-0.2, 1.25, -1.5], "fov": 46, "aperture": 0.0004, "maxblur": 0.004},
            {"t": t_month1 + 12.0, "pos": [-0.35, 1.82, 0.55], "look": [0.0, 1.95, -4.2], "fov": 42, "aperture": 0.0012, "maxblur": 0.008},
            {"t": t_bath, "pos": [0.65, 1.65, 1.65], "look": [2.8, 1.38, 0.45], "fov": 40, "aperture": 0.0018, "maxblur": 0.010},
            {"t": t_sink, "pos": [1.15, 1.55, 1.15], "look": [3.4, 1.22, 0.15], "fov": 38, "aperture": 0.0020, "maxblur": 0.011},
            {"t": t_cal, "pos": [0.85, 1.95, -0.35], "look": [4.05, 2.02, -1.65], "fov": 40, "aperture": 0.0015, "maxblur": 0.009},
            {"t": t_money, "pos": [0.45, 2.25, 3.8], "look": [1.2, 1.55, -1.2], "fov": 44, "aperture": 0.0006, "maxblur": 0.005},
        ],
        "heroCues": [
            {"t": t_month1, "pos": [-0.65, 0.0, -0.55], "rotY": 0.15, "pose": "idle", "expr": "neutral", "vfx": "none"},
            {"t": t_month1 + 10.0, "pos": [-0.25, 0.0, -2.15], "rotY": 3.05, "pose": "shrug", "expr": "thinking", "vfx": "none"},
            {"t": t_bath, "pos": [2.15, 0.0, 0.55], "rotY": 1.35, "pose": "reading_book", "expr": "exhausted", "vfx": "none"},
            {"t": t_sink, "pos": [2.25, 0.0, 0.15], "rotY": 1.45, "pose": "shrug", "expr": "shocked", "vfx": "youtube_x"},
            {"t": t_cal, "pos": [2.65, 0.0, -1.35], "rotY": 1.45, "pose": "idle", "expr": "worried", "vfx": "none"},
        ],
    },
    # 4. ACT 2B (Set C: Bus Stop Waiting -> 90-Min Moving City Bus Ride with $50 Cash Envelope!)
    {
        "id": "act2b_bus_money_trip",
        "title": "Act 2B: Sending $50 Cash & 90-Minute Bus Ride",
        "startSec": t_money,
        "endSec": t_map,
        "set": "setC",
        "mood": "sunny_day",
        "chapterTitle": "SENDING $50 WITHOUT BANK APPS",
        "chapterDuration": 3.0,
        "cameraPath": [
            {"t": t_money, "pos": [-3.6, 1.75, -0.8], "look": [-4.4, 1.48, -5.4], "fov": 42, "aperture": 0.0014, "maxblur": 0.009},
            {"t": t_bus_board - 2.0, "pos": [-6.5, 2.45, 6.2], "look": [-1.2, 1.65, -1.5], "fov": 46, "aperture": 0.0005, "maxblur": 0.004},
            {"t": t_bus_board, "pos": [0.0, 1.88, 3.85], "look": [0.0, 1.55, -2.5], "fov": 48, "aperture": 0.0010, "maxblur": 0.007},
            {"t": t_bus_board + 12.0, "pos": [-0.75, 1.82, 1.35], "look": [0.35, 1.62, -0.35], "fov": 40, "aperture": 0.0020, "maxblur": 0.011},
            {"t": t_map, "pos": [0.25, 1.92, 3.65], "look": [0.0, 1.55, -3.5], "fov": 48, "aperture": 0.0008, "maxblur": 0.006},
        ],
        "heroCues": [
            {"t": t_money, "pos": [-4.4, 0.0, -4.9], "rotY": 0.25, "pose": "cash_envelope", "expr": "thinking", "vfx": "cash_thought"},
            {"t": t_bus_board, "pos": [0.08, 0.0, -0.25], "rotY": 0.55, "pose": "cash_envelope", "expr": "exhausted", "vfx": "none"},
            {"t": t_bus_board + 16.0, "pos": [0.08, 0.0, -0.25], "rotY": 0.35, "pose": "cash_envelope", "expr": "neutral", "vfx": "none"},
        ],
    },
    # 5. ACT 2C (Set B Sunny: Giant Paper Map + Knocking Friend's Door + 4-Day Blue Mailbox!)
    {
        "id": "act2c_maps_and_mailbox",
        "title": "Act 2C: Giant Paper Maps, Knocking Doors & 4-Day Letters",
        "startSec": t_map,
        "endSec": t_shop,
        "set": "setB",
        "mood": "sunny_day",
        "cameraPath": [
            {"t": t_map, "pos": [1.8, 1.85, 3.2], "look": [3.6, 1.48, -3.8], "fov": 42, "aperture": 0.0014, "maxblur": 0.009},
            {"t": t_knock, "pos": [4.2, 1.75, 1.4], "look": [5.2, 1.65, -5.6], "fov": 40, "aperture": 0.0018, "maxblur": 0.010},
            {"t": t_knock + 14.0, "pos": [1.6, 1.62, 0.85], "look": [3.0, 1.32, -2.55], "fov": 38, "aperture": 0.0020, "maxblur": 0.011},
            {"t": t_shop, "pos": [3.8, 2.55, 6.2], "look": [4.5, 1.65, -4.5], "fov": 46, "aperture": 0.0005, "maxblur": 0.004},
        ],
        "heroCues": [
            {"t": t_map, "pos": [3.5, 0.18, -3.8], "rotY": 0.25, "pose": "shrug", "expr": "panicked", "vfx": "gps_lost"},
            {"t": t_knock, "pos": [5.35, 0.54, -5.4], "rotY": 3.05, "pose": "waving_taxi", "expr": "exhausted", "vfx": "none"},
            {"t": t_knock + 12.0, "pos": [2.25, 0.18, -2.6], "rotY": 0.75, "pose": "cash_envelope", "expr": "smug", "vfx": "none"},
        ],
    },
    # 6. ACT 2D (Set F: Boutique Local Sneaker & Audio Shop — Zero 4.8★ Reviews!)
    {
        "id": "act2d_local_shop",
        "title": "Act 2D: Shopping Without Reviews",
        "startSec": t_shop,
        "endSec": t_work,
        "set": "setF",
        "mood": "morning_day",
        "cameraPath": [
            {"t": t_shop, "pos": [0.0, 2.45, 5.2], "look": [0.0, 1.35, -1.8], "fov": 48, "aperture": 0.0005, "maxblur": 0.004},
            {"t": t_shop + 9.0, "pos": [0.95, 1.68, 1.75], "look": [4.2, 1.55, -0.45], "fov": 44, "aperture": 0.0014, "maxblur": 0.008},
            {"t": t_shop + 17.0, "pos": [0.35, 1.55, 0.85], "look": [-0.15, 1.38, -2.5], "fov": 40, "aperture": 0.0020, "maxblur": 0.011},
            {"t": t_work, "pos": [-0.55, 1.85, 2.65], "look": [-0.2, 1.35, -2.2], "fov": 44, "aperture": 0.0012, "maxblur": 0.008},
        ],
        "heroCues": [
            {"t": t_shop, "pos": [-0.55, 0.0, -0.95], "rotY": 2.9, "pose": "thinking" if False else "idle", "expr": "thinking", "vfx": "reviews_vanish"},
            {"t": t_shop + 14.0, "pos": [-0.55, 0.0, -0.95], "rotY": 2.9, "pose": "shrug", "expr": "worried", "vfx": "reviews_vanish", "talk": True},
        ],
    },
    # 7. ACT 2E (Set E: Retro Office Filing Cabinets, Fax Machine & Heavy Library Textbooks!)
    {
        "id": "act2e_office_library",
        "title": "Act 2E: Fax Machines, Filing Cabinets & Heavy Textbooks",
        "startSec": t_work,
        "endSec": t_dvd,
        "set": "setE",
        "mood": "morning_day",
        "cameraPath": [
            {"t": t_work, "pos": [-0.6, 1.72, 2.4], "look": [-2.5, 1.28, -1.6], "fov": 42, "aperture": 0.0014, "maxblur": 0.008},
            {"t": t_work + 11.0, "pos": [0.2, 2.55, 5.4], "look": [0.0, 1.35, -1.6], "fov": 48, "aperture": 0.0005, "maxblur": 0.004},
            {"t": t_dvd, "pos": [0.65, 1.75, 2.45], "look": [2.45, 1.35, -1.4], "fov": 42, "aperture": 0.0016, "maxblur": 0.009},
        ],
        "heroCues": [
            {"t": t_work, "pos": [-0.45, 0.0, -0.55], "rotY": -0.65, "pose": "shrug", "expr": "exhausted", "vfx": "none"},
            {"t": t_work + 12.0, "pos": [0.85, 0.0, -0.55], "rotY": 0.85, "pose": "reading_book", "expr": "worried", "vfx": "none"},
        ],
    },
    # 8. ACT 2F (Set B Evening Neon: Friday Night Video & DVD Rental Store!)
    {
        "id": "act2f_dvd_rental_night",
        "title": "Act 2F: Friday Night DVD Rental Store",
        "startSec": t_dvd,
        "endSec": t_photo,
        "set": "setB",
        "mood": "evening_neon",
        "cameraPath": [
            {"t": t_dvd, "pos": [8.6, 2.6, 5.2], "look": [11.6, 2.25, -6.5], "fov": 46, "aperture": 0.0006, "maxblur": 0.005},
            {"t": t_photo, "pos": [11.3, 1.95, 0.2], "look": [11.8, 1.85, -6.4], "fov": 40, "aperture": 0.0018, "maxblur": 0.010},
        ],
        "heroCues": [
            {"t": t_dvd, "pos": [10.4, 0.18, -4.4], "rotY": 0.35, "pose": "walk", "expr": "happy", "vfx": "none"},
            {"t": t_dvd + 6.0, "pos": [11.4, 0.18, -4.6], "rotY": 2.95, "pose": "idle", "expr": "happy", "vfx": "none"},
        ],
    },
    # 9. ACT 2G (Set G Living Room: Printed Photo Albums -> 40-Min 2008 Movie Argument!)
    {
        "id": "act2g_living_room_photos_debate",
        "title": "Act 2G: Printed Photos & The 2008 Movie Argument",
        "startSec": t_photo,
        "endSec": t_year1,
        "set": "setG",
        "mood": "warm_night",
        "cameraPath": [
            {"t": t_photo, "pos": [-0.45, 1.55, 1.85], "look": [-2.2, 1.02, -1.2], "fov": 42, "aperture": 0.0016, "maxblur": 0.009},
            {"t": t_argue - 1.5, "pos": [0.1, 2.45, 5.2], "look": [0.4, 1.25, -1.5], "fov": 48, "aperture": 0.0005, "maxblur": 0.004},
            {"t": t_argue + 2.0, "pos": [1.55, 1.62, 2.25], "look": [2.25, 1.28, -1.05], "fov": 40, "aperture": 0.0022, "maxblur": 0.012},
            {"t": t_year1, "pos": [2.15, 1.58, 1.95], "look": [1.85, 1.32, -1.05], "fov": 38, "aperture": 0.0024, "maxblur": 0.013},
        ],
        "heroCues": [
            {"t": t_photo, "pos": [-0.65, 0.0, -0.95], "rotY": -1.15, "pose": "reading_book", "expr": "happy", "vfx": "none"},
            {"t": t_argue, "pos": [1.15, 0.0, -0.95], "rotY": 1.35, "pose": "shrug", "expr": "glare", "vfx": "debate_2008", "talk": True},
        ],
    },
    # 10. ACT 3 (Set D: Year 1 — Golden Hour Sunset -> Starry Rooftop Peace!)
    {
        "id": "act3_year1_rooftop_peace",
        "title": "Act 3: One Year Later — More Alive Than Ever",
        "startSec": t_year1,
        "endSec": t_tuesday,
        "set": "setD",
        "mood": "starry_night",
        "chapterTitle": "1 YEAR LATER",
        "chapterDuration": 3.5,
        "fadeInSec": 0.9,
        "cameraPath": [
            {"t": t_year1, "pos": [7.8, 5.2, 7.2], "look": [-1.2, 0.9, -4.2], "fov": 48, "aperture": 0.0004, "maxblur": 0.004},
            {"t": t_year1 + 18.0, "pos": [3.2, 2.25, 4.2], "look": [-0.2, 1.35, -2.2], "fov": 44, "aperture": 0.0012, "maxblur": 0.008},
            {"t": t_year1 + 36.0, "pos": [1.45, 1.58, -0.55], "look": [0.0, 1.42, -2.85], "fov": 38, "aperture": 0.0028, "maxblur": 0.015},
            {"t": t_tuesday, "pos": [-1.85, 1.75, 1.45], "look": [0.4, 1.65, -5.5], "fov": 42, "aperture": 0.0016, "maxblur": 0.010},
        ],
        "heroCues": [
            {"t": t_year1, "pos": [0.0, 0.0, -2.85], "rotY": 0.35, "pose": "idle", "expr": "relieved", "vfx": "none"},
            {"t": t_year1 + 26.0, "pos": [0.0, 0.0, -2.85], "rotY": 0.15, "pose": "idle", "expr": "happy", "vfx": "none"},
        ],
    },
    # 11. ACT 4 (Set A Warm Lamp Night: Peaceful Book -> DING! -> 50,000 Notifications -> Final Smirk!)
    {
        "id": "act4_twist_ending",
        "title": "Act 4: Quiet Tuesday Night — The Internet Is Back?!",
        "startSec": t_tuesday,
        "endSec": t_end,
        "set": "setA",
        "mood": "warm_night",
        "chapterTitle": "ONE QUIET TUESDAY NIGHT...",
        "chapterDuration": 3.0,
        "fadeInSec": 0.7,
        "cameraPath": [
            {"t": t_tuesday, "pos": [0.35, 1.85, 2.95], "look": [-1.65, 1.15, -0.85], "fov": 44, "aperture": 0.0014, "maxblur": 0.009},
            {"t": t_ding - 1.0, "pos": [-0.45, 1.55, 0.65], "look": [0.95, 1.12, -2.65], "fov": 40, "aperture": 0.0020, "maxblur": 0.011},
            {"t": t_notifs, "pos": [0.45, 1.75, 2.45], "look": [-0.35, 1.42, -0.55], "fov": 42, "aperture": 0.0018, "maxblur": 0.010},
            {"t": t_honest, "pos": [-0.15, 1.54, 0.95], "look": [-0.35, 1.46, -0.55], "fov": 34, "aperture": 0.0032, "maxblur": 0.015},
            {"t": t_end, "pos": [-0.12, 1.54, 0.78], "look": [-0.35, 1.46, -0.55], "fov": 33, "aperture": 0.0034, "maxblur": 0.016},
        ],
        "heroCues": [
            {"t": t_tuesday, "pos": [-1.45, 0.0, -0.55], "rotY": 0.45, "pose": "reading_book", "expr": "relieved", "vfx": "none"},
            {"t": t_ding, "pos": [-0.35, 0.0, -0.55], "rotY": 0.25, "pose": "phone_glow", "expr": "shocked", "vfx": "none"},
            {"t": t_notifs, "pos": [-0.35, 0.0, -0.55], "rotY": 0.15, "pose": "panic_burst", "expr": "panicked", "vfx": "notif_storm"},
            {"t": t_honest, "pos": [-0.35, 0.0, -0.55], "rotY": 0.10, "pose": "phone_glow", "expr": "smug", "vfx": "gold_question", "talk": True},
        ],
    },
]

# Write ep2DirectorTimeline.ts!
ts_lines = [
    'import { CaptionCue, Ep2SceneSegment } from "./ep2TimelineTypes";',
    "",
    f"export const EP2_TOTAL_DURATION_SEC = {t_end};",
    f"export const EP2_TOTAL_FRAMES = {int(math.ceil(t_end * 30))};",
    "",
    f"export const EP2_ACT_SPLITS = {{",
    f"  act1Start: 0.0, act1End: {t_month1},",
    f"  act2aStart: {t_month1}, act2aEnd: {t_map},",
    f"  act2bStart: {t_map}, act2bEnd: {t_year1},",
    f"  act34Start: {t_year1}, act34End: {t_end},",
    f"}};",
    "",
    "export const EP2_SCENES: Ep2SceneSegment[] = " + json.dumps(scenes, indent=2) + ";",
    "",
    "export const EP2_CAPTIONS: CaptionCue[] = " + json.dumps(captions, indent=2) + ";",
    "",
]
os.makedirs(os.path.dirname(OUT_TS), exist_ok=True)
with open(OUT_TS, "w", encoding="utf-8") as f:
    f.write("\n".join(ts_lines))
print(f"Wrote {OUT_TS} ({len(scenes)} one-camera scenes, {len(captions)} synced captions!)")

# =========================================================================
# 3. SYNTHESIZE & MIX MASTER CINEMA AUDIO (VOICE + DYNAMIC PAD + MOVIE SFX!)
# =========================================================================
with wave.open(NARR_WAV, "rb") as wf:
    sr = wf.getframerate()
    n_frames = wf.getnframes()
    raw_pcm = wf.readframes(n_frames)
    voice = np.frombuffer(raw_pcm, dtype=np.int16).astype(np.float32) / 32768.0

total_samples = int(math.ceil(t_end * sr))
mix = np.zeros(total_samples, dtype=np.float32)
# Normalize voice cleanly to -2 dBFS peak
v_peak = float(np.max(np.abs(voice))) + 1e-6
voice_norm = voice * (0.78 / v_peak)
mix[: len(voice_norm)] += voice_norm

# Subtle warm cinematic ambient music bed (kept gentle ~-20 dB under voice so narration shines!)
t_arr = np.arange(total_samples, dtype=np.float32) / sr
bed = np.zeros(total_samples, dtype=np.float32)

# Chord progression changes subtly per Act!
def add_pad(t0: float, t1: float, freqs: list[float], amp: float):
    s0 = max(0, int(t0 * sr))
    s1 = min(total_samples, int(t1 * sr))
    if s1 <= s0:
        return
    tt = t_arr[s0:s1] - t0
    sig = np.zeros(s1 - s0, dtype=np.float32)
    for f0 in freqs:
        sig += np.sin(2.0 * np.pi * f0 * tt) * 0.45 + np.sin(2.0 * np.pi * f0 * 1.003 * tt) * 0.25
    # Smooth fade in/out envelope
    env = np.ones(s1 - s0, dtype=np.float32)
    fade = min(int(1.8 * sr), (s1 - s0) // 3)
    if fade > 1:
        env[:fade] = np.linspace(0, 1, fade)
        env[-fade:] = np.linspace(1, 0, fade)
    bed[s0:s1] += sig * env * amp

# Act 1: Moody dark minor suspense pad
add_pad(0.0, t_month1, [110.0, 130.81, 164.81, 220.0], 0.032)
# Act 2: Light curious major-7th everyday bed
add_pad(t_month1, t_year1, [130.81, 164.81, 196.0, 246.94], 0.028)
# Act 3: Warm emotional golden-hour cinematic swell
add_pad(t_year1, t_tuesday, [146.83, 185.0, 220.0, 293.66], 0.038)
# Act 4: Quiet calm -> dramatic swell after DING!
add_pad(t_tuesday, t_ding, [130.81, 196.0], 0.018)
add_pad(t_notifs, t_end, [146.83, 220.0, 293.66, 369.99], 0.042)

mix += bed

# Targeted Movie SFX cues!
def add_sfx_tone(t_sec: float, dur: float, f_start: float, f_end: float, amp: float):
    s0 = max(0, int(t_sec * sr))
    s1 = min(total_samples, s0 + int(dur * sr))
    if s1 <= s0:
        return
    tt = np.linspace(0, dur, s1 - s0, dtype=np.float32)
    freqs = np.linspace(f_start, f_end, s1 - s0, dtype=np.float32)
    phase = 2.0 * np.pi * np.cumsum(freqs) / sr
    env = np.exp(-tt * (4.5 / max(0.05, dur)))
    mix[s0:s1] += np.sin(phase) * env * amp

# 1. Cold Open Digital Glitch & Wi-Fi Shatter drop!
add_sfx_tone(t_no_service, 0.55, 620.0, 58.0, 0.24)
# 2. Cafe "DECLINED" sharp card-terminal buzz
add_sfx_tone(t_cafe + 3.0, 0.28, 220.0, 180.0, 0.16)
# 3. Act 4 "Suddenly—ding!" crystal phone notification chime!
add_sfx_tone(t_ding, 0.75, 1318.5, 1318.5, 0.22)
add_sfx_tone(t_ding + 0.09, 0.65, 1760.0, 1760.0, 0.18)
# 4. 50,000 Notifications rapid comic chime flurry!
for k in range(14):
    add_sfx_tone(t_notifs + k * 0.11, 0.18, 980.0 + (k % 5) * 210.0, 980.0 + (k % 5) * 210.0, 0.12)

# Soft limiter & write 16-bit PCM WAV!
mix = np.tanh(mix * 1.05) * 0.94
pcm16 = (np.clip(mix, -1.0, 1.0) * 32767.0).astype(np.int16)
with wave.open(OUT_MIX_WAV, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(pcm16.tobytes())

print(f"Wrote master cinema audio mix: {OUT_MIX_WAV} ({t_end:.2f}s @ {sr}Hz)")
