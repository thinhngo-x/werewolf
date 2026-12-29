FROM python:3.13-alpine
COPY app.py /app/app.py
COPY static /app/static
USER 1004:1004
WORKDIR /app
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
CMD ["python", "-u", "/app/app.py"]
