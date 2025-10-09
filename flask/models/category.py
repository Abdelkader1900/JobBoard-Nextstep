from models import db
import uuid
from sqlalchemy.dialects.postgresql import UUID

class Category(db.Model):
    __tablename__ = 'category'
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = db.Column(db.String(100), nullable=False)
