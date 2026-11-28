import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.deal import (
    CommissionPayer,
    DealCategory,
    DealCurrency,
    DealStatus,
)


class DealCreate(BaseModel):
    title: str = Field(
        ...,
        min_length=3,
        max_length=255,
        examples=["Steam аккаунт CS2 Prime"],
    )
    description: str | None = Field(
        default=None,
        max_length=5000,
        examples=["Аккаунт с родной почтой, без VAC-банов"],
    )
    amount: Decimal = Field(
        ...,
        gt=0,
        max_digits=12,
        decimal_places=2,
        examples=[Decimal("15000.00")],
    )
    currency: DealCurrency = Field(
        default=DealCurrency.KZT,
        examples=[DealCurrency.KZT],
    )
    category: DealCategory = Field(
        default=DealCategory.OTHER,
        examples=[DealCategory.ACCOUNT],
    )
    commission_payer: CommissionPayer = Field(
        default=CommissionPayer.BUYER,
        examples=[CommissionPayer.BUYER],
    )
    buyer_id: uuid.UUID | None = None
    seller_id: uuid.UUID | None = None

    @model_validator(mode="after")
    def validate_participants(self) -> "DealCreate":
        if (
            self.buyer_id is not None
            and self.seller_id is not None
            and self.buyer_id == self.seller_id
        ):
            raise ValueError("buyer_id and seller_id must be different users")
        return self


class DealResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    amount: Decimal
    currency: DealCurrency
    category: DealCategory
    commission_payer: CommissionPayer
    status: DealStatus
    buyer_id: uuid.UUID | None
    seller_id: uuid.UUID | None
    created_at: datetime
    updated_at: datetime


class DealListResponse(BaseModel):
    items: list[DealResponse]
    total: int
    limit: int
    offset: int
