"""Stateless practice endpoint. No messages leave the shop."""
from datetime import datetime, timezone
from typing import Literal
from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter()


class Draft(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')
    channel: Literal['Email', 'Push']
    event: Literal['paid', 'ready']
    message: str = Field(min_length=1, max_length=80)
    urgent: bool = Field(strict=True)


class Stage(BaseModel):
    name: str
    time: datetime
    output: str


@router.post('/api/dispatch/preview')
def preview(draft: Draft) -> list[Stage]:
    label = {'paid': 'Оплачен', 'ready': 'Готов к выдаче'}[draft.event]
    text = draft.message.replace('{status}', label)
    priority = 'high' if draft.urgent else 'normal'
    return [
        Stage(name=name, time=datetime.now(timezone.utc), output=value)
        for name, value in [('Webhook', draft.event), ('Template', text),
                            (draft.channel, f'status_code:200 · {priority} · {text}')]
    ]
