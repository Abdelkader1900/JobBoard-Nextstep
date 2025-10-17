from models import db, bcrypt
import uuid
from sqlalchemy.dialects.postgresql import UUID

class Companies(db.Model):
    __tablename__ = 'companies'
    
    MINIO_LOGO_FOLDER = "Logo_entreprise"
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = db.Column(db.String(100), nullable=False, unique=True)
    logo = db.Column(db.String(255), nullable=False)  
    email = db.Column(db.String(100), unique=True, nullable=False)
    website_link = db.Column(db.String(255), nullable=False)
    company_size = db.Column(db.String(50), nullable=False) 
    description = db.Column(db.Text, nullable=False)
    password_hash = db.Column(db.String(128), nullable=True)

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)

