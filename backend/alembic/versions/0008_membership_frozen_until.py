"""membership frozen until

Revision ID: 0008
Revises: 0007
Create Date: 2026-11-08 14:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0008'
down_revision: Union[str, Sequence[str], None] = '0007'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        'memberships',
        sa.Column(
            'frozen_until',
            sa.Date(),
            nullable=True,
            comment='Last frozen day; the daily check unfreezes the membership after it',
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('memberships', 'frozen_until')
