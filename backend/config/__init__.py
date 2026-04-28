# Celery app initialization (optional - only if celery is installed)
try:
    import celery
    from .celery import app as celery_app
    __all__ = ('celery_app',)
except (ImportError, ModuleNotFoundError):
    # Celery not installed, skip initialization
    celery_app = None
    __all__ = ()