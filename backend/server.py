import logging
import os
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Literal

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="QuickEats API", version="1.0.0")
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def parse_iso(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


BASE64_ORANGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mP4WSxGU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULADzqCFvAf1PqAAAAAElFTkSuQmCC"
BASE64_RED = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mN47+JCU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULAI023ExWY8ANAAAAAElFTkSuQmCC"
BASE64_GREEN = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42mNQOhpHU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULACn2FEwuAGmGAAAAAElFTkSuQmCC"
BASE64_YELLOW = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR42u3NoQ0AAAgDsHn+t3yJ5woESZP6ZrpORSAQCAQCgUAgEHwJFoCzeFtupP8XAAAAAElFTkSuQmCC"

ORDER_STATUSES = ["placed", "preparing", "out_for_delivery", "delivered"]


SEED_RESTAURANTS: List[Dict] = [
    {
        "id": "rest-bistro-burger",
        "name": "Bistro Burger",
        "description": "Juicy smash burgers, crispy fries, and house sauces.",
        "cuisine": "American",
        "rating": 4.7,
        "delivery_time_min": 25,
        "delivery_fee": 2.49,
        "image_base64": BASE64_ORANGE,
        "menu": [
            {
                "id": "bb-classic",
                "name": "Classic Smash",
                "description": "Double patty, cheddar, pickles, secret sauce.",
                "price": 10.99,
                "is_veg": False,
                "prep_time_min": 12,
                "image_base64": BASE64_ORANGE,
            },
            {
                "id": "bb-fire",
                "name": "Fire Burger",
                "description": "Spicy jalapeño relish, pepper jack, chipotle mayo.",
                "price": 12.49,
                "is_veg": False,
                "prep_time_min": 14,
                "image_base64": BASE64_RED,
            },
            {
                "id": "bb-veggie",
                "name": "Green Grill",
                "description": "Veggie patty, avocado, lettuce, tomato.",
                "price": 9.99,
                "is_veg": True,
                "prep_time_min": 10,
                "image_base64": BASE64_GREEN,
            },
        ],
    },
    {
        "id": "rest-pizza-pulse",
        "name": "Pizza Pulse",
        "description": "Stone-baked pizzas and garlic sides.",
        "cuisine": "Italian",
        "rating": 4.6,
        "delivery_time_min": 30,
        "delivery_fee": 1.99,
        "image_base64": BASE64_RED,
        "menu": [
            {
                "id": "pp-margherita",
                "name": "Margherita Max",
                "description": "Tomato basil, mozzarella, olive oil drizzle.",
                "price": 11.5,
                "is_veg": True,
                "prep_time_min": 16,
                "image_base64": BASE64_RED,
            },
            {
                "id": "pp-pepperoni",
                "name": "Pepperoni Rush",
                "description": "Double pepperoni and signature pizza sauce.",
                "price": 13.99,
                "is_veg": False,
                "prep_time_min": 18,
                "image_base64": BASE64_ORANGE,
            },
            {
                "id": "pp-veggie",
                "name": "Garden Slice",
                "description": "Capsicum, olives, mushrooms, red onion.",
                "price": 12.75,
                "is_veg": True,
                "prep_time_min": 17,
                "image_base64": BASE64_GREEN,
            },
        ],
    },
    {
        "id": "rest-sushi-wave",
        "name": "Sushi Wave",
        "description": "Fresh rolls, bowls and Japanese comfort food.",
        "cuisine": "Japanese",
        "rating": 4.8,
        "delivery_time_min": 35,
        "delivery_fee": 3.49,
        "image_base64": BASE64_GREEN,
        "menu": [
            {
                "id": "sw-salmon-roll",
                "name": "Salmon Roll",
                "description": "8-piece salmon roll with cucumber and sesame.",
                "price": 14.25,
                "is_veg": False,
                "prep_time_min": 15,
                "image_base64": BASE64_GREEN,
            },
            {
                "id": "sw-avocado-roll",
                "name": "Avocado Roll",
                "description": "Creamy avocado with nori and seasoned rice.",
                "price": 9.5,
                "is_veg": True,
                "prep_time_min": 9,
                "image_base64": BASE64_YELLOW,
            },
            {
                "id": "sw-rice-bowl",
                "name": "Teriyaki Bowl",
                "description": "Rice bowl with teriyaki glaze and mixed veg.",
                "price": 13.0,
                "is_veg": False,
                "prep_time_min": 14,
                "image_base64": BASE64_ORANGE,
            },
        ],
    },
]


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(min_length=6, max_length=64)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserPublic(BaseModel):
    id: str
    name: str
    email: EmailStr
    created_at: str


class AuthResponse(BaseModel):
    user: UserPublic


class MenuItem(BaseModel):
    id: str
    name: str
    description: str
    price: float
    is_veg: bool
    prep_time_min: int
    image_base64: str


class RestaurantSummary(BaseModel):
    id: str
    name: str
    description: str
    cuisine: str
    rating: float
    delivery_time_min: int
    delivery_fee: float
    image_base64: str


class Restaurant(RestaurantSummary):
    menu: List[MenuItem]


class OrderItemCreate(BaseModel):
    menu_item_id: str
    quantity: int = Field(ge=1, le=10)


class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int
    image_base64: str
    line_total: float


class OrderStatusEvent(BaseModel):
    status: str
    timestamp: str


class OrderCreate(BaseModel):
    user_id: str
    user_name: str = Field(min_length=2, max_length=60)
    restaurant_id: str
    delivery_address: str = Field(min_length=5, max_length=180)
    payment_method: Literal["cod", "online"]
    notes: str = Field(default="", max_length=240)
    items: List[OrderItemCreate]


class Order(BaseModel):
    id: str
    user_id: str
    user_name: str
    restaurant_id: str
    restaurant_name: str
    delivery_address: str
    payment_method: Literal["cod", "online"]
    notes: str
    total_amount: float
    status: str
    estimated_delivery_min: int
    created_at: str
    updated_at: str
    items: List[OrderItem]
    status_history: List[OrderStatusEvent]


class OrderStatusUpdate(BaseModel):
    status: Literal["placed", "preparing", "out_for_delivery", "delivered"]


def infer_status(created_at: str) -> str:
    minutes = (datetime.now(timezone.utc) - parse_iso(created_at)).total_seconds() / 60
    if minutes < 2:
        return "placed"
    if minutes < 5:
        return "preparing"
    if minutes < 8:
        return "out_for_delivery"
    return "delivered"


def build_status_history(created_at: str, status: str) -> List[Dict[str, str]]:
    base_time = parse_iso(created_at)
    offsets = [0, 2, 5, 8]
    target_index = ORDER_STATUSES.index(status)
    events: List[Dict[str, str]] = []

    for idx in range(target_index + 1):
        events.append(
            {
                "status": ORDER_STATUSES[idx],
                "timestamp": (base_time + timedelta(minutes=offsets[idx])).isoformat(),
            }
        )

    return events


def enrich_order(order_doc: Dict) -> Dict:
    stored_status = order_doc.get("status", "placed")
    inferred = infer_status(order_doc["created_at"])
    final_index = max(ORDER_STATUSES.index(stored_status), ORDER_STATUSES.index(inferred))
    final_status = ORDER_STATUSES[final_index]

    safe_doc = {**order_doc}
    safe_doc["status"] = final_status
    safe_doc["status_history"] = build_status_history(order_doc["created_at"], final_status)
    return safe_doc


@app.on_event("startup")
async def startup_seed_data() -> None:
    await db.users.create_index("email", unique=True)
    existing = await db.restaurants.count_documents({})
    if existing == 0:
        await db.restaurants.insert_many([item.copy() for item in SEED_RESTAURANTS])


@api_router.get("/")
async def root() -> Dict[str, str]:
    return {"message": "QuickEats API is running"}


@api_router.post("/auth/register", response_model=AuthResponse)
async def register_user(payload: UserCreate) -> AuthResponse:
    email = payload.email.lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_doc = {
        "id": str(uuid.uuid4()),
        "name": payload.name.strip(),
        "email": email,
        "password_hash": pwd_context.hash(payload.password),
        "created_at": now_iso(),
    }
    await db.users.insert_one(user_doc.copy())

    user_public = {
        "id": user_doc["id"],
        "name": user_doc["name"],
        "email": user_doc["email"],
        "created_at": user_doc["created_at"],
    }
    return AuthResponse(user=UserPublic(**user_public))


@api_router.post("/auth/login", response_model=AuthResponse)
async def login_user(payload: UserLogin) -> AuthResponse:
    email = payload.email.lower()
    user_doc = await db.users.find_one({"email": email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not pwd_context.verify(payload.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_public = {
        "id": user_doc["id"],
        "name": user_doc["name"],
        "email": user_doc["email"],
        "created_at": user_doc["created_at"],
    }
    return AuthResponse(user=UserPublic(**user_public))


@api_router.get("/restaurants", response_model=List[RestaurantSummary])
async def list_restaurants() -> List[RestaurantSummary]:
    docs = await db.restaurants.find({}, {"_id": 0, "menu": 0}).to_list(100)
    return [RestaurantSummary(**doc) for doc in docs]


@api_router.get("/restaurants/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(restaurant_id: str) -> Restaurant:
    doc = await db.restaurants.find_one({"id": restaurant_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return Restaurant(**doc)


@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate) -> Order:
    restaurant = await db.restaurants.find_one({"id": payload.restaurant_id}, {"_id": 0})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    if len(payload.items) == 0:
        raise HTTPException(status_code=400, detail="At least one item is required")

    menu_lookup = {item["id"]: item for item in restaurant["menu"]}
    order_items: List[Dict] = []
    total_amount = 0.0

    for selected in payload.items:
        menu_item = menu_lookup.get(selected.menu_item_id)
        if not menu_item:
            raise HTTPException(
                status_code=400,
                detail=f"Item {selected.menu_item_id} is not available in this restaurant",
            )

        line_total = round(menu_item["price"] * selected.quantity, 2)
        total_amount += line_total
        order_items.append(
            {
                "menu_item_id": menu_item["id"],
                "name": menu_item["name"],
                "price": menu_item["price"],
                "quantity": selected.quantity,
                "image_base64": menu_item["image_base64"],
                "line_total": line_total,
            }
        )

    created_at = now_iso()
    order_doc = {
        "id": str(uuid.uuid4()),
        "user_id": payload.user_id,
        "user_name": payload.user_name.strip(),
        "restaurant_id": payload.restaurant_id,
        "restaurant_name": restaurant["name"],
        "delivery_address": payload.delivery_address.strip(),
        "payment_method": payload.payment_method,
        "notes": payload.notes.strip(),
        "total_amount": round(total_amount + restaurant["delivery_fee"], 2),
        "status": "placed",
        "estimated_delivery_min": restaurant["delivery_time_min"],
        "created_at": created_at,
        "updated_at": created_at,
        "items": order_items,
    }

    await db.orders.insert_one(order_doc.copy())
    return Order(**enrich_order(order_doc))


@api_router.get("/orders/user/{user_id}", response_model=List[Order])
async def list_orders_for_user(user_id: str) -> List[Order]:
    docs = await db.orders.find({"user_id": user_id}, {"_id": 0}).to_list(200)
    docs.sort(key=lambda item: item["created_at"], reverse=True)
    return [Order(**enrich_order(doc)) for doc in docs]


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str) -> Order:
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Order not found")
    return Order(**enrich_order(doc))


@api_router.patch("/orders/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str, payload: OrderStatusUpdate) -> Order:
    order_doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order_doc:
        raise HTTPException(status_code=404, detail="Order not found")

    current_idx = ORDER_STATUSES.index(order_doc.get("status", "placed"))
    target_idx = ORDER_STATUSES.index(payload.status)
    if target_idx < current_idx:
        raise HTTPException(status_code=400, detail="Cannot move order status backwards")

    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": payload.status, "updated_at": now_iso()}},
    )
    updated = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return Order(**enrich_order(updated))


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client() -> None:
    client.close()
