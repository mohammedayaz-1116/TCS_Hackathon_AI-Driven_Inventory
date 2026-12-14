from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

app = FastAPI(title="SmartRetail AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this to your frontend URL before production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

products = [
    {"id": 1, "name": "Wireless Headphones", "category": "Electronics", "price": 2500, "cost": 1500, "stock": 180, "demand": 90, "affinity": 95, "margin": 40, "region": "Hyderabad"},
    {"id": 2, "name": "Smart Watch", "category": "Electronics", "price": 4200, "cost": 3000, "stock": 22, "demand": 88, "affinity": 86, "margin": 29, "region": "Hyderabad"},
    {"id": 3, "name": "Running Shoes", "category": "Fashion", "price": 3200, "cost": 1800, "stock": 210, "demand": 48, "affinity": 62, "margin": 44, "region": "Bengaluru"},
    {"id": 4, "name": "Cotton T-Shirt", "category": "Fashion", "price": 800, "cost": 350, "stock": 450, "demand": 35, "affinity": 55, "margin": 56, "region": "Hyderabad"},
    {"id": 5, "name": "Bluetooth Speaker", "category": "Electronics", "price": 1800, "cost": 950, "stock": 95, "demand": 76, "affinity": 82, "margin": 47, "region": "Chennai"},
    {"id": 6, "name": "Laptop Backpack", "category": "Accessories", "price": 1400, "cost": 700, "stock": 12, "demand": 72, "affinity": 70, "margin": 50, "region": "Hyderabad"},
    {"id": 7, "name": "Skin Care Kit", "category": "Beauty", "price": 1100, "cost": 600, "stock": 160, "demand": 65, "affinity": 78, "margin": 45, "region": "Mumbai"},
    {"id": 8, "name": "Gaming Mouse", "category": "Electronics", "price": 1200, "cost": 500, "stock": 75, "demand": 82, "affinity": 91, "margin": 58, "region": "Bengaluru"},
]

customers = [
    {"segment": "Frequent Electronics Buyers", "customers": 1250, "interest": "Electronics", "avg_spend": 3800},
    {"segment": "Budget Shoppers", "customers": 2100, "interest": "Fashion", "avg_spend": 900},
    {"segment": "Premium Customers", "customers": 680, "interest": "Electronics", "avg_spend": 6200},
    {"segment": "Beauty Enthusiasts", "customers": 940, "interest": "Beauty", "avg_spend": 1500},
]

campaigns = []

class CampaignDecision(BaseModel):
    status: str
    note: Optional[str] = ""

def analyze_product(p):
    # Transparent weighted score. Inputs are 0-100 values.
    score = round(
        p["demand"] * 0.30 +
        min(p["stock"] / 2, 100) * 0.25 +
        p["affinity"] * 0.25 +
        p["margin"] * 0.20, 1
    )
    stock_risk = "High" if p["stock"] < 25 else ("Medium" if p["stock"] < 60 else "Low")
    # Conservative inventory gate: avoid promotion if stock is below 25.
    if p["stock"] < 25:
        recommendation, discount = "Do not promote", 0
        reason = "Stock is too low. Replenish inventory before running a campaign."
    elif score >= 75:
        recommendation, discount = "Promote", 15
        reason = "Strong demand, customer affinity, available stock and healthy margin."
    elif score >= 55:
        recommendation, discount = "Limited promotion", 10
        reason = "Moderate opportunity. Use a targeted offer and monitor inventory."
    else:
        recommendation, discount = "No promotion", 0
        reason = "Current demand and commercial indicators do not justify a discount."
    expected_units = min(round(p["demand"] * (1 + discount / 100)), p["stock"])
    expected_revenue = expected_units * p["price"] * (1 - discount / 100)
    expected_profit = expected_units * (p["price"] * (1 - discount / 100) - p["cost"])
    return {
        **p, "score": score, "stock_risk": stock_risk,
        "recommendation": recommendation, "discount": discount,
        "reason": reason, "expected_units": expected_units,
        "expected_revenue": round(expected_revenue, 2),
        "expected_profit": round(expected_profit, 2)
    }

@app.get("/")
def home():
    return {"message": "SmartRetail AI API is running", "docs": "/docs"}

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "SmartRetail AI"}

@app.get("/api/products")
def get_products():
    return products

@app.get("/api/customers")
def get_customers():
    return customers

@app.get("/api/recommendations")
def recommendations(region: Optional[str] = None, segment: Optional[str] = None):
    results = [analyze_product(p) for p in products]
    if region and region.lower() != "all":
        results = [p for p in results if p["region"].lower() == region.lower()]
    if segment and segment.lower() != "all":
        matching = next((c for c in customers if c["segment"].lower() == segment.lower()), None)
        if matching:
            results = [p for p in results if p["category"].lower() == matching["interest"].lower()]
    return sorted(results, key=lambda x: x["score"], reverse=True)

@app.get("/api/dashboard")
def dashboard():
    analyzed = [analyze_product(p) for p in products]
    promoted = [p for p in analyzed if p["discount"] > 0]
    return {
        "revenue": sum(p["price"] * p["demand"] for p in products),
        "product_count": len(products),
        "customer_segments": len(customers),
        "low_stock": sum(1 for p in products if p["stock"] < 25),
        "campaign_opportunities": len(promoted),
        "estimated_campaign_revenue": round(sum(p["expected_revenue"] for p in promoted), 2),
        "estimated_campaign_profit": round(sum(p["expected_profit"] for p in promoted), 2),
        "recommendations": analyzed
    }

@app.post("/api/campaigns/{product_id}/decision")
def campaign_decision(product_id: int, decision: CampaignDecision):
    product = next((p for p in products if p["id"] == product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if decision.status not in ("Approved", "Rejected"):
        raise HTTPException(status_code=400, detail="Status must be Approved or Rejected")
    item = {
        "product_id": product_id, "product": product["name"],
        "status": decision.status, "note": decision.note,
        "updated_at": datetime.now().isoformat(timespec="seconds")
    }
    campaigns.append(item)
    return {"message": f"Campaign {decision.status.lower()}", "campaign": item}

@app.get("/api/campaigns")
def get_campaigns():
    return campaigns




from pydantic import BaseModel

class ProductUpdate(BaseModel):
    name: str
    category: str
    price: float
    cost: float
    stock: int
    demand: int
    affinity: int
    margin: int
    region: str


@app.post("/api/products")
def add_product(product: ProductUpdate):
    new_id = max([p["id"] for p in products], default=0) + 1
    new_product = {"id": new_id, **product.model_dump()}
    products.append(new_product)
    return new_product


@app.put("/api/products/{product_id}")
def update_product(product_id: int, product: ProductUpdate):
    for i, p in enumerate(products):
        if p["id"] == product_id:
            products[i] = {
                "id": product_id,
                **product.model_dump()
            }
            return products[i]

    raise HTTPException(status_code=404, detail="Product not found")


@app.delete("/api/products/{product_id}")
def delete_product(product_id: int):
    for i, p in enumerate(products):
        if p["id"] == product_id:
            deleted = products.pop(i)
            return {"message": "Product deleted", "product": deleted}

    raise HTTPException(status_code=404, detail="Product not found")
