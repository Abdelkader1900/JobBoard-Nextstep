from services.minio_service import upload_file, delete_file, get_file_url, file_exists

from .auth import auth_bp
from .ads import ads_bp
from .candidatures import candidatures_bp
from .category import category_bp
from .companies import companies_bp
from .education import education_bp
from .experience import experience_bp
from .file import file_bp
from .people import people_bp
from .search import search_bp
from .skills import skills_bp
