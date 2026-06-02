import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_pick_winner_returns_winner_in_participants():
    response = client.post(
        "/api/pick-winner",
        json={"participants": ["Alice", "Bob", "Clara"]},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["winner"] in data["participants"]


def test_pick_winner_returns_valid_index():
    response = client.post(
        "/api/pick-winner",
        json={"participants": ["Alice", "Bob", "Clara"]},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["participants"][data["winner_index"]] == data["winner"]


def test_pick_winner_empty_participants_raises_422():
    response = client.post(
        "/api/pick-winner",
        json={"participants": []},
    )
    assert response.status_code == 422


def test_pick_winner_missing_participants_raises_422():
    response = client.post(
        "/api/pick-winner",
        json={},
    )
    assert response.status_code == 422


def test_pick_winner_single_participant():
    response = client.post(
        "/api/pick-winner",
        json={"participants": ["Solo"]},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["winner"] == "Solo"
    assert data["winner_index"] == 0


def test_cors_headers_present():
    response = client.options(
        "/api/pick-winner",
        headers={
            "Origin": "http://localhost:5500",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code in (200, 405)
    assert "access-control-allow-origin" in response.headers


def test_pick_winner_randomness():
    participants = ["Alice", "Bob", "Clara", "Diana", "Eve"]
    winners = set()
    for _ in range(50):
        response = client.post(
            "/api/pick-winner",
            json={"participants": participants},
        )
        assert response.status_code == 200
        winners.add(response.json()["winner"])
    assert winners == set(participants)
