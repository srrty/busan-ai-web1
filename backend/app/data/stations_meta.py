"""
부산 공공 관측소 메타데이터 정보
원칙: 관측소의 실제 검증된 지리 좌표 및 행정구역 매핑.
출처: 부산광역시 공공데이터포털 및 국가공간정보포털 검증 좌표.
"""

WIND_STATIONS_META = {
    "00-600-0001": {
        "siteCode": "00-600-0001",
        "siteName": "임랑해수욕장",
        "district": "기장군",
        "lat": 35.3188,
        "lng": 129.2638,
        "address": "부산광역시 기장군 장안읍 임랑리",
        "description": "기장군 해안가 관측소 (해풍 및 파고 관측 연계)",
        "hasCoordinate": True
    },
    "00-600-0002": {
        "siteCode": "00-600-0002",
        "siteName": "칠암마을",
        "district": "기장군",
        "lat": 35.2974,
        "lng": 129.2612,
        "address": "부산광역시 기장군 일광읍 칠암리",
        "description": "일광 칠암항 일대 어촌 및 연안 바람 관측소",
        "hasCoordinate": True
    },
    "00-600-0003": {
        "siteCode": "00-600-0003",
        "siteName": "두호마을",
        "district": "기장군",
        "lat": 35.2015,
        "lng": 129.2291,
        "address": "부산광역시 기장군 기장읍 시랑리 두호",
        "description": "오시리아 및 기장 남부 연안 관측소",
        "hasCoordinate": True
    },
    "00-600-0004": {
        "siteCode": "00-600-0004",
        "siteName": "공수마을",
        "district": "기장군",
        "lat": 35.1878,
        "lng": 129.2155,
        "address": "부산광역시 기장군 기장읍 시랑리 공수마을",
        "description": "송정해수욕장 인근 연안 관측소",
        "hasCoordinate": True
    },
    "00-600-0005": {
        "siteCode": "00-600-0005",
        "siteName": "광안리해수욕장",
        "district": "수영구",
        "lat": 35.1532,
        "lng": 129.1189,
        "address": "부산광역시 수영구 광안해변로 219",
        "description": "광안대교 및 광안리 해변 대표 관광지 관측소",
        "hasCoordinate": True
    },
    "00-600-0006": {
        "siteCode": "00-600-0006",
        "siteName": "감만시민공원",
        "district": "남구",
        "lat": 35.1197,
        "lng": 129.0716,
        "address": "부산광역시 남구 감만동 감만시민부두공원",
        "description": "부산항 북항 인근 항만 및 연안 바람 관측소",
        "hasCoordinate": True
    },
    "00-600-0007": {
        "siteCode": "00-600-0007",
        "siteName": "영도하수처리장",
        "district": "영도구",
        "lat": 35.0743,
        "lng": 129.0772,
        "address": "부산광역시 영도구 동삼동 하수종말처리장",
        "description": "영도구 동삼동 해안가 환경기초시설 관측소",
        "hasCoordinate": True
    },
    "00-600-0008": {
        "siteCode": "00-600-0008",
        "siteName": "감지해변",
        "district": "영도구",
        "lat": 35.0531,
        "lng": 129.0818,
        "address": "부산광역시 영도구 동삼동 감지자갈마당(태종대 인근)",
        "description": "태종대 유원지 남단 연안 강풍 관측소",
        "hasCoordinate": True
    },
    "00-600-0009": {
        "siteCode": "00-600-0009",
        "siteName": "송도어촌계",
        "district": "서구",
        "lat": 35.0762,
        "lng": 129.0205,
        "address": "부산광역시 서구 암남동 송도해수욕장 부근",
        "description": "송도 케이블카 및 송도만 연안 관측소",
        "hasCoordinate": True
    },
    "00-600-0010": {
        "siteCode": "00-600-0010",
        "siteName": "다대항",
        "district": "사하구",
        "lat": 35.0504,
        "lng": 128.9702,
        "address": "부산광역시 사하구 다대동 다대항",
        "description": "다대포 남단 항만 관측소",
        "hasCoordinate": True
    },
    "00-600-0011": {
        "siteCode": "00-600-0011",
        "siteName": "다대해수욕장",
        "district": "사하구",
        "lat": 35.0475,
        "lng": 128.9667,
        "address": "부산광역시 사하구 몰운대1길 14 다대포해수욕장",
        "description": "낙동강 하구 및 다대포 해변 일대 관측소",
        "hasCoordinate": True
    },
    "00-600-0012": {
        "siteCode": "00-600-0012",
        "siteName": "환경공단",
        "district": "사상구",
        "lat": 35.1432,
        "lng": 128.9745,
        "address": "부산광역시 사상구 엄궁동 부산환경공단 강변하수처리장",
        "description": "낙동강변 사상 도심 환경시설 관측소",
        "hasCoordinate": True
    },
    "00-600-0013": {
        "siteCode": "00-600-0013",
        "siteName": "녹산수문",
        "district": "강서구",
        "lat": 35.0934,
        "lng": 128.8872,
        "address": "부산광역시 강서구 녹산동 서낙동강 녹산수문",
        "description": "서낙동강 하류 수문 및 국가산단 인근 관측소",
        "hasCoordinate": True
    },
    "00-600-0014": {
        "siteCode": "00-600-0014",
        "siteName": "녹산주민회관",
        "district": "강서구",
        "lat": 35.0991,
        "lng": 128.8722,
        "address": "부산광역시 강서구 송정동 녹산동 행정복지센터",
        "description": "강서구 송정동 내륙 산단 인근 관측소 (과거 관측 중단 이력 있음)",
        "hasCoordinate": True
    },
    "00-600-0017": {
        "siteCode": "00-600-0017",
        "siteName": "청사포 어촌계",
        "district": "해운대구",
        "lat": 35.1604,
        "lng": 129.1916,
        "address": "부산광역시 해운대구 중동 청사포항",
        "description": "해운대 달맞이고개 아래 청사포 포구 관측소",
        "hasCoordinate": True
    },
    "00-600-0019": {
        "siteCode": "00-600-0019",
        "siteName": "민락 어촌계",
        "district": "수영구",
        "lat": 35.1557,
        "lng": 129.1305,
        "address": "부산광역시 수영구 민락동 수변공원 인근",
        "description": "민락항 및 광안리 동측 수변 관측소",
        "hasCoordinate": True
    },
    "00-600-0023": {
        "siteCode": "00-600-0023",
        "siteName": "눌차동",
        "district": "강서구",
        "lat": 35.0682,
        "lng": 128.8351,
        "address": "부산광역시 강서구 가덕도동 눌차리",
        "description": "가덕도 북동부 눌차만 연안 관측소",
        "hasCoordinate": True
    },
    "00-600-0027": {
        "siteCode": "00-600-0027",
        "siteName": "강변대로4",
        "district": "사상구",
        "lat": 35.1724,
        "lng": 128.9715,
        "address": "부산광역시 사상구 삼락동 강변대로 교량 부근",
        "description": "삼락생태공원 및 낙동강변 고가도로 강풍 모니터링",
        "hasCoordinate": True
    },
    "00-600-0028": {
        "siteCode": "00-600-0028",
        "siteName": "대변항",
        "district": "기장군",
        "lat": 35.2223,
        "lng": 129.2274,
        "address": "부산광역시 기장군 기장읍 대변항",
        "description": "기장군 대표 국가어항 대변포구 관측소",
        "hasCoordinate": True
    },
    "00-600-0029": {
        "siteCode": "00-600-0029",
        "siteName": "우동어촌계",
        "district": "해운대구",
        "lat": 35.1601,
        "lng": 129.1384,
        "address": "부산광역시 해운대구 우동 수영만요트경기장 인근",
        "description": "마린시티 및 수영만 연안 풍속 관측소",
        "hasCoordinate": True
    }
}

