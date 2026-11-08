"""canonical client phones

Revision ID: 0007
Revises: 0006
Create Date: 2026-11-08 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = '0007'
down_revision: Union[str, Sequence[str], None] = '0006'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Bring Ukrainian numbers saved before normalization to +380… (see app/domain/phones.py).

    A row is changed only if its canonical form is free: if the same number already exists as
    +380…, the old row is a duplicate entered by hand and is left for the staff to resolve.
    """
    op.execute("""
        UPDATE clients AS c SET phone = '+38' || c.phone
        WHERE c.phone ~ '^0[0-9]{9}$'
          AND NOT EXISTS (SELECT 1 FROM clients o WHERE o.phone = '+38' || c.phone)
    """)
    op.execute("""
        UPDATE clients AS c SET phone = '+' || c.phone
        WHERE c.phone ~ '^380[0-9]{9}$'
          AND NOT EXISTS (SELECT 1 FROM clients o WHERE o.phone = '+' || c.phone)
    """)


def downgrade() -> None:
    """Nothing to undo: the original spelling of a number is not kept, and +380… is valid input."""
