import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from ibm_watsonx_ai import APIClient, Credentials
from ibm_watsonx_ai.foundation_models import ModelInference
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams

load_dotenv(dotenv_path="config.env")

app = Flask(__name__)

# ── IBM watsonx.ai configuration ─────────────────────────────────────────────
IBM_API_KEY   = os.getenv("IBM_API_KEY")
IBM_PROJECT_ID = os.getenv("IBM_PROJECT_ID")
IBM_URL       = os.getenv("IBM_URL", "https://us-south.ml.cloud.ibm.com")
IBM_MODEL_ID  = os.getenv("IBM_MODEL_ID", "meta-llama/llama-3-3-70b-instruct")


def get_model() -> ModelInference:
    """Initialise and return the Granite model inference client."""
    credentials = Credentials(
        url=IBM_URL,
        api_key=IBM_API_KEY,
    )
    client = APIClient(credentials=credentials)
    model = ModelInference(
        model_id=IBM_MODEL_ID,
        api_client=client,
        project_id=IBM_PROJECT_ID,
        params={
            GenParams.MAX_NEW_TOKENS: 1024,
            GenParams.TEMPERATURE: 0.3,
            GenParams.TOP_P: 0.9,
            GenParams.REPETITION_PENALTY: 1.1,
        },
    )
    return model


def build_prompt(report_text: str, language: str = "English") -> str:
    """Construct the explanation prompt sent to Granite."""
    return f"""You are a compassionate and knowledgeable medical assistant. Your job is to explain medical test reports to patients in simple, clear, and reassuring language that anyone can understand — no medical jargon.

Given the following medical report, please:
1. Summarise what the report is about in 1-2 sentences.
2. Explain each test result or finding in plain language.
3. Highlight any values that are abnormal (high/low) and briefly explain what that might mean.
4. Provide general lifestyle/dietary suggestions if relevant.
5. Remind the patient to consult their doctor for a proper diagnosis.

Respond in {language}.

--- MEDICAL REPORT START ---
{report_text.strip()}
--- MEDICAL REPORT END ---

Explanation:"""


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/explain", methods=["POST"])
def explain():
    data = request.get_json(force=True)
    report_text = (data.get("report_text") or "").strip()
    language    = (data.get("language") or "English").strip()

    if not report_text:
        return jsonify({"error": "No report text provided."}), 400

    if len(report_text) > 8000:
        return jsonify({"error": "Report text is too long (max 8 000 characters)."}), 400

    try:
        model  = get_model()
        prompt = build_prompt(report_text, language)
        result = model.generate_text(prompt=prompt)
        return jsonify({"explanation": result})
    except Exception as exc:
        return jsonify({"error": f"LLM error: {str(exc)}"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
