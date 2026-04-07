from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/agent", tags=["agent"])


class ChatMessage(BaseModel):
    role: str  # "human" | "ai"
    content: str


class ChatRequest(BaseModel):
    message: str
    chat_history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str


@router.post("/chat", response_model=ChatResponse)
async def chat_with_cv_agent(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """Send a message to the CV Agent. Requires authentication."""
    # Lazy import — prevents startup crash if langchain packages aren't installed yet
    try:
        from langchain_core.messages import AIMessage, HumanMessage
        from app.agents.cv_agent import agent_executor
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"CV Agent is not available. Install langchain packages: {exc}",
        )

    history = []
    for msg in (body.chat_history or []):
        if msg.role == "human":
            history.append(HumanMessage(content=msg.content))
        elif msg.role == "ai":
            history.append(AIMessage(content=msg.content))

    try:
        result = await agent_executor.ainvoke(
            {"input": body.message, "chat_history": history},
            config={"metadata": {"user_id": str(current_user.id)}},
        )
        return ChatResponse(response=result["output"])
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
