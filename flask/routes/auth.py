from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    set_access_cookies,
    unset_jwt_cookies,
    jwt_required,
    get_jwt,
    get_jwt_identity
)
from models import db
from models.people import People
from models.companies import Companies
from services.minio_service import upload_file

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/login/people", methods=["POST"])
def login_people():
    try:
        data = request.json
        person = People.query.filter_by(email=data.get('email')).first()
        if not person :
            return jsonify({"error": "Email incorrect"}), 401
        if not person.check_password(data.get('password')):
            return jsonify({"error": "mot de passe incorrect"}), 401
        
        information_token = {
            "is_admin": person.is_admin,
            "type": "people"
        }
        access_token = create_access_token(identity=person.id, additional_claims=information_token)
        
        response = jsonify({"message": "Connexion réussie", "person_id": person.id})
        set_access_cookies(response, access_token)
        
        return response, 200

    except Exception as e:
        print(e)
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


        information_token = {
            "is_admin": False,
            "type": "entreprise"
        }
        access_token = create_access_token(identity=companies.id, additional_claims=information_token)

        response = jsonify({"message": "Connexion réussie", "company_id": companies.id})
        set_access_cookies(response, access_token)

        return response, 200
        
    except Exception as e:
        print(e)
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/logout", methods=["POST"])
def logout():
    response = jsonify({"msg": "Déconnexion réussie"})
    unset_jwt_cookies(response)
    return response

@auth_bp.route("/register/people", methods=["POST"])
def register_people():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400
        
        if People.query.filter_by(phone=data['phone']).first():
            return jsonify({"error": "Numéro de téléphone déjà utilisé"}), 400
        
        if People.query.filter_by(email=data['email']).first():
            return jsonify({"error": "Email déjà utilisé"}), 400
        
        person = People()
        person.email = data['email']
        person.first_name = data['first_name']
        person.last_name = data['last_name']
        person.phone = data['phone'] 
        person.set_password(data['password'])

        db.session.add(person)
        db.session.commit()

        information_token = {
            "is_admin": person.is_admin,
            "type": "people"
        }
        access_token = create_access_token(identity=person.id, additional_claims=information_token)

        response = jsonify({
            "message": "Utilisateur créé et connecté avec succès",
            "person_id": str(person.id)
        })
        set_access_cookies(response, access_token)
        
        return response, 201   
        
    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@auth_bp.route("/register/companies", methods=["POST"])
def register_companies():
    try:
        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        if Companies.query.filter_by(email=data.get('email')).first():
            return jsonify({"error": "Email déjà utilisé"}), 400

        if Companies.query.filter_by(name=data.get('name')).first():
            return jsonify({"error": "Nom d'entreprise déjà utilisé"}), 400

        company = Companies()
        company.name = data['name']
        company.email = data['email']
        company.website_link = data['website_link']
        company.company_size = data['company_size']
        company.description = data['description']
        company.set_password(data['password'])
        
        company.logo = upload_file(
            request.files['logo'],
            Companies.MINIO_LOGO_FOLDER,
            company.id
        )

        db.session.add(company)
        db.session.commit()
        
        information_token = {
            "is_admin": False,
            "type": "entreprise"
        }
        access_token = create_access_token(identity=company.id, additional_claims=information_token)

        response = jsonify({
            "message": "Entreprise créée et connectée avec succès",
            "company_id": str(company.id)
        })
        set_access_cookies(response, access_token)
        
        return response, 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    
@auth_bp.route("/verify", methods=["GET"])
@jwt_required()
def verify_token():
    try:
        current_user_id = get_jwt_identity()
        token_claims = get_jwt()
        
        return jsonify({
            "user_id": str(current_user_id),
            "is_admin": token_claims.get("is_admin"),
            "type": token_claims.get("type")
        }), 200
        
    except Exception as e:
        print(e)
        return jsonify({"error": "Token invalide"}), 401