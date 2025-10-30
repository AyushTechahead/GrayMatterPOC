
import os
import requests
import json
from typing import List, Dict, Any
from openai import OpenAI
import time

ALLOW_MOCKS = os.getenv("ALLOW_MOCKS", "true").lower() == "true"
PERPLEXITY_API_KEY = os.getenv("PERPLEXITY_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

# Initialize OpenAI client
openai_client = None
if OPENAI_API_KEY:
    openai_client = OpenAI(api_key=OPENAI_API_KEY)

def perplexity_search(query: str, domain: str = "news") -> List[Dict[str, str]]:
    """
    Search using Perplexity API.
    Falls back to mock data if ALLOW_MOCKS=true or API key is missing.
    """
    if ALLOW_MOCKS or not PERPLEXITY_API_KEY:
        # Mock data for development/testing
        base = [
            {"title": f"{domain.title()} result A for {query}", "url": f"https://example.com/{domain}/a", "snippet": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. This is a mock result for testing purposes."},
            {"title": f"{domain.title()} result B for {query}", "url": f"https://example.com/{domain}/b", "snippet": "Consectetur adipiscing elit, sed do eiusmod tempor incididunt. Another mock result for development."},
            {"title": f"{domain.title()} result C for {query}", "url": f"https://example.com/{domain}/c", "snippet": "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Third mock result."},
        ]
        return base

    try:
        # Real Perplexity API call
        headers = {
            "Authorization": f"Bearer {PERPLEXITY_API_KEY}",
            "Content-Type": "application/json"
        }
        
        # Customize search based on domain
        search_query = query
        if domain == "research":
            search_query = f"academic research papers about {query}"
        elif domain == "news":
            search_query = f"latest news about {query}"
        
        payload = {
            "model": "llama-3.1-sonar-small-128k-online",
            "messages": [
                {
                    "role": "system",
                    "content": f"You are a web search assistant. Find relevant {domain} articles about the query and return them in a structured format."
                },
                {
                    "role": "user",
                    "content": f"Search for: {search_query}. Return top 5 results with title, URL, and brief snippet."
                }
            ],
            "max_tokens": 1000,
            "temperature": 0.2,
            "return_citations": True
        }
        
        response = requests.post(
            "https://api.perplexity.ai/chat/completions",
            headers=headers,
            json=payload,
            timeout=30
        )
        response.raise_for_status()
        
        data = response.json()
        
        # Parse citations from Perplexity response
        results = []
        citations = data.get("citations", [])
        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
        
        # If citations available, use them
        if citations:
            for i, url in enumerate(citations[:5]):
                results.append({
                    "title": f"Result {i+1} for {query}",
                    "url": url,
                    "snippet": content[:200] if i == 0 else f"Relevant information about {query}"
                })
        else:
            # Fallback: create result from content
            results.append({
                "title": f"Search results for {query}",
                "url": "https://www.perplexity.ai",
                "snippet": content[:300]
            })
        
        return results if results else _mock_results(query, domain)
    
    except requests.exceptions.RequestException as e:
        print(f"Perplexity API error: {e}")
        # Fallback to mock data on error
        return _mock_results(query, domain)
    except Exception as e:
        print(f"Unexpected error in perplexity_search: {e}")
        return _mock_results(query, domain)

def _mock_results(query: str, domain: str) -> List[Dict[str, str]]:
    """Helper function for mock results"""
    return [
        {"title": f"{domain.title()} result A for {query}", "url": f"https://example.com/{domain}/a", "snippet": "Lorem ipsum dolor sit amet."},
        {"title": f"{domain.title()} result B for {query}", "url": f"https://example.com/{domain}/b", "snippet": "Consectetur adipiscing elit."},
        {"title": f"{domain.title()} result C for {query}", "url": f"https://example.com/{domain}/c", "snippet": "Sed do eiusmod tempor incididunt."},
    ]

def llm_generate(prompt: str, task: str = "generic", temperature: float = 0.7) -> Any:
    """
    Generate content using OpenAI GPT-4o.
    Falls back to mock data if ALLOW_MOCKS=true or API key is missing.
    """
    if ALLOW_MOCKS or not openai_client:
        # Mock responses for development
        return _mock_llm_response(prompt, task)

    try:
        # System prompts for different tasks
        system_prompts = {
            "news": "You are an AI news summarizer. Create concise, informative summaries of news articles.",
            "research": "You are an academic research assistant. Provide clear overviews of research papers with key findings.",
            "roadmap": "You are a learning path designer. Create structured learning roadmaps with progressive sections.",
            "quiz": "You are an educational content creator. Generate engaging multiple-choice quizzes with explanations."
        }
        
        system_prompt = system_prompts.get(task, "You are a helpful AI assistant.")
        
        # Add JSON formatting instructions for structured tasks
        if task in ["roadmap", "quiz"]:
            system_prompt += " Always respond with valid JSON only, no additional text."
        
        # Call OpenAI GPT-4o
        response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            temperature=temperature,
            max_tokens=1500 if task in ["roadmap", "quiz"] else 800
        )
        
        content = response.choices[0].message.content.strip()
        
        # Parse JSON for structured tasks
        if task in ["roadmap", "quiz"]:
            try:
                # Remove markdown code blocks if present
                if content.startswith("```"):
                    content = content.split("```")[1]
                    if content.startswith("json"):
                        content = content[4:]
                    content = content.strip()
                
                return json.loads(content)
            except json.JSONDecodeError:
                print(f"Failed to parse JSON from LLM response for task: {task}")
                return _mock_llm_response(prompt, task)
        
        return content
    
    except Exception as e:
        print(f"OpenAI API error: {e}")
        # Fallback to mock data on error
        return _mock_llm_response(prompt, task)

def _mock_llm_response(prompt: str, task: str) -> Any:
    """Helper function for mock LLM responses"""
    if task == "news":
        return f"Summary: This article discusses {prompt[:100]}... [Mock summary for development]"
    if task == "research":
        return f"Overview: This research paper explores {prompt[:100]}... [Mock overview for development]"
    if task == "roadmap":
        return {
            "sections": [
                {"title": "Foundations", "bullets": ["Understand basic concepts", "Learn key terminology", "Set up environment"]},
                {"title": "Core Concepts", "bullets": ["Deep dive into theory", "Practice with examples", "Common pitfalls to avoid"]},
                {"title": "Hands-on Projects", "bullets": ["Build project 1", "Build project 2", "Deploy your work"]},
                {"title": "Advanced Topics", "bullets": ["Performance optimization", "Best practices", "Real-world tradeoffs"]},
            ]
        }
    if task == "quiz":
        return {
            "questions": [
                {"q": "What is the main concept?", "choices": ["Option A", "Option B", "Option C", "Option D"], "answer": "Option A", "explain": "This is correct because it aligns with the fundamental principles."},
                {"q": "How does it work?", "choices": ["Method 1", "Method 2", "Method 3", "Method 4"], "answer": "Method 2", "explain": "Method 2 is the standard approach used in practice."},
                {"q": "What are the benefits?", "choices": ["Benefit A", "Benefit B", "Benefit C", "Benefit D"], "answer": "Benefit C", "explain": "Benefit C provides the most significant advantage."},
                {"q": "When should you use it?", "choices": ["Scenario 1", "Scenario 2", "Scenario 3", "Scenario 4"], "answer": "Scenario 4", "explain": "Scenario 4 is the ideal use case for this approach."},
                {"q": "What is the key takeaway?", "choices": ["Point A", "Point B", "Point C", "Point D"], "answer": "Point A", "explain": "Point A summarizes the core concept effectively."},
            ]
        }
    return f"Result: {prompt[:120]}... [Mock response]"
