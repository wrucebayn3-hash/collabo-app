import json
import os

BENCH = {
    "instagram": {
        "nano":  {"followers": [1000, 10000],   "typical": [2.0, 6.0], "median": 3.8, "verify": [0.8, 12.0]},
        "micro": {"followers": [10000, 50000],  "typical": [1.5, 4.0], "median": 2.4, "verify": [0.5, 9.0]},
        "mid":   {"followers": [50000, 250000], "typical": [1.0, 3.0], "median": 1.6, "verify": [0.3, 7.0]},
    },
    "tiktok": {
        "nano":  {"followers": [1000, 10000],   "typical": [4.0, 9.0], "median": 6.0, "verify": [1.5, 18.0]},
        "micro": {"followers": [10000, 50000],  "typical": [3.0, 7.0], "median": 4.5, "verify": [1.0, 15.0]},
        "mid":   {"followers": [50000, 250000], "typical": [2.0, 6.0], "median": 3.5, "verify": [0.8, 12.0]},
    },
    "youtube": {
        "nano":  {"followers": [1000, 10000],   "typical": [2.0, 6.0], "median": 3.5, "verify": [0.5, 12.0]},
        "micro": {"followers": [10000, 50000],  "typical": [1.0, 4.0], "median": 2.0, "verify": [0.3, 9.0]},
        "mid":   {"followers": [50000, 250000], "typical": [0.8, 3.0], "median": 1.5, "verify": [0.2, 7.0]},
    },
}
BASE_AED = {
    "instagram": {"nano": 400,  "micro": 1500, "mid": 4000},
    "tiktok":    {"nano": 450,  "micro": 1700, "mid": 4500},
    "youtube":   {"nano": 600,  "micro": 2500, "mid": 7000},
}
DELIVERABLE_MULT = {"story": 0.4, "post": 1.0, "reel": 1.2, "tiktok": 1.0, "short": 1.0,
                    "video": 1.0, "ugc_video": 0.8, "photo_set": 0.9}
NICHE_MULT = {"Food & Dining": 1.0, "Fashion": 1.1, "Beauty": 1.1, "Fitness & Wellness": 1.0,
              "Travel & Hospitality": 1.1, "Tech & Gaming": 1.05, "Real Estate": 1.3,
              "Automotive": 1.3, "Lifestyle & Family": 1.0, "Luxury": 1.35}
USAGE_MULT = {"organic_only": 1.0, "paid_ads_30d": 1.3, "paid_ads_90d": 1.5, "perpetual": 2.0}


def tier(followers):
    if followers < 10000:
        return "nano"
    if followers < 50000:
        return "micro"
    return "mid"


def suggest_price(platform, followers, er, niche, deliverable="post", qty=1, usage="organic_only"):
    t = tier(followers)
    b = BENCH[platform][t]
    eng_mult = max(0.7, min(1.4, er / b["median"]))
    mid = (BASE_AED[platform][t] * DELIVERABLE_MULT[deliverable] * NICHE_MULT[niche]
           * eng_mult * USAGE_MULT[usage] * qty)
    lo, hi = mid * 0.8, mid * 1.2
    r = lambda x: int(round(x / 50.0) * 50)
    return r(lo), r(hi)


def is_verified(platform, followers, er, has_stats=True):
    if not has_stats:
        return False
    v = BENCH[platform][tier(followers)]["verify"]
    return v[0] <= er <= v[1]


