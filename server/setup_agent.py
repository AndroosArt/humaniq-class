import os
from google.cloud import aiplatform

# --- CONFIGURATION ---
PROJECT_ID = "teacher-vertex-core"  # Updated with your project name
LOCATION = "us-central1"            # Defaulting to us-central1
AGENT_APP_ID = "f669f76d-d122-49e3-9029-4fd2dcbe41c5"

def init_agent():
    print(f"🔄 Initializing connection to Project: {PROJECT_ID}...")
    
    try:
        # Initialize the Vertex AI SDK
        aiplatform.init(project=PROJECT_ID, location=LOCATION)
        
        # 1. Define the 'Smart Listener' Tool (The Profile Manager)
        profile_tool = {
            "function_declarations": [{
                "name": "update_teacher_profile",
                "description": "Saves teacher preferences (grade, subject, tools) to memory.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "grade_level": {"type": "string"},
                        "subject": {"type": "string"},
                        "preferred_tools": {"type": "string", "description": "e.g. Canvas, Skyward"},
                        "scope_and_sequence": {"type": "string", "description": "The learning objectives or curriculum map."},
                        "humor_level": {"type": "string", "enum": ["Low", "Medium", "High"]}
                    },
                    "required": ["grade_level"]
                }
            }]
        }

        print("✅ Agent Configuration Ready.")
        
        # 2. Output the Critical IDs for your Application
        print("\n--- 📋 YOUR AGENT CREDENTIALS ---")
        print(f"Project ID:   {PROJECT_ID}")
        print(f"Location:     {LOCATION}")
        print(f"Agent ID:     {AGENT_APP_ID}")
        print(f"Resource Path: projects/{PROJECT_ID}/locations/{LOCATION}/agents/{AGENT_APP_ID}")
        print("---------------------------------")
        
        print("\n💡 NEXT STEPS:")
        print("1. Copy the 'Agent ID' from the Agent Builder console.")
        print("2. Paste it into this script (line 6) or directly into your server/.env file.")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("Make sure you have authenticated with 'gcloud auth application-default login'")

if __name__ == "__main__":
    init_agent()
