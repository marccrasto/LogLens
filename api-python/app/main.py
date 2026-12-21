from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.db import pool
from app.logging_config import configure_logging
from app.middleware import request_id_middleware
from app.routers import analytics, health

configure_logging(settings.log_level)


# Lifespan: code before `yield` runs once at startup, code after it at shutdown.
# (It replaces the older @app.on_event("startup") style.)
@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()


app = FastAPI(title="LogLens Analytics", version="0.1.0", lifespan=lifespan)

app.middleware("http")(request_id_middleware)  # TODO P7 fills this in

app.include_router(health.router)
app.include_router(analytics.router, prefix="/analytics")
