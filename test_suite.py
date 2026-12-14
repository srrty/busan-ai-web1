import sys
import os

sys.path.insert(0, 'backend')
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)

with open('test_results.txt', 'w', encoding='utf-8') as f:
    f.write("=== 1. Test GET / ===\n")
    r = client.get("/")
    f.write(f"Status: {r.status_code}, Content-Type: {r.headers.get('content-type')}\n\n")

    f.write("=== 2. Test GET /api/stations ===\n")
    r = client.get("/api/stations")
    data = r.json()
    f.write(f"Total: {data['totalCount']}, Normal: {data['normalCount']}, Stale: {data['staleCount']}\n")
    f.write(f"Summary Character: {data['summaryCharacter']}\n\n")

    f.write("=== 3. Test GET /api/stations/00-600-0005 (광안리해수욕장) ===\n")
    r = client.get("/api/stations/00-600-0005")
    detail = r.json()
    f.write(f"Station: {detail['station']['siteName']}, Speed: {detail['station']['windSpeed1m']}, ObsrDt: {detail['station']['obsrDt']}\n")
    f.write(f"Weather: {detail['weather']}\n")
    f.write(f"Character: {detail['character']}\n\n")

    f.write("=== 4. Test POST /api/chat (단일 관측소 질문) ===\n")
    r = client.post("/api/chat", json={"question": "광안리해수욕장 바람 상태 알려줘", "selectedSiteCode": "00-600-0005"})
    chat_res = r.json()
    f.write(f"AI Answer:\n{chat_res['answer']}\n\n")
    f.write(f"Reliability Notice: {chat_res['reliabilityNotice']}\n\n")

    f.write("=== 5. Test POST /api/chat (두 관측소 비교 질문) ===\n")
    r = client.post("/api/chat", json={"question": "광안리와 다대포의 풍속을 비교해줘"})
    f.write(f"Comparison AI Answer:\n{r.json()['answer']}\n")

print("All tests executed successfully.")
