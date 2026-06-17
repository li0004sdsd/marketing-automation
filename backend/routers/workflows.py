from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/workflows", tags=["workflows"])


@router.get("/", response_model=List[schemas.WorkflowOut])
def list_workflows(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Workflow).filter(models.Workflow.owner_id == current_user.id).all()


@router.post("/", response_model=schemas.WorkflowOut, status_code=201)
def create_workflow(body: schemas.WorkflowCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    workflow = models.Workflow(owner_id=current_user.id, **body.model_dump())
    db.add(workflow)
    db.commit()
    db.refresh(workflow)
    return workflow


@router.get("/{workflow_id}", response_model=schemas.WorkflowOut)
def get_workflow(workflow_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    workflow = db.query(models.Workflow).filter(
        models.Workflow.id == workflow_id,
        models.Workflow.owner_id == current_user.id
    ).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow


@router.put("/{workflow_id}", response_model=schemas.WorkflowOut)
def update_workflow(workflow_id: int, body: schemas.WorkflowUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    workflow = db.query(models.Workflow).filter(
        models.Workflow.id == workflow_id,
        models.Workflow.owner_id == current_user.id
    ).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(workflow, field, value)
    db.commit()
    db.refresh(workflow)
    return workflow


@router.delete("/{workflow_id}", status_code=204)
def delete_workflow(workflow_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    workflow = db.query(models.Workflow).filter(
        models.Workflow.id == workflow_id,
        models.Workflow.owner_id == current_user.id
    ).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    db.delete(workflow)
    db.commit()