# 에어코리아 대기질 주요 측정소 대표 좌표 (부산 지역)
AIR_STATIONS_META = {
    "광복동": {"lat": 35.0998, "lng": 129.0305, "district": "중구", "address": "부산 중구 보수대로 42"},
    "초량동": {"lat": 35.1209, "lng": 129.0412, "district": "동구", "address": "부산 동구 중앙대로 314"},
    "태종대": {"lat": 35.0536, "lng": 129.0825, "district": "영도구", "address": "부산 영도구 전망로 24"},
    "전포동": {"lat": 35.1558, "lng": 129.0664, "district": "부산진구", "address": "부산 부산진구 전포대로 209"},
    "온천동": {"lat": 35.2155, "lng": 129.0782, "district": "동래구", "address": "부산 동래구 온천장로 33"},
    "명장동": {"lat": 35.2052, "lng": 129.1021, "district": "동래구", "address": "부산 동래구 명안로 26"},
    "대연동": {"lat": 35.1362, "lng": 129.0911, "district": "남구", "address": "부산 남구 수영로 298"},
    "학장동": {"lat": 35.1455, "lng": 128.9862, "district": "사상구", "address": "부산 사상구 대동로 167"},
    "덕천동": {"lat": 35.2104, "lng": 129.0068, "district": "북구", "address": "부산 북구 백양대로 1032"},
    "기장읍": {"lat": 35.2443, "lng": 129.2135, "district": "기장군", "address": "부산 기장군 기장읍 차성로 206"},
    "청룡동": {"lat": 35.2789, "lng": 129.0886, "district": "금정구", "address": "부산 금정구 청룡마을길 9"},
    "좌동": {"lat": 35.1741, "lng": 129.1768, "district": "해운대구", "address": "부산 해운대구 대천로 67"},
    "대저동": {"lat": 35.2127, "lng": 128.9791, "district": "강서구", "address": "부산 강서구 대저로 221"},
    "명지동": {"lat": 35.0945, "lng": 128.9192, "district": "강서구", "address": "부산 강서구 명지국제7로 37"}
}