C = [
    ("Layla Haddad", "layla.eats.dxb", "instagram", "Food & Dining", 38200, 3.1, "Dubai", ["en", "ar"], True, [], ["Hidden karak spots in Satwa", "Brunch ranking: JBR vs DIFC", "Ramadan iftar tasting tour"]),
    ("Omar Siddiqui", "omarcooks", "tiktok", "Food & Dining", 7400, 7.8, "Sharjah", ["en", "ar", "ur"], True, [], ["60-second machboos", "AED 20 lunch challenge", "Street food in Al Qasba"]),
    ("Noor Al Mansoori", "noor.style", "instagram", "Fashion", 92500, 1.9, "Abu Dhabi", ["ar", "en"], True, ["Luxury"], ["Modest Eid lookbook", "Abaya styling 5 ways", "Behind the scenes: Fashion Week"]),
    ("Priya Menon", "priyaglows", "instagram", "Beauty", 24800, 2.8, "Dubai", ["en", "ml"], True, [], ["Summer-proof makeup in 45°C", "Drugstore vs luxury dupes", "Skincare for hard water"]),
    ("Karim Fawzi", "karimlifts", "tiktok", "Fitness & Wellness", 41000, 5.2, "Dubai", ["ar", "en"], True, [], ["Kite Beach sunrise workout", "Gym myths busted", "Meal prep under AED 100"]),
    ("Sara Johansson", "sara.wanders.uae", "instagram", "Travel & Hospitality", 67300, 1.7, "Dubai", ["en"], True, [], ["Staycation guide: Hatta", "Desert glamping review", "Musandam day trip"]),
    ("Ahmed Rashid", "techwithahmed", "youtube", "Tech & Gaming", 58000, 2.2, "Abu Dhabi", ["ar", "en"], True, [], ["iPhone vs Galaxy in UAE heat", "Best budget laptop 2026", "Gaming setup tour"]),
    ("Hessa Al Ketbi", "hessa.homes", "instagram", "Real Estate", 15600, 2.6, "Dubai", ["ar", "en"], True, [], ["Off-plan explained in 60s", "Dubai Hills villa tour", "Renting vs buying in 2026"]),
    ("Faisal Qureshi", "fq.drives", "youtube", "Automotive", 112000, 1.4, "Dubai", ["en", "ar"], True, [], ["Supercar Sunday at Jumeirah", "Used-car buying checklist", "EV road trip to Fujairah"]),
    ("Mariam Saleh", "mariam.mama", "instagram", "Lifestyle & Family", 8900, 4.6, "Ajman", ["ar", "en"], False, [], ["Weekend with toddlers in Ajman", "School-run routine", "Kid-friendly cafés"]),
    ("Daniel Okafor", "dan.ugc", "tiktok", "Beauty", 5600, 6.4, "Dubai", ["en"], True, ["Lifestyle & Family"], ["UGC unboxing: serum", "Get ready with me", "Honest product test"]),
    ("Reem Abdullah", "reem.riyadh.bites", "instagram", "Food & Dining", 44100, 2.9, "Riyadh", ["ar"], False, [], ["Boulevard food trucks", "Saudi coffee guide", "New openings this week"]),
    ("Yousef Darwish", "yousef.fit", "instagram", "Fitness & Wellness", 13200, 0.3, "Dubai", ["ar", "en"], True, [], ["Transformation story", "Home workout", "Protein review"]),
    ("Aisha Kapoor", "aisha.luxe", "instagram", "Luxury", 158000, 1.2, "Dubai", ["en", "hi"], True, ["Fashion"], ["Watch collection tour", "Burj Al Arab suite review", "Designer haul"]),
    ("Tariq Nasser", "tariq.trips", "tiktok", "Travel & Hospitality", 23500, 4.1, "Abu Dhabi", ["ar", "en"], True, [], ["Saadiyat in 24 hours", "Cheapest flights hack", "Hidden wadis"]),
    ("Lina Barakat", "lina.makeup.ae", "tiktok", "Beauty", 76000, 3.3, "Sharjah", ["ar", "en"], True, ["Fashion"], ["Bridal makeup timelapse", "Arabic eyeliner tutorial", "Foundation shade match"]),
    ("Chris Mendes", "chris.games", "youtube", "Tech & Gaming", 9300, 4.0, "Dubai", ["en", "pt"], False, [], ["Mobile gaming tier list", "Controller review", "Esports in the Gulf"]),
    ("Fatima Zahra", "fatima.cafes", "tiktok", "Food & Dining", 18700, 5.6, "Dubai", ["ar", "fr", "en"], True, [], ["Specialty coffee crawl Al Quoz", "Rating viral desserts", "Café opening vlog"]),
    ("Jamal Hussein", "jamal.motors", "instagram", "Automotive", 31000, 14.5, "Abu Dhabi", ["ar"], True, [], ["Drift session", "Car mod reveal", "Classic car meet"]),
    ("Hana Yamamoto", "hana.snaps.dxb", "instagram", "Lifestyle & Family", 6200, 3.9, "Dubai", ["en", "ja"], True, ["Travel & Hospitality"], ["Golden hour at Al Seef", "Photo walk: Alserkal", "Minimal flat tour"]),
]

DELIV = {"instagram": "reel", "tiktok": "tiktok", "youtube": "video"}
creators = []
for i, (name, handle, plat, niche, fol, er, city, langs, permit, extra, posts) in enumerate(C, 1):
    t = tier(fol)
    lo, hi = suggest_price(plat, fol, er, niche, DELIV[plat])
    uae = city != "Riyadh"
    creators.append({
        "id": f"c{i:02d}",
        "name": name,
        "handle": "@" + handle,
        "avatar": f"https://api.dicebear.com/9.x/notionists/svg?seed={handle}",
        "platform": plat,
        "niches": [niche] + extra,
        "tier": t,
        "followers": fol,
        "engagement_rate": er,
        "benchmark_band": BENCH[plat][t]["typical"],
        "verified_stats": is_verified(plat, fol, er),
        "location": {"city": city, "country": "AE" if uae else "SA"},
        "languages": langs,
        "audience_locations": ({"AE": 58, "SA": 14, "IN": 9, "Other": 19} if uae else {"SA": 71, "AE": 11, "KW": 6, "Other": 12}),
        "permit_number": (f"AP-2026-{100200 + i * 37}" if permit and uae else None),
        "permit_verified": bool(permit and uae and i % 4 != 0),
        "starting_price_aed": lo,
        "suggested_range_aed": [lo, hi],
        "top_posts": [{"title": p, "type": DELIV[plat], "engagement_rate": round(er * m, 1)}
                      for p, m in zip(posts, (1.6, 1.3, 1.1))],
        "packages": [
            {"title": f"1 × {DELIV[plat]}", "price_aed": lo, "turnaround_days": 5},
            {"title": f"3 × {DELIV[plat]} + stories", "price_aed": int(round(lo * 2.6 / 50) * 50), "turnaround_days": 10},
        ],
    })

