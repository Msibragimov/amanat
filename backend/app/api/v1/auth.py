import logging
import secrets
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.core.redis import get_redis
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_otp_code,
)
from app.models.user import User, UserRole
from app.schemas.auth import (
    OTPRequest,
    OTPRequestResponse,
    OTPVerifyRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])


def _otp_redis_key(phone: str) -> str:
    return f"otp:{phone}"


def _build_token_response(user: User) -> TokenResponse:
    access_token = create_access_token(subject=str(user.id), role=user.role.value)
    refresh_token = create_refresh_token(subject=str(user.id), role=user.role.value)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.access_token_expire_minutes * 60,
        user=UserResponse.model_validate(user),
    )


@router.post(
    "/request-otp",
    response_model=OTPRequestResponse,
    status_code=status.HTTP_200_OK,
    summary="Запросить SMS OTP код на номер телефона",
)
async def request_otp(
    payload: OTPRequest,
    redis: Redis = Depends(get_redis),
) -> OTPRequestResponse:
    code = generate_otp_code()
    key = _otp_redis_key(payload.phone)

    try:
        await redis.set(key, code, ex=settings.otp_ttl_seconds)
    except RedisError as exc:
        logger.exception("Failed to store OTP in Redis")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OTP storage unavailable",
        ) from exc

    sms_log = f"[SMS-MOCK] Код для {payload.phone}: {code}"
    logger.info(sms_log)
    print(sms_log, flush=True)

    return OTPRequestResponse(
        message="OTP code sent",
        phone=payload.phone,
        expires_in_seconds=settings.otp_ttl_seconds,
    )


@router.post(
    "/verify-otp",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Проверить SMS OTP код и получить JWT токены",
)
async def verify_otp(
    payload: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> TokenResponse:
    key = _otp_redis_key(payload.phone)
    try:
        stored_code = await redis.get(key)
    except RedisError as exc:
        logger.exception("Failed to read OTP from Redis")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OTP storage unavailable",
        ) from exc

    if stored_code is None or not secrets.compare_digest(str(stored_code), payload.code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP code",
        )

    try:
        await redis.delete(key)
    except RedisError:
        logger.warning("Failed to delete used OTP key %s from Redis", key)

    user = await db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(phone=payload.phone, role=UserRole.USER)
        db.add(user)
        await db.commit()
        await db.refresh(user)

    return _build_token_response(user)


@router.post(
    "/refresh",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Обновить Access и Refresh JWT токены",
)
async def refresh_tokens(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token_data = decode_token(payload.refresh_token, expected_type="refresh")
    try:
        user_id = uuid.UUID(str(token_data["sub"]))
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token subject",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    user = await db.get(User, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return _build_token_response(user)


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Получить профиль текущего авторизованного пользователя",
)
async def read_current_user(
    current_user: User = Depends(get_current_user),
) -> UserResponse:
    return UserResponse.model_validate(current_user)
