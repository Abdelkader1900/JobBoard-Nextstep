from flask import Blueprint, jsonify, request
from models import db
from models.companies import Companies
from services.minio_service import delete_file, upload_file
from flask_jwt_extended import jwt_required, get_jwt
from models.ads import Ads
from models.candidatures import Candidatures
from services.minio_service import delete_file

companies_bp = Blueprint('companies', __name__)

def return_company(company):
    return {
        "id": str(company.id),
        "name": company.name,
        "logo": company.logo,
        "email": company.email,
        "website_link": company.website_link,
        "company_size": company.company_size,
        "description": company.description
    }

@companies_bp.route('/companies/<uuid:company_id>', methods=['GET'])
def get_company(company_id):
    try:
        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'entreprise", "details": str(e)}), 500

@companies_bp.route('/companies', methods=['POST'])
@jwt_required()
def add_company():
    try:
        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        if not data['email']:
            return jsonify({"error": "L'email est requis"}), 400

        if not data['name']:
            return jsonify({"error": "Le nom est requis"}), 400

        if Companies.query.filter(Companies.email.ilike(data['email'])).first():
            return jsonify({"error": "L'email existe déjà"}), 400

        if Companies.query.filter(Companies.name.ilike(data['name'])).first():
            return jsonify({"error": "Nom d'entreprise déjà utilisé"}), 400

        company = Companies(
            name=data['name'],
            email=data['email'],
            website_link=data['website_link'],
            company_size=data['company_size'],
            description=data['description']
        )

        if 'logo' in request.files and request.files['logo'].filename:
            company.logo = upload_file(
                request.files['logo'],
                Companies.MINIO_LOGO_FOLDER,
                company.id
            )

        db.session.add(company)
        db.session.commit()

        return jsonify(return_company(company)), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de l'ajout de l'entreprise", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['DELETE'])
@jwt_required()
def delete_company(company_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        if company.logo:
            delete_file(company.logo)

        ads = Ads.query.filter_by(company_id=company.id).all()
        for ad in ads:
            candidatures = Candidatures.query.filter_by(ads_id=ad.id).all()
            for candidature in candidatures:
                if candidature.cv:
                    delete_file(candidature.cv)
                if candidature.cover_letter:
                    delete_file(candidature.cover_letter)
                db.session.delete(candidature)

            db.session.delete(ad)

        db.session.delete(company)
        db.session.commit()

        return jsonify({"message": "Entreprise supprimée"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de l'entreprise", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['PATCH'])
@jwt_required()
def update_company(company_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        for key in ['name', 'website_link', 'company_size', 'description']:
            if key in data and data[key]:
                setattr(company, key, data[key])

        if 'email' in data and data['email']:
            existing_company = Companies.query.filter(Companies.email.ilike(data['email'])).first()
            if existing_company and existing_company.id != company.id:
                return jsonify({"error": "L'email est déjà utilisé"}), 400
            company.email = data['email']

        if 'logo' in request.files and request.files['logo'].filename:
            if company.logo:
                delete_file(company.logo)
            company.logo = upload_file(
                request.files['logo'],
                Companies.MINIO_LOGO_FOLDER,
                company.id
            )

        db.session.add(company)
        db.session.commit()

        return jsonify(return_company(company)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'entreprise", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['PUT'])
@jwt_required()
def update_company_put(company_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        company.name = data['name']
        company.website_link = data['website_link']
        company.company_size = data['company_size']
        company.description = data['description']

        existing_company = Companies.query.filter(Companies.email.ilike(data['email'])).first()
        if existing_company and existing_company.id != company.id:
            return jsonify({"error": "L'email est déjà utilisé"}), 400
        company.email = data['email']

        if company.logo:
            delete_file(company.logo)
        company.logo = upload_file(
            request.files['logo'],
            Companies.MINIO_LOGO_FOLDER,
            company.id
        )

        db.session.add(company)
        db.session.commit()

        return jsonify(return_company(company)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'entreprise", "details": str(e)}), 500

@companies_bp.route('/companies', methods=['GET'])
@jwt_required()
def get_all_companies():
    try:

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        companies = Companies.query.all()
        companies_data = []
        for company in companies:
            companies_data.append(return_company(company))
        return jsonify({"companies": companies_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des entreprises", "details": str(e)}), 500

@companies_bp.route('/companies/email/<string:email>', methods=['GET'])
def get_company_by_email(email):
    try:

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        company = Companies.query.filter(Companies.email.ilike(email)).first()
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'entreprisee", "details": str(e)}), 500

@companies_bp.route('/companies/<string:name>', methods=['GET'])
def get_company_by_name(name):
    try:
        company = Companies.query.filter(Companies.name.ilike(name)).first()
        if not company:
            return jsonify({"error": "Entreprise non trouvée"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'entreprisee", "details": str(e)}), 500
