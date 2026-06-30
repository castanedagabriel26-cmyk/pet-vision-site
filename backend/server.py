from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, json
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI(title="HappyTail Co. API")
api_router = APIRouter(prefix="/api")

# ---------------- Models ----------------
class Product(BaseModel):
    id: str
    name: str
    tagline: str
    description: str
    price: float
    category: str  # toys, food, beds, accessories, grooming, luxury
    pet: str       # dog, cat, both
    materials: List[str]
    colors: List[str]
    image: str
    model_type: str  # bone, ball, collar, bowl, bed, brush
    badge: Optional[str] = None
    rating: float = 4.8

class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    color: Optional[str] = None

class OrderCreate(BaseModel):
    items: List[OrderItem]
    full_name: str
    email: str
    address: str
    city: str
    zip_code: str
    country: str
    total: float

class Order(OrderCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "confirmed"

class ChatRequest(BaseModel):
    session_id: str
    message: str

class RecommendRequest(BaseModel):
    pet_type: str           # dog/cat
    pet_size: str           # small/medium/large
    pet_age: str            # puppy/adult/senior
    activity_level: str     # low/medium/high
    needs: List[str]        # play, comfort, nutrition, grooming, style

# ---------------- Seed Catalog ----------------
PRODUCTS: List[Dict[str, Any]] = [
    {"id":"p1","name":"Terra Ceramic Bowl","tagline":"Hand-thrown stoneware","description":"Unglazed terracotta with a velvet-matte interior. Dishwasher safe. Designed to age beautifully with daily use.","price":68,"category":"accessories","pet":"both","materials":["Unglazed ceramic","Cork base"],"colors":["#C86A4C","#2A4D3E","#1C1C1C"],"image":"https://images.unsplash.com/photo-1591946559594-8c6d3b7391eb?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"bowl","badge":"BESTSELLER","rating":4.9},
    {"id":"p2","name":"Forrest Leather Collar","tagline":"Brass-buckled, full-grain","description":"Vegetable-tanned leather softens with every walk. Solid brass hardware engraved with a discreet maker's mark.","price":124,"category":"accessories","pet":"dog","materials":["Vegetable-tanned leather","Solid brass"],"colors":["#2A4D3E","#5C4033","#1C1C1C"],"image":"https://images.unsplash.com/photo-1731461299138-6d46089024ec?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"collar","badge":"NEW","rating":5.0},
    {"id":"p3","name":"Linden Boucle Bed","tagline":"Cloud-soft refuge","description":"Removable boucle cover over a memory-foam core. Sized for medium breeds and curl-up cats.","price":286,"category":"beds","pet":"both","materials":["Organic boucle","Memory foam"],"colors":["#EFEBE4","#D4C5A9","#2A4D3E"],"image":"https://images.unsplash.com/photo-1583337130417-3346a1be7dee?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"bed","rating":4.8},
    {"id":"p4","name":"Mossbone Rope Toy","tagline":"Hand-knotted in Portugal","description":"Three-strand natural jute with a hidden squeaker. Floats, dries quickly, smells of warm earth.","price":34,"category":"toys","pet":"dog","materials":["Natural jute","Organic cotton"],"colors":["#C86A4C","#D4C5A9"],"image":"https://images.unsplash.com/photo-1601758228041-f3b2795255f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"bone","rating":4.7},
    {"id":"p5","name":"Tide Wool Ball","tagline":"Felted by hand","description":"Dense Mongolian wool felted to silence — perfect for indoor play. Comes in a trio.","price":28,"category":"toys","pet":"cat","materials":["100% Mongolian wool"],"colors":["#2A4D3E","#C86A4C","#1C1C1C"],"image":"https://images.unsplash.com/photo-1606214174585-fe31582dc6ee?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"ball","rating":4.9},
    {"id":"p6","name":"Sienna Grooming Brush","tagline":"Pear-wood handle","description":"Boar-bristle and beechwood pins on hand-turned pear wood. A heirloom for the daily ritual.","price":58,"category":"grooming","pet":"both","materials":["Pear wood","Boar bristle"],"colors":["#5C4033","#1C1C1C"],"image":"https://images.unsplash.com/photo-1581888227599-779811939961?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"brush","rating":4.8},
    {"id":"p7","name":"Heirloom Slow Feeder","tagline":"Mindful mealtime","description":"Hand-glazed stoneware ridges slow eating by 5x. Vet-recommended for energetic eaters.","price":94,"category":"accessories","pet":"both","materials":["Stoneware","Non-slip cork"],"colors":["#EFEBE4","#2A4D3E"],"image":"https://images.unsplash.com/photo-1601758124277-f0086d5ab050?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"bowl","badge":"LIMITED","rating":4.9},
    {"id":"p8","name":"Velour Couture Carrier","tagline":"Travel in tailored comfort","description":"Italian velour exterior, sheepskin lining, airline-approved frame. For the small companion that travels.","price":420,"category":"luxury","pet":"both","materials":["Italian velour","Shearling"],"colors":["#2A4D3E","#1C1C1C","#C86A4C"],"image":"https://images.unsplash.com/photo-1583511655826-05700d52f4d9?crop=entropy&cs=srgb&fm=jpg&q=85&w=800","model_type":"bed","badge":"LUXE","rating":5.0},
]

# ---------------- Product endpoints ----------------
@api_router.get("/products", response_model=List[Product])
async def list_products(category: Optional[str] = None, pet: Optional[str] = None):
    items = PRODUCTS
    if category and category != "all":
        items = [p for p in items if p["category"] == category]
    if pet and pet != "all":
        items = [p for p in items if p["pet"] == pet or p["pet"] == "both"]
    return items

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    for p in PRODUCTS:
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Product not found")

# ---------------- Orders ----------------
@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    order = Order(**payload.model_dump())
    await db.orders.insert_one(order.model_dump())
    return order

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Order not found")
    return doc

# ---------------- Chatbot (SSE streaming) ----------------
PET_SYS_PROMPT = (
    "You are HappyTail Co. Concierge, a calm, expert AI assistant for a premium pet boutique. "
    "Give warm, concise, practical pet care advice (nutrition, grooming, behavior, health flags). "
    "When relevant, gently mention our product categories: collars, beds, bowls, toys, grooming, luxury carriers. "
    "Keep responses under 120 words unless asked for detail. Never diagnose serious illness — recommend a vet."
)

@api_router.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=req.session_id,
        system_message=PET_SYS_PROMPT,
    ).with_model("anthropic", "claude-sonnet-4-6")

    # save user msg
    await db.chat_messages.insert_one({
        "session_id": req.session_id, "role": "user",
        "content": req.message, "ts": datetime.now(timezone.utc).isoformat()
    })

    async def event_gen():
        full = ""
        try:
            async for ev in chat.stream_message(UserMessage(text=req.message)):
                if isinstance(ev, TextDelta):
                    full += ev.content
                    yield f"data: {json.dumps({'delta': ev.content})}\n\n"
                elif isinstance(ev, StreamDone):
                    break
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
        await db.chat_messages.insert_one({
            "session_id": req.session_id, "role": "assistant",
            "content": full, "ts": datetime.now(timezone.utc).isoformat()
        })
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(event_gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

# ---------------- Recommender ----------------
@api_router.post("/recommend")
async def recommend(req: RecommendRequest):
    from emergentintegrations.llm.chat import LlmChat, UserMessage

    catalog_str = json.dumps([
        {"id": p["id"], "name": p["name"], "category": p["category"],
         "pet": p["pet"], "price": p["price"], "tagline": p["tagline"]}
        for p in PRODUCTS
    ])

    sys = (
        "You are a premium pet product curator. Given a pet profile and a catalog, "
        "select 3 ideal products and explain each pick in one sentence. "
        "Reply ONLY with valid JSON, no prose, no markdown fences. Schema: "
        '{"picks":[{"id":"p1","reason":"..."},{"id":"p2","reason":"..."},{"id":"p3","reason":"..."}],'
        '"summary":"one-line warm summary"}'
    )
    user_text = (
        f"Pet profile: {req.pet_type}, size={req.pet_size}, age={req.pet_age}, "
        f"activity={req.activity_level}, needs={', '.join(req.needs)}.\n"
        f"Catalog: {catalog_str}"
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"reco-{uuid.uuid4()}",
        system_message=sys,
    ).with_model("anthropic", "claude-sonnet-4-6")

    try:
        resp = await chat.send_message(UserMessage(text=user_text))
        text = resp if isinstance(resp, str) else str(resp)
        # Strip code fences if any
        text = text.strip()
        if text.startswith("```"):
            text = text.strip("`")
            if text.lower().startswith("json"):
                text = text[4:].strip()
        data = json.loads(text)
    except Exception as e:
        logging.warning(f"Reco fallback: {e}")
        # fallback heuristic
        picks = []
        if req.pet_type == "dog":
            picks = [{"id":"p2","reason":"Premium full-grain collar built for daily walks."},
                     {"id":"p4","reason":"Hand-knotted rope toy matches active play."},
                     {"id":"p3","reason":"Boucle bed for restful recovery between adventures."}]
        else:
            picks = [{"id":"p5","reason":"Silent wool ball trio — perfect for indoor cats."},
                     {"id":"p1","reason":"Ceramic bowl keeps water cool and fresh."},
                     {"id":"p3","reason":"Boucle bed sized perfectly for curl-up cats."}]
        data = {"picks": picks, "summary": "A curated trio your pet will love."}

    # enrich with product objects
    by_id = {p["id"]: p for p in PRODUCTS}
    enriched = []
    for pick in data.get("picks", [])[:3]:
        prod = by_id.get(pick.get("id"))
        if prod:
            enriched.append({"product": prod, "reason": pick.get("reason", "")})
    return {"summary": data.get("summary", ""), "recommendations": enriched}

# ---------------- Misc ----------------
@api_router.get("/")
async def root():
    return {"message": "HappyTail Co. API ready"}

app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
