import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.deal import Deal, DealStatus
from app.models.user import User
from app.schemas.deal import DealCreate, DealListResponse, DealResponse

router = APIRouter(prefix="/api/v1/deals", tags=["Deals"])


async def _ensure_user_exists(
    db: AsyncSession,
    user_id: uuid.UUID | None,
    field_name: str,
) -> None:
    if user_id is None:
        return
    exists = await db.scalar(select(User.id).where(User.id == user_id))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User specified in '{field_name}' not found",
        )


@router.post(
    "",
    response_model=DealResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Создать безопасную сделку",
)
async def create_deal(
    payload: DealCreate,
    db: AsyncSession = Depends(get_db),
) -> Deal:
    await _ensure_user_exists(db, payload.buyer_id, "buyer_id")
    await _ensure_user_exists(db, payload.seller_id, "seller_id")

    deal = Deal(
        title=payload.title.strip(),
        description=payload.description,
        amount=payload.amount,
        currency=payload.currency,
        category=payload.category,
        commission_payer=payload.commission_payer,
        status=DealStatus.DRAFT,
        buyer_id=payload.buyer_id,
        seller_id=payload.seller_id,
    )
    db.add(deal)
    await db.commit()
    await db.refresh(deal)
    return deal


@router.get(
    "",
    response_model=DealListResponse,
    summary="Получить список сделок",
)
async def list_deals(
    status_filter: DealStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> DealListResponse:
    base_stmt = select(Deal)
    count_stmt = select(func.count(Deal.id))

    if status_filter is not None:
        base_stmt = base_stmt.where(Deal.status == status_filter)
        count_stmt = count_stmt.where(Deal.status == status_filter)

    total = await db.scalar(count_stmt) or 0
    result = await db.scalars(
        base_stmt.order_by(Deal.created_at.desc()).limit(limit).offset(offset)
    )
    items = list(result.all())
    return DealListResponse(
        items=[DealResponse.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get(
    "/{deal_id}",
    response_model=DealResponse,
    summary="Получить сделку по UUID",
)
async def get_deal(
    deal_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> Deal:
    deal = await db.get(Deal, deal_id)
    if deal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deal not found",
        )
    return deal
