import uuid
from sqlalchemy.dialects.postgresql import UUID
from models import db
from sqlalchemy import ForeignKey, DateTime, func

class Candidatures(db.Model):
    __tablename__ = 'candidatures'

    LETTRE_DE_MOTIVATION_FOLDER = "Lettre_de_motivation"
    CV_FOLDER = "CV_fichier" 


    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    person_id = db.Column(UUID(as_uuid=True), ForeignKey('people.id'), nullable=True)
    ads_id = db.Column(UUID(as_uuid=True), ForeignKey('ads.id'), nullable=False)
    date_applied = db.Column(DateTime, default=func.now(), nullable=False)
    message = db.Column(db.Text)
    cover_letter = db.Column(db.Text)

    first_name = db.Column(db.String(100), nullable=True)
    last_name = db.Column(db.String(100), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    email = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    location = db.Column(db.String(100), nullable=True)
    cv = db.Column(db.String(255), nullable=True)

    ads = db.relationship('Ads', backref=db.backref('applications'))
    person = db.relationship('People', backref=db.backref('applications'))
