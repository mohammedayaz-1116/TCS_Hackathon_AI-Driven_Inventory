# SmartRetail AI — 2-hour hackathon MVP

## Features
- Retail KPI dashboard
- Product and inventory sample dataset
- Explainable weighted promotion score
- Low-stock safety gate
- Discount recommendation (0%, 10%, 15%)
- Expected revenue and profit estimates
- Region filter and product search
- Approve/reject campaign decisions
- FastAPI Swagger docs

## Run backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Backend: http://localhost:8000  
Swagger: http://localhost:8000/docs

## Run frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173

## Connect a second computer
- Start backend on the integration laptop using `uvicorn main:app --host 0.0.0.0 --port 8000`.
- Find its LAN IP address (Windows: `ipconfig`; macOS/Linux: `hostname -I`).
- On the frontend laptop create `frontend/.env`:
  `VITE_API_URL=http://BACKEND_LAN_IP:8000`
- Restart Vite after changing `.env`.
- Both laptops must be on the same network. Allow Python through the host firewall for private networks.
- Do not expose the development server publicly.

## API endpoints
- GET `/api/health`
- GET `/api/dashboard`
- GET `/api/products`
- GET `/api/customers`
- GET `/api/recommendations`
- GET `/api/campaigns`
- POST `/api/campaigns/{product_id}/decision`

## Scoring logic
Score = demand × 0.30 + normalized stock × 0.25 + customer affinity × 0.25 + margin × 0.20.
Stock below 25 units blocks a promotion. This is a transparent demo heuristic, not a trained predictive model.

## Important demo note
All included records and forecast outputs are synthetic illustrative data. Do not present them as real customer or sales data. Revenue/profit estimates are scenario estimates based on the included heuristic and should be labelled accordingly.
