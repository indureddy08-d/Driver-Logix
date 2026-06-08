"""
Distance resolution layer.

Abstracts the distance source so the rest of the codebase never
cares whether we're using a lookup table, Google Maps, HERE, or
any other provider. Swap the provider here — nothing else changes.
"""
from __future__ import annotations

# City-pair lookup (miles). Keys are always alphabetically sorted tuples.
_DISTANCE_TABLE: dict[tuple[str, str], float] = {
    # ── US city pairs ──────────────────────────────────────────────────────────
    ("chicago, il",      "new york, ny"):       790,
    ("chicago, il",      "los angeles, ca"):   2015,
    ("chicago, il",      "dallas, tx"):         920,
    ("chicago, il",      "miami, fl"):         1380,
    ("chicago, il",      "seattle, wa"):       2065,
    ("chicago, il",      "denver, co"):        1005,
    ("chicago, il",      "atlanta, ga"):        720,
    ("new york, ny",     "los angeles, ca"):   2790,
    ("new york, ny",     "miami, fl"):         1280,
    ("dallas, tx",       "new york, ny"):      1550,
    ("los angeles, ca",  "seattle, wa"):       1140,
    ("los angeles, ca",  "dallas, tx"):        1435,
    ("los angeles, ca",  "denver, co"):        1020,
    ("dallas, tx",       "miami, fl"):         1310,
    ("dallas, tx",       "denver, co"):         780,
    ("dallas, tx",       "atlanta, ga"):        780,
    ("miami, fl",        "atlanta, ga"):        660,
    ("denver, co",       "seattle, wa"):       1320,
    ("atlanta, ga",      "new york, ny"):       870,
    ("boston, ma",       "new york, ny"):       215,
    ("boston, ma",       "chicago, il"):        980,
    ("phoenix, az",      "los angeles, ca"):    370,
    ("phoenix, az",      "dallas, tx"):        1070,
    ("phoenix, az",      "denver, co"):         600,
    ("las vegas, nv",    "los angeles, ca"):    270,
    ("las vegas, nv",    "denver, co"):         750,
    ("minneapolis, mn",  "chicago, il"):        410,
    ("minneapolis, mn",  "denver, co"):         920,
    ("kansas city, mo",  "chicago, il"):        500,
    ("kansas city, mo",  "dallas, tx"):         490,
    ("kansas city, mo",  "denver, co"):         600,
    ("st. louis, mo",    "chicago, il"):        300,
    ("st. louis, mo",    "dallas, tx"):         630,
    ("nashville, tn",    "atlanta, ga"):        250,
    ("nashville, tn",    "chicago, il"):        470,
    ("charlotte, nc",    "atlanta, ga"):        245,
    ("charlotte, nc",    "new york, ny"):       630,
    ("memphis, tn",      "dallas, tx"):         450,
    ("memphis, tn",      "chicago, il"):        530,
    ("indianapolis, in", "chicago, il"):        180,
    ("indianapolis, in", "new york, ny"):       790,
    ("columbus, oh",     "chicago, il"):        360,
    ("columbus, oh",     "new york, ny"):       500,
    ("detroit, mi",      "chicago, il"):        280,
    ("detroit, mi",      "new york, ny"):       600,
    ("cleveland, oh",    "chicago, il"):        345,
    ("cleveland, oh",    "new york, ny"):       460,
    ("pittsburgh, pa",   "new york, ny"):       370,
    ("pittsburgh, pa",   "chicago, il"):        460,
    ("baltimore, md",    "new york, ny"):       190,
    ("baltimore, md",    "chicago, il"):        700,
    ("philadelphia, pa", "new york, ny"):        95,
    ("philadelphia, pa", "chicago, il"):        760,
    ("washington, dc",   "new york, ny"):       225,
    ("washington, dc",   "chicago, il"):        700,
    ("portland, or",     "seattle, wa"):        175,
    ("portland, or",     "los angeles, ca"):    960,
    ("sacramento, ca",   "los angeles, ca"):    385,
    ("san francisco, ca","los angeles, ca"):    380,
    ("san francisco, ca","seattle, wa"):        810,
    ("san diego, ca",    "los angeles, ca"):    120,
    ("albuquerque, nm",  "dallas, tx"):         650,
    ("albuquerque, nm",  "denver, co"):         450,
    ("salt lake city, ut","denver, co"):        525,
    ("salt lake city, ut","las vegas, nv"):     420,
    ("omaha, ne",        "chicago, il"):        460,
    ("omaha, ne",        "denver, co"):         540,
    ("tulsa, ok",        "dallas, tx"):         260,
    ("tulsa, ok",        "kansas city, mo"):    250,
    ("oklahoma city, ok","dallas, tx"):         200,
    ("oklahoma city, ok","denver, co"):         560,
    ("louisville, ky",   "chicago, il"):        300,
    ("louisville, ky",   "atlanta, ga"):        420,
    ("birmingham, al",   "atlanta, ga"):        150,
    ("birmingham, al",   "nashville, tn"):      190,
    ("jackson, ms",      "memphis, tn"):        210,
    ("jackson, ms",      "new orleans, la"):    185,
    ("new orleans, la",  "dallas, tx"):         505,
    ("new orleans, la",  "miami, fl"):          860,
    ("houston, tx",      "dallas, tx"):         240,
    ("houston, tx",      "new orleans, la"):    350,
    ("san antonio, tx",  "dallas, tx"):         275,
    ("san antonio, tx",  "houston, tx"):        200,
    ("el paso, tx",      "dallas, tx"):         625,
    ("el paso, tx",      "albuquerque, nm"):    265,
    ("raleigh, nc",      "charlotte, nc"):      165,
    ("raleigh, nc",      "new york, ny"):       530,
    ("richmond, va",     "washington, dc"):     110,
    ("richmond, va",     "new york, ny"):       340,
    ("norfolk, va",      "washington, dc"):     200,
    ("buffalo, ny",      "new york, ny"):       370,
    ("buffalo, ny",      "chicago, il"):        540,
    ("albany, ny",       "new york, ny"):       150,
    ("hartford, ct",     "new york, ny"):       115,
    ("providence, ri",   "new york, ny"):       180,
    ("portland, me",     "boston, ma"):         110,
    ("burlington, vt",   "boston, ma"):         215,
    ("manchester, nh",   "boston, ma"):          55,

    # ── Indian city pairs (km converted to miles: km × 0.621371) ──────────────
    # Karnataka
    ("bengaluru, karnataka",  "mysuru, karnataka"):           90,
    ("bengaluru, karnataka",  "hubballi, karnataka"):        263,
    ("bengaluru, karnataka",  "belagavi, karnataka"):        502,
    ("bengaluru, karnataka",  "mangaluru, karnataka"):       352,
    ("bengaluru, karnataka",  "davangere, karnataka"):       268,
    ("bengaluru, karnataka",  "shivamogga, karnataka"):      277,
    ("bengaluru, karnataka",  "tumakuru, karnataka"):         70,
    ("bengaluru, karnataka",  "kalaburagi, karnataka"):      620,
    ("hubballi, karnataka",   "belagavi, karnataka"):        100,
    ("hubballi, karnataka",   "davangere, karnataka"):       100,
    ("hubballi, karnataka",   "gadag, karnataka"):            57,
    ("hubballi, karnataka",   "dharwad, karnataka"):          20,
    ("hubballi, karnataka",   "bengaluru, karnataka"):       263,
    ("belagavi, karnataka",   "dharwad, karnataka"):          80,
    ("belagavi, karnataka",   "pune, maharashtra"):          360,
    ("belagavi, karnataka",   "kolhapur, maharashtra"):      110,
    ("belagavi, karnataka",   "bengaluru, karnataka"):       502,
    # Maharashtra
    ("mumbai, maharashtra",   "pune, maharashtra"):          150,
    ("mumbai, maharashtra",   "nashik, maharashtra"):        165,
    ("mumbai, maharashtra",   "nagpur, maharashtra"):        835,
    ("mumbai, maharashtra",   "aurangabad, maharashtra"):    335,
    ("mumbai, maharashtra",   "kolhapur, maharashtra"):      375,
    ("pune, maharashtra",     "nashik, maharashtra"):        210,
    ("pune, maharashtra",     "nagpur, maharashtra"):        700,
    ("pune, maharashtra",     "kolhapur, maharashtra"):      230,
    ("pune, maharashtra",     "solapur, maharashtra"):       250,
    ("pune, maharashtra",     "aurangabad, maharashtra"):    235,
    # Tamil Nadu
    ("chennai, tamil nadu",   "coimbatore, tamil nadu"):     500,
    ("chennai, tamil nadu",   "madurai, tamil nadu"):        460,
    ("chennai, tamil nadu",   "trichy, tamil nadu"):         330,
    ("chennai, tamil nadu",   "salem, tamil nadu"):          340,
    ("coimbatore, tamil nadu","madurai, tamil nadu"):        210,
    # Telangana / Andhra Pradesh
    ("hyderabad, telangana",  "vijayawada, andhra pradesh"): 275,
    ("hyderabad, telangana",  "warangal, telangana"):        145,
    ("hyderabad, telangana",  "bengaluru, karnataka"):       570,
    ("hyderabad, telangana",  "chennai, tamil nadu"):        625,
    ("hyderabad, telangana",  "pune, maharashtra"):          560,
    ("vijayawada, andhra pradesh","visakhapatnam, andhra pradesh"): 350,
    # Delhi / NCR
    ("delhi, ncr",            "jaipur, rajasthan"):          280,
    ("delhi, ncr",            "agra, uttar pradesh"):        230,
    ("delhi, ncr",            "chandigarh, punjab"):         250,
    ("delhi, ncr",            "lucknow, uttar pradesh"):     555,
    ("delhi, ncr",            "amritsar, punjab"):           450,
    ("delhi, ncr",            "mumbai, maharashtra"):       1415,
    # Gujarat
    ("ahmedabad, gujarat",    "surat, gujarat"):             265,
    ("ahmedabad, gujarat",    "vadodara, gujarat"):          110,
    ("ahmedabad, gujarat",    "rajkot, gujarat"):            215,
    ("ahmedabad, gujarat",    "mumbai, maharashtra"):        530,
    # West Bengal
    ("kolkata, west bengal",  "patna, bihar"):               600,
    ("kolkata, west bengal",  "bhubaneswar, odisha"):        440,
    ("kolkata, west bengal",  "siliguri, west bengal"):      570,
    # Rajasthan
    ("jaipur, rajasthan",     "jodhpur, rajasthan"):         335,
    ("jaipur, rajasthan",     "udaipur, rajasthan"):         395,
    ("jaipur, rajasthan",     "kota, rajasthan"):            245,
    # Uttar Pradesh
    ("lucknow, uttar pradesh","varanasi, uttar pradesh"):    320,
    ("lucknow, uttar pradesh","kanpur, uttar pradesh"):       80,
    ("lucknow, uttar pradesh","agra, uttar pradesh"):        365,
    # Punjab / Haryana
    ("chandigarh, punjab",    "amritsar, punjab"):           230,
    ("chandigarh, punjab",    "ludhiana, punjab"):            95,
}

# ── Alias resolver — maps common abbreviations/variants to canonical names ────
# Allows "MK Hubballi, Karnataka" or "Hubli" to resolve correctly.
_ALIASES: dict[str, str] = {
    # Hubballi variants
    "hubli, karnataka":            "hubballi, karnataka",
    "hubli-dharwad, karnataka":    "hubballi, karnataka",
    "mk hubballi, karnataka":      "hubballi, karnataka",
    "mk hubballi, karnatak":       "hubballi, karnataka",
    "hubballi dharwad, karnataka": "hubballi, karnataka",
    "dharwad, karnataka":          "hubballi, karnataka",
    # Bengaluru variants
    "bangalore, karnataka":        "bengaluru, karnataka",
    "bangalore, india":            "bengaluru, karnataka",
    "bengaluru, india":            "bengaluru, karnataka",
    "bengaluru":                   "bengaluru, karnataka",
    "bangalore":                   "bengaluru, karnataka",
    # Mumbai variants
    "bombay, maharashtra":         "mumbai, maharashtra",
    "mumbai, india":               "mumbai, maharashtra",
    "mumbai":                      "mumbai, maharashtra",
    # Delhi variants
    "new delhi, ncr":              "delhi, ncr",
    "new delhi":                   "delhi, ncr",
    "delhi":                       "delhi, ncr",
    "delhi, india":                "delhi, ncr",
    # Chennai variants
    "madras, tamil nadu":          "chennai, tamil nadu",
    "chennai":                     "chennai, tamil nadu",
    # Kolkata variants
    "calcutta, west bengal":       "kolkata, west bengal",
    "kolkata":                     "kolkata, west bengal",
    # Hyderabad variants
    "hyderabad, andhra pradesh":   "hyderabad, telangana",
    "hyderabad":                   "hyderabad, telangana",
    # Pune variants
    "pune, india":                 "pune, maharashtra",
    "pune":                        "pune, maharashtra",
    # Belagavi variants
    "belgaum, karnataka":          "belagavi, karnataka",
    "belgaum":                     "belagavi, karnataka",
    "belagavi":                    "belagavi, karnataka",
    # Hubballi short
    "hubballi":                    "hubballi, karnataka",
    "hubli":                       "hubballi, karnataka",
}


def get_distance(origin: str, destination: str) -> float:
    """
    Return driving distance in miles between two locations.

    Normalises input to lowercase + stripped, resolves known aliases
    (e.g. 'MK Hubballi, Karnataka' -> 'Hubballi, Karnataka'),
    tries the lookup table, and falls back to a conservative default
    if the pair is unknown.
    """
    # Normalise the table keys once at first call so both orderings work
    global _DISTANCE_TABLE
    _DISTANCE_TABLE = {
        tuple(sorted(k)): v for k, v in _DISTANCE_TABLE.items()
    }

    def _norm(loc: str) -> str:
        v = loc.lower().strip()
        return _ALIASES.get(v, v)

    o = _norm(origin)
    d = _norm(destination)

    if o == d:
        return 0.0

    key = tuple(sorted([o, d]))
    distance = _DISTANCE_TABLE.get(key)

    if distance is not None:
        return float(distance)

    import logging
    logging.getLogger(__name__).warning(
        "Distance not found for pair (%s, %s) — using fallback 500 miles", o, d
    )
    return 500.0
