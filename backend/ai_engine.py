import random
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("AI_API_KEY", ""))

def generate_mock_ai_suggestion(case):
    """
    Generates an AI decision suggestion based on case category and details.
    Will attempt to use Google Gemini if configured, otherwise falls back to a mock simulation.
    """
    
    # Try using Google Gemini first if key exists (and isn't the dummy string)
    api_key = os.getenv("AI_API_KEY", "")
    if api_key and api_key != "your_gemini_api_key_here":
        try:
            model = genai.GenerativeModel('gemini-2.5-flash')
            prompt = f'''
            You are an expert judicial AI assistant. Analyze the following legal case and provide a suggested legal decision.
            You MUST carefully weigh the claims made in the 'Plaintiff View' against the counter-claims and defense in the 'Accused View' to determine a fair and balanced verdict.
            If the Accused View is missing, note that only one side of the story is presented.
            You must output ONLY valid JSON format with the exact following schema, nothing else (no markdown blocks):
            {{
                "confidence_percentage": <float between 0 and 100>,
                "suggested_decision": "<short string decision>",
                "detailed_reasoning": "<string reasoning explicitly mentioning both sides if provided>",
                "precedents_referenced": [
                    {{"title": "<precedent title>", "summary": "<precedent summary>"}}
                ]
            }}

            Case ID: {case.id}
            Title: {case.title}
            Category: {case.category}
            Plaintiff: {case.plaintiff_name}
            Accused/Defendant: {case.accused_name}
            Plaintiff View / Description: {case.description}
            Accused View / Defense: {case.accused_views if case.accused_views else 'None provided yet. Proceed considering only the plaintiff side, but strongly advise that accused defense is missing.'}
            '''
            response = model.generate_content(prompt)
            text_resp = response.text.strip()
            
            # Clean up Markdown formatting from Gemini response if present
            if text_resp.startswith("```json"):
                text_resp = text_resp[7:]
            elif text_resp.startswith("```"):
                text_resp = text_resp[3:]
            if text_resp.endswith("```"):
                text_resp = text_resp[:-3]
                
            data = json.loads(text_resp.strip())
            data["case_id"] = case.id
            return data
            
        except Exception as e:
            print(f"Gemini API Error, falling back to mock: {e}")
            
    # Mock knowledge base / precedents fallback
    
    # Mock knowledge base / precedents
    knowledge_base = {
        "Civil": {
            "precedents": [
                {"title": "Smith v. Jones (2018)", "summary": "Ruled that verbal agreements regarding property boundaries are non-binding without written consent."},
                {"title": "Estate of Doe (2020)", "summary": "Established precedence for financial restitution in cases of undocumented boundary encroachment."}
            ],
            "reasoning": "Based on evidential history in similar civil disputes, the documentation supports the plaintiff's claim regarding property boundaries. Contractual obligations appear unfulfilled by the accused.",
            "decision": "Rule in favor of Plaintiff (Financial Restitution)"
        },
        "Criminal": {
            "precedents": [
                {"title": "State v. Anderson (2015)", "summary": "Set the standard for evaluating digital evidence credibility without eyewitness corroboration."},
                {"title": "People v. Ramirez (2021)", "summary": "Conviction upheld based on similar circumstantial evidentiary profiles despite lack of motive."}
            ],
            "reasoning": "Evidentiary data matches statutory requirements for the charge. The accused's alibi lacks corroboration. Historically, cases with this evidence profile result in conviction.",
            "decision": "Guilty (Requires Sentencing Evaluation)"
        },
        "Corporate": {
            "precedents": [
                {"title": "TechCorp v. Innovate LLC (2019)", "summary": "Granted immediate injunction when intellectual property theft was linked to a recently exited employee under NDA."}
            ],
            "reasoning": "Breach of NDA is highly probable based on the timeline of leaked documentation. Preliminary evidence aligns with the plaintiff's intellectual property registry.",
            "decision": "Injunction Granted for Plaintiff"
        }
    }
    
    category_data = knowledge_base.get(case.category, {
        "precedents": [
            {"title": "General Judiciary Precedent #1024", "summary": "Standard operating procedure for non-categorical disputes requiring mandatory arbitration."}
        ],
        "reasoning": f"Analysis of the facts provided in {case.title} suggests a standard dispute resolution without escalating to trial.",
        "decision": "Mediation Recommended"
    })
    
    # Generate a realistic-looking confidence score between 75% and 98%
    confidence = round(random.uniform(75.5, 98.9), 1)
    
    return {
        "case_id": case.id,
        "confidence_percentage": confidence,
        "suggested_decision": category_data["decision"],
        "detailed_reasoning": category_data["reasoning"],
        "precedents_referenced": category_data["precedents"]
    }
