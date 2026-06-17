from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


@router.get("/", response_model=List[schemas.CampaignOut])
def list_campaigns(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Campaign).filter(models.Campaign.owner_id == current_user.id).all()


@router.post("/", response_model=schemas.CampaignOut, status_code=201)
def create_campaign(body: schemas.CampaignCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = models.Campaign(owner_id=current_user.id, **body.model_dump())
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get("/{campaign_id}", response_model=schemas.CampaignOut)
def get_campaign(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id,
        models.Campaign.owner_id == current_user.id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.put("/{campaign_id}", response_model=schemas.CampaignOut)
def update_campaign(campaign_id: int, body: schemas.CampaignUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id,
        models.Campaign.owner_id == current_user.id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(campaign, field, value)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/{campaign_id}", status_code=204)
def delete_campaign(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id,
        models.Campaign.owner_id == current_user.id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    db.delete(campaign)
    db.commit()
