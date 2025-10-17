import uuid
from sqlalchemy.dialects.postgresql import UUID
from models import db
from sqlalchemy import ForeignKey

class Experience(db.Model):
    __tablename__ = 'experience'
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    person_id = db.Column(UUID(as_uuid=True), ForeignKey('people.id'), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    contract_type = db.Column(db.String(50), nullable=False)
    post_type = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)

    person = db.relationship('People', backref=db.backref('experiences'))