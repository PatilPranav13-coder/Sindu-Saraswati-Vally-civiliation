FROM python:3.12-slim
WORKDIR /app
COPY . /app
RUN mkdir -p /data && chown 10001:10001 /data
USER 10001:10001
ENV SS_DB=/data/research.sqlite3
EXPOSE 8000
VOLUME ["/data"]
CMD ["python", "backend/server.py", "--host", "0.0.0.0", "--port", "8000"]
