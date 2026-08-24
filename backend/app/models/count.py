from sqlalchemy import Column, Integer, ForeignKey, String, Date, DateTime
from sqlalchemy.sql import func

from app.database import Base


class CountEntry(Base):
    __tablename__ = "count_entries"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    count_type = Column(String(20), nullable=False)

    count = Column(Integer, nullable=False)

    date = Column(Date, nullable=False, index=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )