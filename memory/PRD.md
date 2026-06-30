# HappyTail Co. — Premium Pet Boutique (3D)

## Original Problem Statement
"make website with 3d with pet products and make it premium make it easy to use and make cool 3d images"

## User Choices
- Mixed catalog with premium/luxury focus (toys, accessories, beds, grooming, luxury items)
- 3D hero scene + interactive 3D product viewer (React Three Fiber)
- Designer-chosen Warm Luxury palette (bone white, terracotta, forest green)
- Full cart + mock checkout (no Stripe)
- AI pet care chatbot + AI product recommender

## Architecture
- Backend: FastAPI + MongoDB. Routes under /api. Products are seeded in-memory (8 items). Orders persisted to Mongo.
- LLM: emergentintegrations + Claude Sonnet 4.6 via EMERGENT_LLM_KEY. SSE streaming chatbot at /api/chat/stream. JSON recommender at /api/recommend.
- Frontend: React 19 + react-router. Pages: Home, Shop, ProductDetail, Checkout, OrderConfirmation. R3F + drei for 3D scenes (HeroScene with floating products; Product3DViewer with OrbitControls). Cart in CartContext + localStorage. Tailwind + Cormorant Garamond / Outfit fonts.

## Implemented (Dec 2025)
- 3D hero with 6 floating pet objects (bone, ball, bowl, collar, brush, bed) auto-rotating with PBR materials
- Interactive 3D product viewer on product detail (drag/zoom/rotate, color swatches change material color)
- 8-product catalog with category + pet filters
- Cart drawer with qty controls + mock 2-step checkout (shipping → payment)
- Order persistence in MongoDB and confirmation page
- AI Concierge chatbot (SSE streaming, Claude Sonnet 4.6)
- AI Recommender quiz (5 steps, 3 picks with reasons, structured JSON)
- HappyTail Co. branding throughout

## Backlog (P1/P2)
- P1: Product reviews & ratings persistence
- P1: Real Stripe checkout integration (currently mock)
- P2: Account/wishlist, order history
- P2: GLTF imported high-detail 3D models per product
- P2: Search functionality (UI shell already exists)

## Test Credentials
None required — public storefront. Mock card: 4242 4242 4242 4242 / 12/30 / 123.
