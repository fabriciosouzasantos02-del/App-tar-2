"""
Backend integration tests for Mapa Estrelar app.
All routes are Next.js API routes proxied through FastAPI at /api/*.
"""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://edita-em-obras.preview.emergentagent.com').rstrip('/')
TIMEOUT = 90  # LLM endpoints can be slow

TS = int(time.time())
TEST_EMAIL = f"teste-{TS}@oraculo.test"
TEST_PASSWORD = "Teste123!"
TEST_NAME = "Teste Astral"

# Module-level state shared across tests
state = {
    "token": None,
    "user_id": None,
    "main_chart_id": None,
    "extra_ids": [],
}


def auth_headers():
    assert state["token"], "Token not set"
    return {"Authorization": f"Bearer {state['token']}", "Content-Type": "application/json"}


# ---------------- Health ----------------
class TestHealth:
    def test_health(self):
        r = requests.get(f"{BASE_URL}/api/health", timeout=TIMEOUT)
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is True


# ---------------- Auth ----------------
class TestAuth:
    def test_signup(self):
        r = requests.post(f"{BASE_URL}/api/auth/signup",
                          json={"name": TEST_NAME, "email": TEST_EMAIL, "password": TEST_PASSWORD},
                          timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 10
        assert data["user"]["email"] == TEST_EMAIL
        assert data["user"]["name"] == TEST_NAME
        assert "id" in data["user"]
        state["token"] = data["token"]
        state["user_id"] = data["user"]["id"]

    def test_signup_duplicate(self):
        r = requests.post(f"{BASE_URL}/api/auth/signup",
                          json={"name": TEST_NAME, "email": TEST_EMAIL, "password": TEST_PASSWORD},
                          timeout=TIMEOUT)
        assert r.status_code == 400

    def test_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login",
                          json={"email": TEST_EMAIL, "password": TEST_PASSWORD},
                          timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data
        assert data["user"]["email"] == TEST_EMAIL
        # refresh token
        state["token"] = data["token"]

    def test_login_bad_credentials(self):
        r = requests.post(f"{BASE_URL}/api/auth/login",
                          json={"email": TEST_EMAIL, "password": "wrong-password"},
                          timeout=TIMEOUT)
        assert r.status_code == 401


# ---------------- Natal Chart ----------------
class TestNatalChart:
    def test_create_main_natal_chart(self):
        payload = {
            "name": TEST_NAME, "year": 1990, "month": 5, "day": 15,
            "hour": 10, "minute": 30, "latitude": -23.55, "longitude": -46.63,
            "city": "São Paulo"
        }
        r = requests.post(f"{BASE_URL}/api/natal-chart", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data
        assert "chart" in data
        assert "interpretation" in data
        assert data["chart"].get("planets"), "chart must have planets"
        state["main_chart_id"] = data["id"]

    def test_me_returns_birthdata_after_main_chart(self):
        r = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        u = r.json()["user"]
        assert u.get("birthData") is not None, "birthData should be set after creating main chart"
        assert u["birthData"]["year"] == 1990
        # NOTE: route does not currently return mainChartId in auth/me response.
        # This is flagged as a backend issue if missing.

    def test_second_natal_without_replace_does_not_change_main(self):
        # Create second chart WITHOUT replaceMain
        payload = {
            "name": "Outro Nome", "year": 1985, "month": 8, "day": 20,
            "hour": 14, "minute": 0, "latitude": -22.9, "longitude": -43.2,
            "city": "Rio de Janeiro"
        }
        r = requests.post(f"{BASE_URL}/api/natal-chart", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        # Now verify main chart did NOT change
        me = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers(), timeout=TIMEOUT).json()["user"]
        assert me["birthData"]["year"] == 1990, "birthData should NOT have changed (replaceMain not set)"

    def test_second_natal_with_replace_changes_main(self):
        payload = {
            "name": "Nome Novo", "year": 2000, "month": 1, "day": 1,
            "hour": 6, "minute": 0, "latitude": -15.78, "longitude": -47.93,
            "city": "Brasília", "replaceMain": True
        }
        r = requests.post(f"{BASE_URL}/api/natal-chart", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        new_id = r.json()["id"]
        me = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers(), timeout=TIMEOUT).json()["user"]
        assert me["birthData"]["year"] == 2000, "birthData should now be the replaced one"
        state["main_chart_id"] = new_id


# ---------------- Extra Charts ----------------
class TestExtraCharts:
    def test_create_extra_1(self):
        payload = {"name": "Amigo 1", "year": 1992, "month": 3, "day": 10,
                   "hour": 8, "minute": 15, "latitude": -23.55, "longitude": -46.63, "city": "São Paulo"}
        r = requests.post(f"{BASE_URL}/api/extra-charts", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data and "chart" in data
        state["extra_ids"].append(data["id"])

    def test_create_extra_2(self):
        payload = {"name": "Amigo 2", "year": 1995, "month": 7, "day": 22,
                   "hour": 16, "minute": 45, "latitude": -22.9, "longitude": -43.2, "city": "Rio"}
        r = requests.post(f"{BASE_URL}/api/extra-charts", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        state["extra_ids"].append(r.json()["id"])

    def test_list_extras(self):
        r = requests.get(f"{BASE_URL}/api/extra-charts", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200
        charts = r.json().get("charts", [])
        assert len(charts) == 2
        names = sorted([c["name"] for c in charts])
        assert names == ["Amigo 1", "Amigo 2"]

    def test_create_third_extra_fails(self):
        payload = {"name": "Amigo 3", "year": 1988, "month": 12, "day": 1,
                   "hour": 0, "minute": 0, "latitude": 0, "longitude": 0, "city": "X"}
        r = requests.post(f"{BASE_URL}/api/extra-charts", json=payload,
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 400, f"Expected 400 for limit, got {r.status_code}: {r.text}"

    def test_delete_extra(self):
        if not state["extra_ids"]:
            pytest.skip("no extras to delete")
        eid = state["extra_ids"].pop()
        r = requests.delete(f"{BASE_URL}/api/extra-charts/{eid}", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200
        # verify removed
        r2 = requests.get(f"{BASE_URL}/api/extra-charts", headers=auth_headers(), timeout=TIMEOUT)
        ids = [c["id"] for c in r2.json().get("charts", [])]
        assert eid not in ids


# ---------------- Dreams ----------------
class TestDreams:
    def test_create_dream(self):
        desc = ("Sonhei que estava voando sobre o mar à noite, vendo uma lua imensa "
                "refletida na água. Sentia paz, mas também um pouco de medo de cair.")
        r = requests.post(f"{BASE_URL}/api/dreams", json={"description": desc},
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "interpretation" in data
        interp = data["interpretation"]
        assert isinstance(interp, str)
        assert len(interp) > 500, f"Expected >500 chars, got {len(interp)}"

    def test_list_dreams(self):
        r = requests.get(f"{BASE_URL}/api/dreams", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200
        dreams = r.json().get("dreams", [])
        assert len(dreams) >= 1
        assert "description" in dreams[0]
        assert "interpretation" in dreams[0]

    def test_create_dream_too_short(self):
        r = requests.post(f"{BASE_URL}/api/dreams", json={"description": "curto"},
                          headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 400


# ---------------- Monthly Colors ----------------
class TestMonthlyColors:
    def test_monthly_colors_requires_main_chart(self):
        r = requests.get(f"{BASE_URL}/api/monthly-colors", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ["principal", "secundaria", "trabalho", "relacionamentos", "bem_estar"]:
            assert key in data, f"missing key {key}"
            assert isinstance(data[key], dict)
            assert "nome" in data[key]


# ---------------- Amulets ----------------
class TestAmulets:
    def test_amulets(self):
        r = requests.get(f"{BASE_URL}/api/amulets", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ["pedras", "cristais", "simbolos", "objetos", "joias"]:
            assert key in data, f"missing key {key}"
            assert isinstance(data[key], list)


# ---------------- Weekly Message ----------------
class TestWeeklyMessage:
    def test_weekly_message(self):
        r = requests.get(f"{BASE_URL}/api/weekly-message", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ["tema", "reflexao", "conselhos", "atencao"]:
            assert key in data, f"missing key {key}"


# ---------------- Weekly Tarot ----------------
class TestWeeklyTarot:
    def test_weekly_tarot(self):
        r = requests.get(f"{BASE_URL}/api/weekly-tarot", headers=auth_headers(), timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ["card", "interpretacao", "conselhos", "reflexoes"]:
            assert key in data, f"missing key {key}"
        assert "name" in data["card"]


# ---------------- Auth Required Checks ----------------
class TestAuthRequired:
    def test_dreams_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/dreams", timeout=TIMEOUT)
        assert r.status_code == 401

    def test_extras_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/extra-charts", timeout=TIMEOUT)
        assert r.status_code == 401
