import fitz  # PyMuPDF
import os
from typing import List, Optional
import uuid

class FileProcessor:
    def __init__(self):
        self.upload_dir = "uploads"
        os.makedirs(self.upload_dir, exist_ok=True)
    
    async def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file using PyMuPDF"""
        try:
            text = ""
            with fitz.open(file_path) as doc:
                for page in doc:
                    text += page.get_text() + "\n\n"
            return text.strip()
        except Exception as e:
            return f"PDF Extraction Error: {str(e)}"
    
    async def extract_text_from_txt(self, file_path: str) -> str:
        """Extract text from TXT file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read()
        except Exception as e:
            return f"TXT Extraction Error: {str(e)}"
    
    async def process_file(self, file_path: str, original_filename: str) -> dict:
        """Process uploaded file and extract text"""
        try:
            file_extension = os.path.splitext(original_filename)[1].lower()
            
            if file_extension == '.pdf':
                text = await self.extract_text_from_pdf(file_path)
            elif file_extension == '.txt':
                text = await self.extract_text_from_txt(file_path)
            else:
                text = f"Unsupported file type: {file_extension}"
            
            return {
                "success": True,
                "text": text,
                "file_type": file_extension,
                "file_size": os.path.getsize(file_path)
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "text": ""
            }

# Global instance
file_processor = FileProcessor()