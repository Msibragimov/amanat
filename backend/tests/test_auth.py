import uuid
from datetime import datetime, timezone

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.core.database import get_db
from app.core.redis import get_redis
from app.main import app
from app.models.user import User, UserRole


class FakeRedis:
    def __init__(self) -> None:
        self.store: dict[str, tuple[str, int | None]] = {}

    async def set(self, key: str, value: str, ex: int | None = None) -> bool:
        self.store[key] = (value, ex)
        return True

    async def get(self, key: str) -> str | None:
        entry = self.store.get(key)
        return entry[0] if entry else None

    async def delete(self, key: str) -> int:
        return 1 if self.store.pop(key, None) is not None else 0


class FakeAsyncSession:
    """Minimal in-memory AsyncSession double for User persistence in auth tests."""

    def __init__(self) -> None:
        self.users_by_id: dict[uuid.UUID, User] = {}
        self.users_by_phone: dict[str, User] = {}
        self._pending: list[User] = []

    def add(self, instance: User) -> None:
        self._pending.append(instance)

    async def commit(self) -> None:
        now = datetime.now(timezone.utc)
        for user in self._pending:
            if user.id is None:
                user.id = uuid.uuid4()
            if user.role is None:
                user.role = UserRole.USER
            if user.created_at is None:
                user.created_at = now
            if user.updated_at is None:
                user.updated_at = now
            self.users_by_id[user.id] = user
            self.users_by_phone[user.phone] = user
        self._pending.clear()

    async def refresh(self, instance: User) -> None:
        return None

    async def get(self, model: type[User], ident: uuid.UUID) -> User | None:
        return self.users_by_id.get(ident)

    async def scalar(self, stmt) -> User | None:
        # Extract phone comparison value from `select(User).where(User.phone == ...)`
        compiled = stmt.compile()
        params = compiled.params
        for value in params.values():
            if isinstance(value, str) and value in self.users_by_phone:
                return self.users_by_phone[value]
        return None


@pytest_asyncio.fixture
async def auth_env():
    fake_redis = FakeRedis()
    fake_db = FakeAsyncSession()

    async def override_get_redis():
        yield fake_redis

    async def override_get_db():
        yield fake_db

    app.dependency_overrides[get_redis] = override_get_redis
    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client, fake_redis, fake_db

    app.dependency_overrides.clear()


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "raw_phone,normalized",
    [
        ("+7 701 123-45-67", "+77011234567"),
        ("+998 (90) 123-45-67", "+998901234567"),
        ("+996700123456", "+996700123456"),
        ("+992900123456", "+992900123456"),
        ("+99361123456", "+99361123456"),
    ],
)
async def test_request_otp_supports_central_asia_e164(
    auth_env,
    capsys,
    raw_phone: str,
    normalized: str,
):
    client, fake_redis, _ = auth_env
    resp = await client.post("/api/v1/auth/request-otp", json={"phone": raw_phone})
    assert resp.status_code == 200
    body = resp.json()
    assert body["phone"] == normalized
    assert body["expires_in_seconds"] == 120

    stored = fake_redis.store.get(f"otp:{normalized}")
    assert stored is not None
    code, ttl = stored
    assert len(code) == 4 and code.isdigit()
    assert ttl == 120

    captured = capsys.readouterr()
    assert f"[SMS-MOCK] Код для {normalized}: {code}" in captured.out


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "bad_phone",
    [
        "87011234567",       # missing +
        "+14155552671",      # non-Central-Asia
        "+7701123",          # too short
        "+99890123456789",   # too long
        "not-a-phone",
    ],
)
async def test_request_otp_rejects_invalid_phone(auth_env, bad_phone: str):
    client, _, _ = auth_env
    resp = await client.post("/api/v1/auth/request-otp", json={"phone": bad_phone})
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_full_otp_login_me_and_refresh_flow(auth_env):
    client, fake_redis, fake_db = auth_env
    phone = "+998901112233"

    # 1. Request OTP
    req_resp = await client.post("/api/v1/auth/request-otp", json={"phone": phone})
    assert req_resp.status_code == 200
    code, _ = fake_redis.store[f"otp:{phone}"]

    # 2. Wrong code -> 400
    wrong_code = "0000" if code != "0000" else "9999"
    bad_verify = await client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "code": wrong_code},
    )
    assert bad_verify.status_code == 400

    # 3. Valid code -> creates user & returns tokens
    verify_resp = await client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "code": code},
    )
    assert verify_resp.status_code == 200
    tokens = verify_resp.json()
    assert tokens["token_type"] == "bearer"
    assert tokens["access_token"]
    assert tokens["refresh_token"]
    assert tokens["user"]["phone"] == phone
    assert tokens["user"]["role"] == "USER"
    user_id = tokens["user"]["id"]
    assert len(fake_db.users_by_id) == 1

    # 4. Reusing same OTP -> 400 (deleted after verification)
    replay = await client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "code": code},
    )
    assert replay.status_code == 400

    # 5. GET /api/v1/auth/me with access token -> 200
    me_resp = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["id"] == user_id
    assert me_resp.json()["phone"] == phone

    # 6. GET /api/v1/auth/me without token or with refresh token -> 401
    assert (await client.get("/api/v1/auth/me")).status_code == 401
    assert (
        await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {tokens['refresh_token']}"},
        )
    ).status_code == 401

    # 7. POST /api/v1/auth/refresh with refresh token -> 200
    refresh_resp = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": tokens["refresh_token"]},
    )
    assert refresh_resp.status_code == 200
    refreshed = refresh_resp.json()
    assert refreshed["access_token"]
    assert refreshed["refresh_token"]
    assert refreshed["user"]["id"] == user_id

    # 8. POST /api/v1/auth/refresh with access token -> 401
    bad_refresh = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": tokens["access_token"]},
    )
    assert bad_refresh.status_code == 401

    # 9. Second login reuses existing user (does not duplicate)
    await client.post("/api/v1/auth/request-otp", json={"phone": phone})
    code2, _ = fake_redis.store[f"otp:{phone}"]
    verify2 = await client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "code": code2},
    )
    assert verify2.status_code == 200
    assert verify2.json()["user"]["id"] == user_id
    assert len(fake_db.users_by_id) == 1
