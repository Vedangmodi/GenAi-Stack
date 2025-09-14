import os
from openai import OpenAI
import google.generativeai as genai
from dotenv import load_dotenv
import requests
from typing import Optional, Dict, Any

load_dotenv()

class LLMService:
    def __init__(self):
        # Initialize OpenAI
        self.openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
        # Initialize Gemini
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        if gemini_api_key:
            genai.configure(api_key=gemini_api_key)
        
        # SerpAPI key
        self.serpapi_key = os.getenv("SERPAPI_API_KEY")
    
    async def call_openai(self, prompt: str, model: str = "gpt-3.5-turbo", temperature: float = 0.7) -> str:
        """Call OpenAI GPT model"""
        try:
            response = self.openai_client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                temperature=temperature,
                max_tokens=1000
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"OpenAI Error: {str(e)}"
    
    async def call_gemini(self, prompt: str, model: str = "gemini-pro", temperature: float = 0.7) -> str:
        """Call Google Gemini model"""
        try:
            model = genai.GenerativeModel(model)
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Gemini Error: {str(e)}"
    
    async def web_search(self, query: str, provider: str = "serpapi", max_results: int = 5) -> list:
        """Perform web search using SerpAPI or Brave"""
        try:
            if provider == "serpapi" and self.serpapi_key:
                return await self._serpapi_search(query, max_results)
            else:
                return await self._mock_search(query, max_results)
        except Exception as e:
            return [f"Search Error: {str(e)}"]
    
    async def _serpapi_search(self, query: str, max_results: int) -> list:
        """Search using SerpAPI"""
        params = {
            "q": query,
            "api_key": self.serpapi_key,
            "engine": "google",
            "num": max_results
        }
        
        response = requests.get("https://serpapi.com/search", params=params)
        results = response.json()
        
        search_results = []
        if "organic_results" in results:
            for item in results["organic_results"][:max_results]:
                search_results.append({
                    "title": item.get("title", ""),
                    "url": item.get("link", ""),
                    "snippet": item.get("snippet", "")
                })
        
        return search_results
    
    async def _mock_search(self, query: str, max_results: int) -> list:
        """Mock search for development"""
        return [{
            "title": f"Mock result for: {query}",
            "url": "https://example.com",
            "snippet": f"This is a mock search result for your query: '{query}'. In production, this would be real web search results."
        } for _ in range(max_results)]
    
    async def process_with_llm(self, query: str, context: Optional[str] = None, 
                              model: str = "gpt-3.5-turbo", temperature: float = 0.7) -> str:
        """Process query with LLM, optionally using context"""
        try:
            if context:
                prompt = f"""Based on the following context and user query, provide a helpful response.

Context: {context}

User Query: {query}

Please provide a comprehensive answer:"""
            else:
                prompt = f"""Please respond to the following user query in a helpful and informative manner.

User Query: {query}

Response:"""
            
            if "gpt" in model:
                return await self.call_openai(prompt, model, temperature)
            elif "gemini" in model:
                return await self.call_gemini(prompt, model, temperature)
            else:
                return await self.call_openai(prompt, "gpt-3.5-turbo", temperature)
                
        except Exception as e:
            return f"LLM Processing Error: {str(e)}"

# Global instance
llm_service = LLMService()