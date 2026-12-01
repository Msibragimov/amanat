import enum
import uuid
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class DealStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PENDING_PAYMENT = "PENDING_PAYMENT"
    IN_ESCROW = "IN_ESCROW"
    DELIVERED = "DELIVERED"
    COMPLETED = "COMPLETED"
    DISPUTED = "DISPUTED"


class DealCurrency(str, enum.Enum):
    KZT = "KZT"
    UZS = "UZS"
    USD = "USD"
    RUB = "RUB"


class DealCategory(str, enum.Enum):
    ACCOUNT = "ACCOUNT"
    KEY = "KEY"
    FREELANCE = "FREELANCE"
    OTHER = "OTHER"


class CommissionPayer(str, enum.Enum):
    BUYER = "BUYER"
    SELLER = "SELLER"
    SPLIT = "SPLIT"


class Deal(Base):
    __tablename__ = "deals"
    __table_args__ = (
        CheckConstraint("amount > 0", name="amount_positive"),
        CheckConstraint(
            "buyer_id IS NULL OR seller_id IS NULL OR buyer_id <> seller_id",
            name="buyer_seller_different",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[DealCurrency] = mapped_column(
        SAEnum(DealCurrency, name="deal_currency"),
        default=DealCurrency.KZT,
        server_default=DealCurrency.KZT.value,
        nullable=False,
    )
    category: Mapped[DealCategory] = mapped_column(
        SAEnum(DealCategory, name="deal_category"),
        default=DealCategory.OTHER,
        server_default=DealCategory.OTHER.value,
        nullable=False,
    )
    commission_payer: Mapped[CommissionPayer] = mapped_column(
        SAEnum(CommissionPayer, name="commission_payer"),
        default=CommissionPayer.BUYER,
        server_default=CommissionPayer.BUYER.value,
        nullable=False,
    )
    status: Mapped[DealStatus] = mapped_column(
        SAEnum(DealStatus, name="deal_status"),
        default=DealStatus.DRAFT,
        server_default=DealStatus.DRAFT.value,
        nullable=False,
        index=True,
    )
    buyer_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    seller_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    buyer: Mapped["User | None"] = relationship(
        "User",
        foreign_keys=[buyer_id],
        lazy="raise",
    )
    seller: Mapped["User | None"] = relationship(
        "User",
        foreign_keys=[seller_id],
        lazy="raise",
    )
