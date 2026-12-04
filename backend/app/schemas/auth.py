import re
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.user import UserRole

# Supported E.164 phone formats for Central Asia:
# +7 (KZ/RU, 11 digits), +998 (UZ, 12 digits), +996 (KG, 12 digits),
# +992 (TJ, 12 digits), +993 (TM, 11 digits).
CENTRAL_ASIA_PHONE_RE = re.compile(
    r"^(?:\+7\d{10}|\+998\d{9}|\+996\d{9}|\+992\d{9}|\+993\d{8})$"
)
OTP_CODE_RE = re.compile(r"^\d{4}$")


def normalize_central_asia_phone(value: str) -> str:
    cleaned = re.sub(r"[\s\-()]+", "", value.strip())
    if not CENTRAL_ASIA_PHONE_RE.match(cleaned):
        raise ValueError(
            "Phone must be a valid Central Asia E.164 number "
            "(+7XXXXXXXXXX, +998XXXXXXXXX, +996XXXXXXXXX, +992XXXXXXXXX, +993XXXXXXXX)"
        )
    return cleaned


class OTPRequest(BaseModel):
    phone: str = Field(..., examples=["+77011234567", "+998901234567"])

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        return normalize_central_asia_phone(v)


class OTPRequestResponse(BaseModel):
    message: str
    phone: str
    expires_in_seconds: int


class OTPVerifyRequest(BaseModel):
    phone: str = Field(..., examples=["+77011234567", "+998901234567"])
    code: str = Field(..., min_length=4, max_length=4, examples=["1234"])

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        return normalize_central_asia_phone(v)

    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        code = v.strip()
        if not OTP_CODE_RE.match(code):
            raise ValueError("OTP code must consist of 4 digits")
        return code


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    phone: str
    role: UserRole
    created_at: datetime
    updated_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)
