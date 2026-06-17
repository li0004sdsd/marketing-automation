from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


class CampaignCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    status: Optional[str] = "draft"
    trigger_type: Optional[str] = "manual"
    audience_filter: Optional[str] = "{}"
    content: Optional[str] = "{}"


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    trigger_type: Optional[str] = None
    audience_filter: Optional[str] = None
    content: Optional[str] = None


class CampaignOut(BaseModel):
    id: int
    owner_id: int
    name: str
    description: str
    status: str
    trigger_type: str
    audience_filter: str
    content: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class WorkflowCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    steps: Optional[str] = "[]"
    is_active: Optional[int] = 1


class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    steps: Optional[str] = None
    is_active: Optional[int] = None


class WorkflowOut(BaseModel):
    id: int
    owner_id: int
    name: str
    description: str
    steps: str
    is_active: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TriggerEventIn(BaseModel):
    workflow_id: int
    event_type: str
    event_data: Optional[dict] = {}


class TriggerEventOut(BaseModel):
    workflow_id: int
    executed: bool
    actions_fired: List[str]
    message: str


class AnalyticsSummary(BaseModel):
    campaign_id: int
    sends: int
    opens: int
    clicks: int
    conversions: int
    open_rate: float
    click_rate: float
    conversion_rate: float


class AnalyticsEventCreate(BaseModel):
    campaign_id: int
    event_type: str
    user_identifier: Optional[str] = ""
    metadata_: Optional[dict] = {}
