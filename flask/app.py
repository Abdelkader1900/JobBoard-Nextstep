from flask import Flask, render_template, request, redirect
from flask_sqlalchemy import SQLAlchemy
from config import Config

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = Config.SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = Config.SECRET_KEY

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

from routes.auth import auth_bp
app.register_blueprint(auth_bp, url_prefix='/auth')

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
