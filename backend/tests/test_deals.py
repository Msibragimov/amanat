import uuid
from decimal import Decimal

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import delete

from app.core.database import AsyncSessionLocal, engine
from app.main import app
from app.models.deal import Deal
from app.models.user import User, UserRole


@pytest_asyncio.fixture(autouse=True)
async def cleanup_test_records():
    created_deal_ids: list[uuid.UUID] = []
    created_user_ids: list[uuid.UUID] = []
    yield created_deal_ids, created_user_ids
    async with AsyncSessionLocal() as session:
        if created_deal_ids:
            await session.execute(delete(Deal).where(Deal.id.in_(created_deal_ids)))
        if created_user_ids:
            await session.execute(delete(User).where(User.id.in_(created_user_ids)))
        await session.commit()
    await engine.dispose()


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_health_check_connected(client: AsyncClient):
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "connected"}


@pytest.mark.asyncio
async def test_create_and_get_deal_without_participants(
    client: AsyncClient,
    cleanup_test_records,
):
    created_deal_ids, _ = cleanup_test_records
    payload = {
        "title": "Steam Account CS2 Prime",
        "description": "Original email included",
        "amount": "15000.50",
        "currency": "KZT",
        "category": "ACCOUNT",
        "commission_payer": "BUYER",
    }

    create_resp = await client.post("/api/v1/deals", json=payload)
    assert create_resp.status_code == 201
    data = create_resp.json()
    created_deal_ids.append(uuid.UUID(data["id"]))

    assert data["title"] == payload["title"]
    assert data["description"] == payload["description"]
    assert Decimal(data["amount"]) == Decimal("15000.50")
    assert data["currency"] == "KZT"
    assert data["category"] == "ACCOUNT"
    assert data["commission_payer"] == "BUYER"
    assert data["status"] == "DRAFT"
    assert data["buyer_id"] is None
    assert data["seller_id"] is None
    assert data["created_at"] is not None
    assert data["updated_at"] is not None

    get_resp = await client.get(f"/api/v1/deals/{data['id']}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == data["id"]


@pytest.mark.asyncio
async def test_create_deal_with_existing_users(
    client: AsyncClient,
    cleanup_test_records,
):
    created_deal_ids, created_user_ids = cleanup_test_records
    buyer = User(phone=f"+7701{uuid.uuid4().int % 10**7:07d}", role=UserRole.USER)
    seller = User(phone=f"+7702{uuid.uuid4().int % 10**7:07d}", role=UserRole.USER)
    async with AsyncSessionLocal() as session:
        session.add_all([buyer, seller])
        await session.commit()
        created_user_ids.extend([buyer.id, seller.id])

    resp = await client.post(
        "/api/v1/deals",
        json={
            "title": "Windows 11 Pro Retail Key",
            "amount": "8500.00",
            "currency": "KZT",
            "category": "KEY",
            "commission_payer": "SPLIT",
            "buyer_id": str(buyer.id),
            "seller_id": str(seller.id),
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    created_deal_ids.append(uuid.UUID(data["id"]))
    assert data["buyer_id"] == str(buyer.id)
    assert data["seller_id"] == str(seller.id)


@pytest.mark.asyncio
async def test_create_deal_validation_and_missing_user(client: AsyncClient):
    # Negative amount -> 422
    bad_amount = await client.post(
        "/api/v1/deals",
        json={"title": "Invalid Deal", "amount": "-100.00"},
    )
    assert bad_amount.status_code == 422

    # Same buyer and seller -> 422
    same_id = str(uuid.uuid4())
    same_users = await client.post(
        "/api/v1/deals",
        json={
            "title": "Self Deal",
            "amount": "1000.00",
            "buyer_id": same_id,
            "seller_id": same_id,
        },
    )
    assert same_users.status_code == 422

    # Non-existent buyer_id -> 404
    missing_user = await client.post(
        "/api/v1/deals",
        json={
            "title": "Missing Buyer Deal",
            "amount": "1000.00",
            "buyer_id": str(uuid.uuid4()),
        },
    )
    assert missing_user.status_code == 404


@pytest.mark.asyncio
async def test_get_deal_not_found(client: AsyncClient):
    resp = await client.get(f"/api/v1/deals/{uuid.uuid4()}")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_list_deals_pagination(client: AsyncClient, cleanup_test_records):
    created_deal_ids, _ = cleanup_test_records
    create_resp = await client.post(
        "/api/v1/deals",
        json={"title": "Freelance Logo Design", "amount": "25000.00", "currency": "KZT"},
    )
    assert create_resp.status_code == 201
    deal_id = create_resp.json()["id"]
    created_deal_ids.append(uuid.UUID(deal_id))

    list_resp = await client.get("/api/v1/deals", params={"limit": 10, "offset": 0, "status": "DRAFT"})
    assert list_resp.status_code == 200
    body = list_resp.json()
    assert body["total"] >= 1
    assert any(item["id"] == deal_id for item in body["items"])


@pytest.mark.asyncio
async def test_create_deal_with_uzs_currency(
    client: AsyncClient,
    cleanup_test_records,
):
    created_deal_ids, _ = cleanup_test_records
    resp = await client.post(
        "/api/v1/deals",
        json={
            "title": "Instagram Brandbook Design",
            "amount": "600000.00",
            "currency": "UZS",
            "category": "FREELANCE",
            "commission_payer": "SPLIT",
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    created_deal_ids.append(uuid.UUID(data["id"]))
    assert data["currency"] == "UZS"
    assert data["commission_payer"] == "SPLIT"
