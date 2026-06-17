from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import json
from database import get_db
import models
import schemas
from auth import get_current_user
from engine import evaluate_workflow

router = APIRouter(prefix="/events", tags=["events"])


@router.post("/trigger", response_model=schemas.TriggerEventOut)
def trigger_event(body: schemas.TriggerEventIn, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    workflow = db.query(models.Workflow).filter(
        models.Workflow.id == body.workflow_id,
        models.Workflow.owner_id == current_user.id,
        models.Workflow.is_active == 1,
    ).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found or inactive")

    actions_fired = evaluate_workflow(workflow.steps, body.event_type, body.event_data)

    event = models.WorkflowEvent(
        workflow_id=workflow.id,
        event_type=body.event_type,
        event_data=json.dumps(body.event_data),
        result=json.dumps({"actions_fired": actions_fired}),
    )
    db.add(event)
    db.commit()

    return schemas.TriggerEventOut(
        workflow_id=workflow.id,
        executed=True,
        actions_fired=actions_fired,
        message=f"Workflow executed: {len(actions_fired)} action(s) fired",
    )
