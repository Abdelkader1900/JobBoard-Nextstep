import uuid
from sqlalchemy.dialects.postgresql import UUID
from models import db
from sqlalchemy import ForeignKey

class Ads(db.Model):
    __tablename__ = 'ads'
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = db.Column(UUID(as_uuid=True), ForeignKey('companies.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    location = db.Column(db.String(100), nullable=False)
    contract_type = db.Column(db.String(50), nullable=False)
    salary = db.Column(db.String(100), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    required_degree = db.Column(db.String(100), nullable=False)
    category_id = db.Column(UUID(as_uuid=True), ForeignKey('category.id'), nullable=False)

    company = db.relationship('Companies', backref=db.backref('ads'))
    category = db.relationship('Category', backref=db.backref('ads'))