"""add UZS to deal_currency enum

Revision ID: 9c4a8e1b2f30
Revises: 545f9d17472b
Create Date: 2026-12-01 07:20:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "9c4a8e1b2f30"
down_revision: Union[str, None] = "545f9d17472b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("ALTER TYPE deal_currency ADD VALUE IF NOT EXISTS 'UZS'")


def downgrade() -> None:
    op.execute("ALTER TABLE deals ALTER COLUMN currency DROP DEFAULT")
    op.execute("ALTER TYPE deal_currency RENAME TO deal_currency_old")
    op.execute("CREATE TYPE deal_currency AS ENUM ('KZT', 'USD', 'RUB')")
    op.execute(
        "ALTER TABLE deals ALTER COLUMN currency TYPE deal_currency "
        "USING currency::text::deal_currency"
    )
    op.execute("ALTER TABLE deals ALTER COLUMN currency SET DEFAULT 'KZT'")
    op.execute("DROP TYPE deal_currency_old")
