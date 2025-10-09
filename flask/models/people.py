from models import db, bcrypt
import uuid
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy import CheckConstraint

class People(db.Model):
    __tablename__ = 'people'
    
    PROFILE_PHOTO_FOLDER = "Photo_de_profile"
    CV_FOLDER = "CV_fichier"
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    profile_photo = db.Column(db.String(255))  
    age = db.Column(db.Integer, CheckConstraint('age > 0 AND age < 120', name='valid_age'))
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    phone = db.Column(db.String(20))
    location = db.Column(db.String(100))
    cv = db.Column(db.String(255)) 
    is_admin = db.Column(db.Boolean, default=False, nullable=False)

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)
