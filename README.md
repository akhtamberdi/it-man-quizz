# IT Management Study Hub

A lightweight study website built with FastAPI and vanilla JavaScript. It includes concise notes for ten IT Management lecture topics, key concepts, selected-lecture quizzes, a mixed mock exam, and a searchable glossary.

The study notes and questions are original summaries based on the topics and text in the local lecture slides. The original PDFs are intentionally excluded from Git; they remain in `IT-in-Management-Lectures-Full/` on the local machine.

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app
```

Open [http://localhost:8000](http://localhost:8000). The API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs), and `/health` is provided as a deployment health check.

## Run tests

```bash
python -m unittest discover -s tests -v
```

## Deploy to Vercel

The app is configured for Vercel's Python runtime. In the Vercel dashboard:

1. Sign in with GitHub and import `akhtamberdi/it-man-quizz`.
2. Keep the project root set to `/` and the production branch set to `main`.
3. Choose a project name (for example, `it-man-quizz`) and deploy. Vercel will assign an available `*.vercel.app` address.

The Python version and FastAPI dependency/entrypoint are declared in `.python-version` and `pyproject.toml`. The app serves its UI and API from the same FastAPI application, so no separate frontend build or environment variables are required.

The Dockerfile and `render.yaml` remain available for other hosting options. Before making a deployment public, review the study content and confirm that it is appropriate to publish.

## API

- `GET /api/lectures` — lecture catalog
- `GET /api/lectures/{lecture_id}` — notes and key concepts for one lecture
- `GET /api/quiz?lecture_id={id}&limit=5` — a quiz for one lecture; omit `lecture_id` for mixed practice
- `GET /api/mock-exam?count=20` — mixed course exam questions
- `POST /api/quiz/grade` — grade submitted question IDs and answers
- `GET /api/glossary?search={term}` — searchable glossary

