import uuid
from sqlalchemy.dialects.postgresql import UUID
from models import db
from sqlalchemy import ForeignKey

class Skills(db.Model):
    __tablename__ = 'skills'
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    person_id = db.Column(UUID(as_uuid=True), ForeignKey('people.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)

    person = db.relationship('People', backref=db.backref('skills'))