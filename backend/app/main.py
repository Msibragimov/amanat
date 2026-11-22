from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Amanat / SafeTrade P2P Escrow API",
    description="API сервиса безопасных сделок (гарант) для цифровых товаров в Центральной Азии",
    version="0.1.0"
)

# Разрешаем запросы от фронтенда (React / Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "online",
        "service": "SafeTrade Escrow API",
        "docs_url": "/docs"
    }

@app.get("/api/v1/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "database": "connected"}
