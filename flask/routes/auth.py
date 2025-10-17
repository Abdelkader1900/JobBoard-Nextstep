import jwt
from flask import Blueprint, jsonify, request, current_app
from models import db
from models.people import People
from models.companies import Companies
from services.minio_service import upload_file


auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register/people", methods=["POST"])
def register_people():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400
        
        if People.query.filter_by(phone=data['phone']).first():
            return jsonify({"error": "Numéro de téléphone déjà utilisé"}), 400
        
        if People.query.filter_by(email=data['email']).first():
            return jsonify({"error": "Utilisateur déjà existant"}), 400
        
        user = People()
        user.email = data['email']
        user.first_name = data['first_name']
        user.last_name = data['last_name']
        user.phone = data['phone'] 
        user.set_password(data['password'])

        db.session.add(user)
        db.session.commit()

        token = jwt.encode({
            "sub": str(user.id),
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")
        
        return jsonify({
            "message": "Utilisateur créé avec succès",
            "token": token,
            "user_id": str(user.id)
        }), 201   
        
    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/login/people", methods=["POST"])
def login_people():
    try:
        data = request.json

        user = People.query.filter_by(email=data.get('email')).first()
        if not user :
            return jsonify({"error": "Email incorrect"}), 401
        if not user.check_password(data.get('password')):
            return jsonify({"error": "mot de passe incorrect"}), 401
        
        token = jwt.encode({
            "sub": str(user.id),
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")

        return jsonify({
            "message" : "Connexion réussie", 
            "token": token, 
            "user_id": str(user.id)
        }), 200

    except Exception as e:
        print(e)
        return jsonify({"error": str(e)}), 500

@auth_bp.route("/register/companies", methods=["POST"])
def register_companies():
    try:
        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        if Companies.query.filter_by(email=data.get('email')).first():
            return jsonify({"error": "Utilisateur déjà existant"}), 400

        if Companies.query.filter_by(name=data.get('name')).first():
            return jsonify({"error": "Nom d'entreprise déjà utilisé"}), 400

        companies = Companies()
        companies.name = data.get('name')
        companies.email = data.get('email')
        companies.website_link = data.get('website_link')
        companies.company_size = data.get('company_size')
        companies.description = data.get('description')
        companies.set_password(data.get('password'))

        db.session.add(companies)
        db.session.commit()
        
        if 'logo' in request.files and request.files['logo'].filename:
            companies.logo = upload_file(
                request.files['logo'],
                Companies.MINIO_LOGO_FOLDER,
                companies.id
            )

        if ('logo' in request.files and request.files['logo'].filename):
            db.session.commit()
        
        token = jwt.encode({
            "sub_companies": str(companies.id),
            "email": companies.email,
            "name": companies.name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")
        
        return jsonify({
            "message": "Entreprise créé avec succès",
            "token": token,
            "company_id": str(companies.id)
        }), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/login/companies", methods=["POST"])
def login_companies():
    try:
        data = request.json

        companies = Companies.query.filter_by(email=data.get('email')).first()
        if not companies:
            return jsonify({"error": "Email incorrect"}), 401
        if not companies.check_password(data.get('password')):
            return jsonify({"error": "mot de passe incorrect"}), 401
        
        token = jwt.encode({
            "sub_companies": str(companies.id),
            "email": companies.email,
            "name": companies.name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")

        return jsonify({
            "message" : "Connexion réussie", 
            "token": token, 
            "company_id": str(companies.id)
        }), 200
        
    except Exception as e:
        print(e)
        return jsonify({"error": str(e)}), 500
