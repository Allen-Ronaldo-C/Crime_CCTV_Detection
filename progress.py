import time
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

router = APIRouter()
progress_state = {"value": 0}

@router.get("/progress")
def progress():
    def event_stream():
        while progress_state["value"] < 100:
            yield f"data:{progress_state['value']}\n\n"
            time.sleep(0.5)
    return StreamingResponse(event_stream(), media_type="text/event-stream")
