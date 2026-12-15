from datetime import datetime

from sqlalchemy import func, select

from app.domain.models import GroupSession, Hall, TrainingSession
from app.repositories.base import BaseRepository


class HallRepository(BaseRepository[Hall]):
    model = Hall

    def is_in_use(self, hall_id: int) -> bool:
        return self._exists(select(TrainingSession.id).where(TrainingSession.hall_id == hall_id))

    def largest_upcoming_group(self, hall_id: int, after: datetime) -> int:
        """The biggest group planned in the hall from now on (0 if none): the hall must fit it."""
        query = select(func.max(GroupSession.max_participants)).where(
            GroupSession.hall_id == hall_id,
            GroupSession.start_at > after,
            GroupSession.is_cancelled.is_(False),
        )
        return self.session.scalar(query) or 0
