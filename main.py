from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import pandas as pd

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Load dataset once
df = pd.read_csv("drugsComTrain_raw.csv")

@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


# API to get all diseases
@app.get("/diseases")
def get_diseases():
    diseases = sorted(df['condition'].dropna().unique().tolist())
    return {"diseases": diseases}


# Recommendation API
@app.get("/recommend")
def recommend_drugs(condition: str):

    condition_data = df[df['condition'] == condition]

    if condition_data.empty:
        return {"error": "Condition not found"}

    drug_stats = condition_data.groupby('drugName').agg({
        'rating': 'mean',
        'usefulCount': 'sum'
    }).reset_index()

    drug_stats = drug_stats.sort_values(
        by=['rating', 'usefulCount'],
        ascending=False
    )

    top_drugs = drug_stats.head(5)['drugName'].tolist()

    return {"recommended_drugs": top_drugs}