brands = [
    {"id": "b1", "company_name": "Qahwa & Co.", "industry": "Food & Dining", "city": "Dubai", "website": "qahwa.example"},
    {"id": "b2", "company_name": "Sahara Skin", "industry": "Beauty", "city": "Dubai", "website": "saharaskin.example"},
    {"id": "b3", "company_name": "Marina Motors", "industry": "Automotive", "city": "Abu Dhabi", "website": "marinamotors.example"},
    {"id": "b4", "company_name": "PulseFit Studios", "industry": "Fitness & Wellness", "city": "Dubai", "website": "pulsefit.example"},
    {"id": "b5", "company_name": "Dune Stays", "industry": "Travel & Hospitality", "city": "Ras Al Khaimah", "website": "dunestays.example"},
]
jobs = [
    {"id": "j1", "brand_id": "b1", "title": "3 TikToks for our café launch in Dubai", "niche": "Food & Dining", "deliverables": "3 × TikTok, 1 × story set", "budget_min": 3000, "budget_max": 6000, "deadline_days": 14, "location": "Dubai", "language": "ar/en"},
    {"id": "j2", "brand_id": "b2", "title": "UGC videos for summer SPF launch", "niche": "Beauty", "deliverables": "4 × UGC video (no posting)", "budget_min": 1500, "budget_max": 3500, "deadline_days": 10, "location": "Remote (UAE)", "language": "en"},
    {"id": "j3", "brand_id": "b3", "title": "EV test-drive review", "niche": "Automotive", "deliverables": "1 × YouTube video, 2 × reels", "budget_min": 8000, "budget_max": 15000, "deadline_days": 21, "location": "Abu Dhabi", "language": "en/ar"},
    {"id": "j4", "brand_id": "b4", "title": "30-day challenge ambassadors", "niche": "Fitness & Wellness", "deliverables": "4 × reels over 4 weeks", "budget_min": 4000, "budget_max": 8000, "deadline_days": 30, "location": "Dubai", "language": "ar/en"},
    {"id": "j5", "brand_id": "b5", "title": "Desert glamping weekend stay", "niche": "Travel & Hospitality", "deliverables": "1 × reel, 5 × stories, photo set", "budget_min": 2500, "budget_max": 5000, "deadline_days": 20, "location": "Ras Al Khaimah", "language": "en"},
    {"id": "j6", "brand_id": "b1", "title": "Ramadan menu photo set", "niche": "Food & Dining", "deliverables": "15 edited photos", "budget_min": 2000, "budget_max": 4000, "deadline_days": 12, "location": "Dubai", "language": "any"},
    {"id": "j7", "brand_id": "b2", "title": "Arabic-speaking beauty creator for tutorial", "niche": "Beauty", "deliverables": "1 × reel tutorial", "budget_min": 2500, "budget_max": 6000, "deadline_days": 14, "location": "UAE", "language": "ar"},
    {"id": "j8", "brand_id": "b4", "title": "Gym opening event coverage", "niche": "Fitness & Wellness", "deliverables": "Event attendance, 2 × TikTok", "budget_min": 1500, "budget_max": 3000, "deadline_days": 7, "location": "Dubai", "language": "en"},
]
deals = [
    {"id": "d1", "brand_id": "b4", "creator_id": "c02", "job_id": "j8", "amount_aed": 1800, "status": "in_progress", "escrow": "held"},
    {"id": "d2", "brand_id": "b2", "creator_id": "c04", "job_id": "j7", "amount_aed": 3200, "status": "delivered", "escrow": "held"},
]

os.makedirs("data", exist_ok=True)
seed = {"_note": "All creators and brands are fictional. Stats are indicative, modelled on 2026 public benchmarks.",
        "benchmarks": BENCH, "pricing": {"base_aed": BASE_AED, "deliverable_mult": DELIVERABLE_MULT,
                                         "niche_mult": NICHE_MULT, "usage_mult": USAGE_MULT,
                                         "engagement_mult_clamp": [0.7, 1.4], "range_spread": 0.2},
        "creators": creators, "brands": brands, "jobs": jobs, "deals": deals}
with open("data/seed.json", "w", encoding="utf-8") as f:
    json.dump(seed, f, indent=2, ensure_ascii=False)
# Sanity checks (expected): 18/20 verified; unverified = @yousef.fit, @jamal.motors;
# 3 TikToks for c18 -> (5100, 7600)
print("verified:", sum(c["verified_stats"] for c in creators))
print("demo price:", suggest_price("tiktok", 18700, 5.6, "Food & Dining", "tiktok", qty=3))
