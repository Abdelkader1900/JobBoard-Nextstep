from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt

db = SQLAlchemy()
bcrypt = Bcrypt()

def register_models():
    from . import people, companies, ads, category, candidatures, education, experience, skills