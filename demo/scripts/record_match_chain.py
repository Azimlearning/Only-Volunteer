"""Record one Match Me conversation step by step through record.py, so each step's request body contains the exact
question that the replay will show. Usage: python -I record_match_chain.py <project dir> <record.py>"""
import json, os, pathlib, subprocess, sys

proj = pathlib.Path(sys.argv[1]); recorder = sys.argv[2]
plan_path = proj / "demo/plan.json"; data = proj / "demo-site/demo-data"
ANSWERS = ['Disaster relief and education for children', 'First aid, teaching and logistics',
           'Kuala Lumpur, on weekends for about 4 hours', 'Yes, that sounds right', 'No, that is everything', 'That is all']
sys.path.insert(0, str(pathlib.Path(recorder).parent))
from record import key_of  # same key function the recorder uses


def record(req):
    plan = json.loads(plan_path.read_text())
    if req not in plan["requests"]:
        plan["requests"].append(req)
        plan_path.write_text(json.dumps(plan, indent=2))
    subprocess.run([sys.executable, recorder, str(plan_path), "--out", str(data)], check=True,
                   stdout=subprocess.DEVNULL)
    idx = json.loads((data / "routes.json").read_text(encoding="utf-8"))
    e = idx["routes"][key_of("POST", req["path"], None, req["body"])]
    return json.loads((data / e["file"]).read_text(encoding="utf-8"))["result"]


history = []
for i in range(len(ANSWERS) + 1):
    r = record({"method": "POST", "path": "/getNextProfileQuestion", "body": {"data": {"conversationHistory": history}}})
    if r.get("done"):
        p = r.get("profile") or {}
        skills = p.get("skills") if isinstance(p.get("skills"), list) else []
        answers = {"skills": skills, "interests": skills,
                   "availability": "" if p.get("availability") is None else str(p.get("availability")),
                   "location": "Kuala Lumpur", "causes": p.get("causes") if isinstance(p.get("causes"), list) else []}
        print("profile:", json.dumps(p))
        m = record({"method": "POST", "path": "/runMatchAssessment", "body": {"data": {"userId": "demo-visitor", "answers": answers}}})
        for t in (m.get("topMatches") or [])[:5]:
            print("  match:", t.get("title"), t.get("matchScore") or t.get("score"), "|", str(t.get("matchExplanation") or t.get("explanation"))[:110])
        break
    q = r.get("question")
    print(f"Q{i + 1}: {q}\nA{i + 1}: {ANSWERS[i] if i < len(ANSWERS) else '(out of answers)'}")
    if i >= len(ANSWERS):
        sys.exit("profiler never finished")
    history = history + [{"role": "model", "content": q}, {"role": "user", "content": ANSWERS[i]}]
