from models import db
import uuid
from sqlalchemy.dialects.postgresql import UUID

class Companies(db.Model):
    __tablename__ = 'companies'
    
    MINIO_LOGO_FOLDER = "Logo_entreprise"
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = db.Column(db.String(100), nullable=False)
    logo = db.Column(db.String(255))  
    email = db.Column(db.String(100), unique=True, nullable=False)
    website_link = db.Column(db.String(255))
    company_size = db.Column(db.String(50)) 
    description = db.Column(db.Text)
