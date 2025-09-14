from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uuid
import os
from datetime import datetime
from sqlalchemy.orm import Session
import asyncio

# Import database and services
from database import get_db, create_tables, Workflow, ChatSession, Document
from services.llm_service import llm_service
from services.file_processor import file_processor

app = FastAPI(title="GenAI Stack Backend", version="1.0.0")

# Create database tables on startup
@app.on_event("startup")
def on_startup():
    create_tables()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class NodeData(BaseModel):
    id: str
    type: str
    position: dict
    data: dict

class EdgeData(BaseModel):
    id: str
    source: str
    target: str
    type: str = "bezier"

class WorkflowCreate(BaseModel):
    name: str
    description: str
    nodes: List[NodeData]
    edges: List[EdgeData]

class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None
    workflow_id: str

class ExecuteWorkflowRequest(BaseModel):
    query: str
    workflow_id: str

# Basic endpoints
@app.get("/")
async def root():
    return {"message": "GenAI Stack Backend is running with AI POWER! 🚀"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Workflow management
@app.get("/workflows")
async def get_workflows(db: Session = Depends(get_db)):
    workflows = db.query(Workflow).all()
    return {"workflows": [{
        "id": w.id,
        "name": w.name,
        "description": w.description,
        "nodes": w.nodes,
        "edges": w.edges,
        "created_at": w.created_at.isoformat(),
        "updated_at": w.updated_at.isoformat()
    } for w in workflows]}

@app.get("/workflows/{workflow_id}")
async def get_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow

@app.post("/workflows")
async def create_workflow(workflow: WorkflowCreate, db: Session = Depends(get_db)):
    workflow_id = str(uuid.uuid4())
    
    db_workflow = Workflow(
        id=workflow_id,
        name=workflow.name,
        description=workflow.description,
        nodes=[node.dict() for node in workflow.nodes],
        edges=[edge.dict() for edge in workflow.edges]
    )
    
    db.add(db_workflow)
    db.commit()
    db.refresh(db_workflow)
    
    return db_workflow

@app.put("/workflows/{workflow_id}")
async def update_workflow(workflow_id: str, workflow: WorkflowCreate, db: Session = Depends(get_db)):
    db_workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not db_workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    db_workflow.name = workflow.name
    db_workflow.description = workflow.description
    db_workflow.nodes = [node.dict() for node in workflow.nodes]
    db_workflow.edges = [edge.dict() for edge in workflow.edges]
    db_workflow.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(db_workflow)
    
    return db_workflow

@app.delete("/workflows/{workflow_id}")
async def delete_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    db.delete(workflow)
    db.commit()
    
    return {"message": "Workflow deleted successfully"}

# File upload with processing
@app.post("/upload")
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    try:
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join("uploads", unique_filename)
        
        # Save file
        content = await file.read()
        with open(file_path, "wb") as buffer:
            buffer.write(content)
        
        # Process file
        processing_result = await file_processor.process_file(file_path, file.filename)
        
        # Save to database
        db_document = Document(
            id=str(uuid.uuid4()),
            filename=unique_filename,
            original_name=file.filename,
            file_path=file_path,
            file_size=str(len(content)),
            processed=str(processing_result["success"])
        )
        
        db.add(db_document)
        db.commit()
        db.refresh(db_document)
        
        return {
            "success": True,
            "document_id": db_document.id,
            "filename": unique_filename,
            "original_name": file.filename,
            "file_size": len(content),
            "processing_result": processing_result,
            "extracted_text": processing_result["text"] if processing_result["success"] else None
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")

# REAL AI CHAT ENDPOINT
@app.post("/chat")
async def chat_with_workflow(chat_message: ChatMessage, db: Session = Depends(get_db)):
    try:
        # Get workflow
        workflow = db.query(Workflow).filter(Workflow.id == chat_message.workflow_id).first()
        if not workflow:
            raise HTTPException(status_code=404, detail="Workflow not found")
        
        # Execute workflow with the message
        response = await execute_workflow(chat_message.message, workflow)
        
        # Save chat session
        session_id = chat_message.session_id or str(uuid.uuid4())
        
        return {
            "success": True,
            "response": response,
            "session_id": session_id,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat processing failed: {str(e)}")

# Workflow execution
async def execute_workflow(query: str, workflow: Workflow) -> str:
    """Execute the workflow with the given query"""
    try:
        # Simple workflow execution logic
        # This can be enhanced based on your specific workflow structure
        
        # Check if workflow has LLM node
        llm_node = next((node for node in workflow.nodes if node["type"] == "llm"), None)
        
        if llm_node:
            # Get LLM configuration
            model = llm_node["data"].get("model", "gpt-3.5-turbo")
            temperature = llm_node["data"].get("temperature", 0.7)
            
            # Process with LLM
            response = await llm_service.process_with_llm(query, None, model, temperature)
            return response
        else:
            # Default response if no LLM node
            return await llm_service.process_with_llm(query, None, "gpt-3.5-turbo", 0.7)
            
    except Exception as e:
        return f"Workflow execution error: {str(e)}"

# Test AI endpoints
@app.post("/test/ai")
async def test_ai(prompt: str, model: str = "gpt-3.5-turbo"):
    """Test endpoint for AI models"""
    try:
        if "gpt" in model:
            response = await llm_service.call_openai(prompt, model)
        elif "gemini" in model:
            response = await llm_service.call_gemini(prompt, model)
        else:
            response = await llm_service.call_openai(prompt)
        
        return {"success": True, "response": response, "model": model}
    except Exception as e:
        return {"success": False, "error": str(e)}

@app.post("/test/search")
async def test_search(query: str, provider: str = "serpapi"):
    """Test endpoint for web search"""
    try:
        results = await llm_service.web_search(query, provider)
        return {"success": True, "results": results, "provider": provider}
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)