import os
import uuid

import pytest
import requests


# Module coverage: API health, auth, restaurants, orders, order tracking and status progression
BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL")


@pytest.fixture(scope="session")
def api_base_url():
    if not BASE_URL:
        pytest.skip("EXPO_PUBLIC_BACKEND_URL is not configured")
    return BASE_URL.rstrip("/")


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="session")
def registered_user(api_client, api_base_url):
    suffix = uuid.uuid4().hex[:8]
    payload = {
        "name": f"TEST_User_{suffix}",
        "email": f"test_{suffix}@example.com",
        "password": "testpass123",
    }
    response = api_client.post(f"{api_base_url}/api/auth/register", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["user"]["email"] == payload["email"]
    return payload, body["user"]


@pytest.fixture(scope="session")
def first_restaurant(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/restaurants")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    return data[0]


def test_health_check(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/")
    assert response.status_code == 200
    assert response.json()["message"] == "QuickEats API is running"


def test_register_and_login_flow(api_client, api_base_url, registered_user):
    payload, user = registered_user
    login_response = api_client.post(
        f"{api_base_url}/api/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    assert login_response.status_code == 200
    login_body = login_response.json()
    assert login_body["user"]["id"] == user["id"]


def test_get_restaurants(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/restaurants")
    assert response.status_code == 200
    data = response.json()
    assert all("menu" not in item for item in data)


def test_get_restaurant_details(api_client, api_base_url, first_restaurant):
    response = api_client.get(f"{api_base_url}/api/restaurants/{first_restaurant['id']}")
    assert response.status_code == 200
    data = response.json()
    assert len(data["menu"]) > 0


def test_create_order_and_get_by_id(api_client, api_base_url, registered_user, first_restaurant):
    _, user = registered_user
    detail_response = api_client.get(f"{api_base_url}/api/restaurants/{first_restaurant['id']}")
    assert detail_response.status_code == 200
    restaurant = detail_response.json()
    item = restaurant["menu"][0]

    payload = {
        "user_id": user["id"],
        "user_name": user["name"],
        "restaurant_id": restaurant["id"],
        "delivery_address": "TEST 123 Main Street",
        "payment_method": "cod",
        "notes": "TEST leave at gate",
        "items": [{"menu_item_id": item["id"], "quantity": 2}],
    }
    create_response = api_client.post(f"{api_base_url}/api/orders", json=payload)
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["user_id"] == user["id"]

    get_response = api_client.get(f"{api_base_url}/api/orders/{created['id']}")
    assert get_response.status_code == 200
    fetched = get_response.json()
    assert fetched["delivery_address"] == payload["delivery_address"]


def test_order_history_for_user(api_client, api_base_url, registered_user):
    _, user = registered_user
    response = api_client.get(f"{api_base_url}/api/orders/user/{user['id']}")
    assert response.status_code == 200
    data = response.json()
    assert all(order["user_id"] == user["id"] for order in data)


def test_order_status_progression(api_client, api_base_url, registered_user, first_restaurant):
    _, user = registered_user
    restaurant = api_client.get(f"{api_base_url}/api/restaurants/{first_restaurant['id']}").json()
    item = restaurant["menu"][0]

    create_payload = {
        "user_id": user["id"],
        "user_name": user["name"],
        "restaurant_id": restaurant["id"],
        "delivery_address": "TEST 999 Status Street",
        "payment_method": "online",
        "notes": "",
        "items": [{"menu_item_id": item["id"], "quantity": 1}],
    }
    create_response = api_client.post(f"{api_base_url}/api/orders", json=create_payload)
    assert create_response.status_code == 200
    order = create_response.json()

    patch_response = api_client.patch(
        f"{api_base_url}/api/orders/{order['id']}/status",
        json={"status": "preparing"},
    )
    assert patch_response.status_code == 200
    patched = patch_response.json()
    assert patched["status"] in ["preparing", "out_for_delivery", "delivered"]


def test_order_status_cannot_move_backwards(api_client, api_base_url, registered_user, first_restaurant):
    _, user = registered_user
    restaurant = api_client.get(f"{api_base_url}/api/restaurants/{first_restaurant['id']}").json()
    item = restaurant["menu"][0]

    create_payload = {
        "user_id": user["id"],
        "user_name": user["name"],
        "restaurant_id": restaurant["id"],
        "delivery_address": "TEST 111 Backward Ave",
        "payment_method": "cod",
        "notes": "",
        "items": [{"menu_item_id": item["id"], "quantity": 1}],
    }
    create_response = api_client.post(f"{api_base_url}/api/orders", json=create_payload)
    assert create_response.status_code == 200
    order = create_response.json()

    forward = api_client.patch(
        f"{api_base_url}/api/orders/{order['id']}/status",
        json={"status": "preparing"},
    )
    assert forward.status_code == 200

    backward = api_client.patch(
        f"{api_base_url}/api/orders/{order['id']}/status",
        json={"status": "placed"},
    )
    assert backward.status_code == 400