from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from config import Config

app = Flask(__name__)


origins = [
    'http://localhost:3000',  
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001'
]
CORS(app, origins=origins, supports_credentials=True)


app.config['SQLALCHEMY_DATABASE_URI'] = Config.SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

app.config['JWT_SECRET_KEY'] = Config.JWT_SECRET_KEY
app.config['JWT_TOKEN_LOCATION'] = ['cookies']
app.config['JWT_COOKIE_HTTPONLY'] = True
app.config['JWT_COOKIE_SAMESITE'] = 'Lax'
app.config['JWT_COOKIE_SECURE'] = False

# Désactiver la vérification CSRF pour les cookies
app.config['JWT_COOKIE_CSRF_PROTECT'] = False

jwt = JWTManager(app)

from models import db, bcrypt
db.init_app(app)
bcrypt.init_app(app)

from models.people import People
from models.companies import Companies
from models.ads import Ads
from models.category import Category
from models.candidatures import Candidatures
from models.education import Education
from models.experience import Experience
from models.skills import Skills

from routes import (
    auth_bp, ads_bp, candidatures_bp, category_bp, companies_bp, education_bp, experience_bp, file_bp, people_bp, skills_bp
)

app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(ads_bp)
app.register_blueprint(candidatures_bp)
app.register_blueprint(category_bp)
app.register_blueprint(companies_bp)
app.register_blueprint(education_bp)
app.register_blueprint(experience_bp)
app.register_blueprint(file_bp)
app.register_blueprint(people_bp)
app.register_blueprint(skills_bp)

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)