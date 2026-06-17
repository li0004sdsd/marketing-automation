from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import json
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.post("/events", status_code=201)
def record_event(body: schemas.AnalyticsEventCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == body.campaign_id,
        models.Campaign.owner_id == current_user.id,
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    event = models.AnalyticsEvent(
        campaign_id=body.campaign_id,
        event_type=body.event_type,
        user_identifier=body.user_identifier,
        metadata_=json.dumps(body.metadata_),
    )
    db.add(event)
    db.commit()
    return {"status": "recorded"}


@router.get("/campaigns/{campaign_id}", response_model=schemas.AnalyticsSummary)
def get_campaign_analytics(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id,
        models.Campaign.owner_id == current_user.id,
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    events = db.query(models.AnalyticsEvent).filter(models.AnalyticsEvent.campaign_id == campaign_id).all()

    sends = sum(1 for e in events if e.event_type == "send")
    opens = sum(1 for e in events if e.event_type == "open")
    clicks = sum(1 for e in events if e.event_type == "click")
    conversions = sum(1 for e in events if e.event_type == "conversion")

    open_rate = round(opens / sends * 100, 2) if sends > 0 else 0.0
    click_rate = round(clicks / sends * 100, 2) if sends > 0 else 0.0
    conversion_rate = round(conversions / sends * 100, 2) if sends > 0 else 0.0

    return schemas.AnalyticsSummary(
        campaign_id=campaign_id,
        sends=sends,
        opens=opens,
        clicks=clicks,
        conversions=conversions,
        open_rate=open_rate,
        click_rate=click_rate,
        conversion_rate=conversion_rate,
    )


@router.get("/overview")
def get_overview(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaigns = db.query(models.Campaign).filter(models.Campaign.owner_id == current_user.id).all()
    campaign_ids = [c.id for c in campaigns]

    total_sends = 0
    total_opens = 0
    total_clicks = 0
    total_conversions = 0

    if campaign_ids:
        events = db.query(models.AnalyticsEvent).filter(models.AnalyticsEvent.campaign_id.in_(campaign_ids)).all()
        total_sends = sum(1 for e in events if e.event_type == "send")
        total_opens = sum(1 for e in events if e.event_type == "open")
        total_clicks = sum(1 for e in events if e.event_type == "click")
        total_conversions = sum(1 for e in events if e.event_type == "conversion")

    return {
        "total_campaigns": len(campaigns),
        "active_campaigns": sum(1 for c in campaigns if c.status == "active"),
        "total_sends": total_sends,
        "total_opens": total_opens,
        "total_clicks": total_clicks,
        "total_conversions": total_conversions,
        "open_rate": round(total_opens / total_sends * 100, 2) if total_sends > 0 else 0.0,
        "click_rate": round(total_clicks / total_sends * 100, 2) if total_sends > 0 else 0.0,
    }
