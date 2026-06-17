import json
from typing import List, Dict, Any


def _evaluate_condition(condition: Dict[str, Any], event_data: Dict[str, Any]) -> bool:
    field = condition.get("field", "")
    operator = condition.get("operator", "equals")
    value = condition.get("value", "")
    actual = event_data.get(field)

    if operator == "equals":
        return str(actual) == str(value)
    if operator == "not_equals":
        return str(actual) != str(value)
    if operator == "contains":
        return str(value).lower() in str(actual).lower()
    if operator == "greater_than":
        try:
            return float(actual) > float(value)
        except (TypeError, ValueError):
            return False
    if operator == "less_than":
        try:
            return float(actual) < float(value)
        except (TypeError, ValueError):
            return False
    return True


def _execute_action(action: Dict[str, Any]) -> str:
    action_type = action.get("type", "unknown")
    config = action.get("config", {})

    if action_type == "send_email":
        to = config.get("to", "")
        subject = config.get("subject", "")
        return f"send_email:to={to},subject={subject}"

    if action_type == "add_tag":
        tag = config.get("tag", "")
        return f"add_tag:{tag}"

    if action_type == "remove_tag":
        tag = config.get("tag", "")
        return f"remove_tag:{tag}"

    if action_type == "update_field":
        field = config.get("field", "")
        value = config.get("value", "")
        return f"update_field:{field}={value}"

    if action_type == "wait":
        duration = config.get("duration", 0)
        unit = config.get("unit", "minutes")
        return f"wait:{duration}_{unit}"

    if action_type == "webhook":
        url = config.get("url", "")
        return f"webhook:{url}"

    return f"unknown_action:{action_type}"


def evaluate_workflow(steps_json: str, event_type: str, event_data: Dict[str, Any]) -> List[str]:
    try:
        steps = json.loads(steps_json)
    except (json.JSONDecodeError, TypeError):
        return []

    if not steps:
        return []

    trigger_step = steps[0] if steps else {}
    if trigger_step.get("type") != "trigger":
        return []

    trigger_event = trigger_step.get("config", {}).get("event_type", "")
    if trigger_event and trigger_event != event_type:
        return []

    actions_fired = []

    for step in steps[1:]:
        step_type = step.get("type")

        if step_type == "condition":
            conditions = step.get("config", {}).get("conditions", [])
            logic = step.get("config", {}).get("logic", "all")
            results = [_evaluate_condition(c, event_data) for c in conditions]
            if logic == "all" and not all(results):
                break
            if logic == "any" and not any(results):
                break

        elif step_type == "action":
            result = _execute_action(step.get("config", {}))
            actions_fired.append(result)

    return actions_fired
