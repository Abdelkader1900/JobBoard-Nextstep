from flask import Blueprint, jsonify, request
from models import db
from models.experience import Experience
from models.people import People
from flask_jwt_extended import jwt_required, get_jwt

experience_bp = Blueprint('experience', __name__)

def return_experience(experience):
    return {
        "id": str(experience.id),
        "person_id": str(experience.person_id),
        "company": experience.company,
        "start_date": experience.start_date.isoformat() if experience.start_date else None,
        "end_date": experience.end_date.isoformat() if experience.end_date else None,
        "contract_type": experience.contract_type,
        "post_type": experience.post_type,
        "description": experience.description
    }

@experience_bp.route('/experience/<uuid:experience_id>', methods=['GET'])
def get_experience(experience_id):
    try:
        experience = Experience.query.get(experience_id)
        if not experience:
            return jsonify({"error": "Expérience non trouvée"}), 404

        return jsonify(return_experience(experience)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience', methods=['POST'])
@jwt_required()
def add_experience():
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        person = People.query.get(data['person_id'])
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404

        experience = Experience(
            person_id=person.id,
            company=data['company'],
            start_date=data['start_date'],
            end_date=data['end_date'],
            contract_type=data['contract_type'],
            post_type=data['post_type'],
            description=data['description']
        )

        db.session.add(experience)
        db.session.commit()

        return jsonify(return_experience(experience)), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de l'ajout de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience/<uuid:experience_id>', methods=['DELETE'])
@jwt_required()
def delete_experience(experience_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        experience = Experience.query.get(experience_id)
        if not experience:
            return jsonify({"error": "Expérience non trouvée"}), 404

        db.session.delete(experience)
        db.session.commit()

        return jsonify({"message": "Expérience supprimée"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience/<uuid:experience_id>', methods=['PATCH'])
@jwt_required()
def update_experience(experience_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        experience = Experience.query.get(experience_id)
        if not experience:
            return jsonify({"error": "Expérience non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        for key in ['company', 'start_date', 'end_date', 'contract_type', 'post_type', 'description']:
            if key in data and data[key]:
                setattr(experience, key, data[key])

        if 'person_id' in data and data['person_id']:
            person = People.query.get(data['person_id'])
            if not person:
                return jsonify({"error": "Personne non trouvée"}), 404
            experience.person_id = person.id

        db.session.add(experience)
        db.session.commit()

        return jsonify(return_experience(experience)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience/<uuid:experience_id>', methods=['PUT'])
@jwt_required()
def update_experience_put(experience_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        experience = Experience.query.get(experience_id)
        if not experience:
            return jsonify({"error": "Expérience non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        experience.company = data['company']
        experience.start_date = data['start_date']
        experience.end_date = data['end_date']
        experience.contract_type = data['contract_type']
        experience.post_type = data['post_type']
        experience.description = data['description']

        person = People.query.get(data['person_id'])
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404
        experience.person_id = data['person_id']

        db.session.add(experience)
        db.session.commit()

        return jsonify(return_experience(experience)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience', methods=['GET'])
@jwt_required()
def get_all_experience():
    try:
        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        experience = Experience.query.all()
        experience_data = []
        for exp in experience:
            experience_data.append(return_experience(exp))
        return jsonify({"experience": experience_data}), 200

    except Exception as e:
        return jsonify({"error": "Échec de la récupération de l'expérience", "details": str(e)}), 500

@experience_bp.route('/people/<uuid:person_id>/experience', methods=['GET'])
@jwt_required()
def get_experience_for_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404

        experience = Experience.query.filter_by(person_id=person.id).all()
        experience_data = []
        for exp in experience:
            experience_data.append(return_experience(exp))
        return jsonify({"experience": experience_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'expérience", "details": str(e)}), 500

@experience_bp.route('/experience/<string:company>', methods=['GET'])
@jwt_required()
def get_experience_by_company(company):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "enterprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        experience = Experience.query.filter(Experience.company.ilike(f"%{company}%")).all()
        experience_data = []
        for exp in experience:
            experience_data.append(return_experience(exp))
        return jsonify({"experience": experience_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'expérience", "details": str(e)}), 500
