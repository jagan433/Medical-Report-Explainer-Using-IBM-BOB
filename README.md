# AI Medical Report Explainer

A web application built with **Python Flask** and **IBM watsonx.ai Granite LLM** that explains medical test reports in plain language.

---

## Features

- 🩺 Paste any medical report (CBC, Lipid Panel, Thyroid, Diabetes, etc.)
- 🤖 Explains results in simple language using IBM Granite-3.3-8B-Instruct
- 🌐 8 language options (English, Hindi, Spanish, French, Arabic, Chinese, Portuguese, Bengali)
- 📋 Sample reports included for quick testing
- 📋 Copy explanation to clipboard
- ⚡ Responsive UI — works on desktop and mobile

---

## Project Structure

```
medical-report-explainer/
├── app.py                   # Flask backend + watsonx.ai integration
├── config.env               # IBM Cloud credentials
├── requirements.txt         # Python dependencies
├── templates/
│   └── index.html           # Main HTML page
└── static/
    ├── css/
    │   └── style.css        # Responsive stylesheet
    └── js/
        └── app.js           # Frontend logic
```

---

## Setup & Run

### 1. Create a virtual environment

```bash
cd medical-report-explainer
python -m venv venv
```

Activate it:
- **Windows**: `venv\Scripts\activate`
- **macOS/Linux**: `source venv/bin/activate`

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure credentials

Edit `config.env` and verify your credentials:

```
IBM_API_KEY=<your-ibm-api-key>
IBM_PROJECT_ID=<your-project-id>
IBM_URL=https://us-south.ml.cloud.ibm.com
IBM_MODEL_ID=ibm-granite/granite-3.3-8b-instruct
```

### 4. Run the app

```bash
python app.py
```

Visit **http://localhost:5000** in your browser.

---

## API Endpoint

| Method | URL | Body | Response |
|--------|-----|------|----------|
| `POST` | `/explain` | `{"report_text": "...", "language": "English"}` | `{"explanation": "..."}` |

---

## Disclaimer

This application is for **informational purposes only**. Always consult a qualified healthcare professional for medical advice.
