from datetime import date
from pydantic import BaseModel, ConfigDict


class CountCreate(BaseModel):
    count_type: str
    count: int
    date: date


class CountResponse(BaseModel):
    id: int
    user_id: int
    count_type: str
    count: int
    date: date

    model_config = ConfigDict(from_attributes=True)