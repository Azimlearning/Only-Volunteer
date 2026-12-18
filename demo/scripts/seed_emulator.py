"""Copy OnlyVolunteer's publicly readable Firestore collections into the local Firestore emulator,
add an invented demo-visitor user, and flag anything that looks like personal data.
Usage: python -I seed_emulator.py <firebase web api key>"""
import json, re, sys, urllib.request

PROJECT = "onlyvolunteer-e3066"
KEY = sys.argv[1]
PROD = f"https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents"
EMU = f"http://127.0.0.1:8080/v1/projects/{PROJECT}/databases/(default)/documents"
COLLS = ["aid_resources", "donation_drives", "micro_donations", "volunteer_listings",
         "e_certificates", "alerts", "feed_posts", "feed_comments"]
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
PHONE = re.compile(r"(\+?6?01\d[- ]?\d{3,4}[- ]?\d{4})")


def get(url):
    with urllib.request.urlopen(url) as r:
        return json.load(r)


def post(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "Authorization": "Bearer owner"})
    with urllib.request.urlopen(req) as r:
        return r.status


def walk_strings(v):
    if isinstance(v, dict):
        for k, x in v.items():
            yield from walk_strings(x)
    elif isinstance(v, list):
        for x in v:
            yield from walk_strings(x)
    elif isinstance(v, str):
        yield v


flags = []
for c in COLLS:
    docs, token = [], None
    while True:
        url = f"{PROD}/{c}?pageSize=300&key={KEY}" + (f"&pageToken={token}" if token else "")
        try:
            d = get(url)
        except Exception as e:
            print(c, "read failed:", e)
            break
        docs += d.get("documents", [])
        token = d.get("nextPageToken")
        if not token:
            break
    for doc in docs:
        doc_id = doc["name"].rsplit("/", 1)[1]
        for s in walk_strings(doc.get("fields", {})):
            for m in EMAIL.findall(s) + PHONE.findall(s):
                flags.append((c, doc_id, m))
        post(f"{EMU}/{c}?documentId={doc_id}", {"fields": doc.get("fields", {})})
    print(f"{c}: {len(docs)} copied")

# Invented visitor profile (no real person).
visitor = {
    "email": {"stringValue": "visitor@demo.onlyvolunteer"},
    "displayName": {"stringValue": "Demo Visitor"},
    "role": {"stringValue": "volunteer"},
    "location": {"stringValue": "Kuala Lumpur"},
    "skills": {"arrayValue": {"values": [{"stringValue": s} for s in ["First aid", "Teaching", "Logistics"]]}},
    "interests": {"arrayValue": {"values": [{"stringValue": s} for s in ["Disaster relief", "Education"]]}},
    "points": {"integerValue": "120"},
}
post(f"{EMU}/users?documentId=demo-visitor", {"fields": visitor})
print("users/demo-visitor created")
# Invented activity: 14 hours and RM 150, the numbers lib/core/demo.dart shows for the visitor.
for i, h in enumerate([6, 4.5, 3.5]):
    post(f"{EMU}/attendances?documentId=demo-att-{i}", {"fields": {"userId": {"stringValue": "demo-visitor"},
         "hours": {"doubleValue": h}, "verified": {"booleanValue": True}}})
for i, a in enumerate([100, 50]):
    post(f"{EMU}/donations?documentId=demo-don-{i}", {"fields": {"userId": {"stringValue": "demo-visitor"},
         "amount": {"doubleValue": a}}})
print("visitor activity created: 14 h, RM 150")
print("\nPossible personal data:")
for f in sorted(set(flags)):
    print("  ", *f)
