FROM python:3.13-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --system loja
USER loja
EXPOSE 8000
HEALTHCHECK --interval=5s --timeout=4s --retries=12 CMD ["python", "-c", "import os, urllib.request as u; u.urlopen(f'http://127.0.0.1:{os.getenv(\"PORT\", \"8000\")}/saude', timeout=3)"]
# aplica as migrações, põe os produtos iniciais se o banco estiver vazio e sobe a API
CMD ["sh", "-c", "alembic upgrade head && python -m app.semear && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
