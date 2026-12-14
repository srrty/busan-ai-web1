import sys
sys.path.insert(0, 'backend')
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)

print("=== 1. Test Static Serve ===")
r = client.get("/")
assert r.status_code == 200
print("Index.html served successfully!")

print("\n=== 2. Test Point Analysis ===")
r = client.get("/api/location/analysis?lat=35.1587&lng=129.1603&name=해운대해변")
assert r.status_code == 200
data = r.json()
print("Location:", data["locationName"])
print("Nearest Station:", data["nearestStation"]["siteName"], f"({data['distanceKm']} km)")
print("Weather Temp:", data["weather"]["temperature"] if data["weather"] else "None")
print("Precipitation:", data["weather"]["precipitation"] if data["weather"] else "None")
print("Character Mood:", data["character"]["mood"])
print("Character Title:", data["character"]["title"])
print("AI Summary:\n", data["aiSummary"])
print("\nAll tests PASSED!")
