from flask import Blueprint, jsonify, request
from models import db
from models.companies import Companies
from services.minio_service import delete_file, upload_file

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
            return jsonify({"error": "Company not found"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve company", "details": str(e)}), 500

@companies_bp.route('/companies', methods=['POST'])
def add_company():
    try:
        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Missing data"}), 400

        if not data.get('email'):
            return jsonify({"error": "Email is required"}), 400

        existing_company = Companies.query.filter(Companies.email.ilike(data['email'])).first()
        if existing_company:
            return jsonify({"error": "Email already exists"}), 400

        company = Companies(
            name=data.get('name'),
            email=data['email'],
            website_link=data.get('website_link'),
            company_size=data.get('company_size'),
            description=data.get('description')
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
        db.session.rollback()
        return jsonify({"error": "Failed to add company", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['DELETE'])
def delete_company(company_id):
    try:
        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Company not found"}), 404

        if company.logo:
            delete_file(company.logo)

        db.session.delete(company)
        db.session.commit()

        return jsonify({"message": "Company deleted"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete company", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['PATCH'])
def update_company(company_id):
    try:
        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Company not found"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Missing data"}), 400

        for key in ['name', 'website_link', 'company_size', 'description']:
            if key in data and data[key]:
                setattr(company, key, data[key])

        if 'email' in data and data.get('email'):
            existing_company = Companies.query.filter(Companies.email.ilike(data['email'])).first()
            if existing_company and existing_company.id != company.id:
                return jsonify({"error": "Email already in use"}), 400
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
        db.session.rollback()
        return jsonify({"error": "Failed to update company", "details": str(e)}), 500

@companies_bp.route('/companies/<uuid:company_id>', methods=['PUT'])
def update_company_put(company_id):
    try:
        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Company not found"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Missing data"}), 400

        company.name = data.get('name', company.name)
        company.website_link = data.get('website_link', company.website_link)
        company.company_size = data.get('company_size', company.company_size)
        company.description = data.get('description', company.description)

        if 'email' in data:
            existing_company = Companies.query.filter(Companies.email.ilike(data['email'])).first()
            if existing_company and existing_company.id != company.id:
                return jsonify({"error": "Email already in use"}), 400
            company.email = data.get('email', company.email)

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
        db.session.rollback()
        return jsonify({"error": "Failed to update company", "details": str(e)}), 500

@companies_bp.route('/companies', methods=['GET'])
def get_all_companies():
    try:
        companies = Companies.query.all()
        companies_data = []
        for company in companies:
            companies_data.append(return_company(company))
        return jsonify({"companies": companies_data}), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve companies", "details": str(e)}), 500

@companies_bp.route('/companies/email/<string:email>', methods=['GET'])
def get_company_by_email(email):
    try:
        company = Companies.query.filter(Companies.email.ilike(email)).first()
        if not company:
            return jsonify({"error": "Company not found"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve company", "details": str(e)}), 500

@companies_bp.route('/companies/<string:name>', methods=['GET'])
def get_company_by_name(name):
    try:
        company = Companies.query.filter(Companies.name.ilike(name)).first()
        if not company:
            return jsonify({"error": "Company not found"}), 404

        return jsonify(return_company(company)), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve company", "details": str(e)}), 500
