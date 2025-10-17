from flask import Blueprint, jsonify, request
from models import db
from models.education import Education
from models.people import People
from flask_jwt_extended import jwt_required, get_jwt

education_bp = Blueprint('education', __name__)

def return_education(education):
    return {
        "id": str(education.id),
        "person_id": str(education.person_id),
        "school": education.school,
        "start_date": education.start_date.isoformat() if education.start_date else None,
        "end_date": education.end_date.isoformat() if education.end_date else None,
        "formation_type": education.formation_type,
        "description": education.description
    }

@education_bp.route('/education/<uuid:education_id>', methods=['GET'])
def get_education(education_id):
    try:
        education = Education.query.get(education_id)
        if not education:
            return jsonify({"error": "Ecole non trouvée"}), 404

        return jsonify(return_education(education)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'école", "details": str(e)}), 500

@education_bp.route('/education', methods=['POST'])
@jwt_required()
def add_education():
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

        education = Education(
            person_id=person.id,
            school=data['school'],
            start_date=data['start_date'],
            end_date=data['end_date'],
            formation_type=data['formation_type'],
            description=data['description']
        )

        db.session.add(education)
        db.session.commit()

        return jsonify(return_education(education)), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de l'ajout de l'éducation", "details": str(e)}), 500

@education_bp.route('/education/<uuid:education_id>', methods=['DELETE'])
@jwt_required()
def delete_education(education_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        education = Education.query.get(education_id)
        if not education:
            return jsonify({"error": "Ecole non trouvée"}), 404

        db.session.delete(education)
        db.session.commit()

        return jsonify({"message": "Éducation supprimée"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de l'éducation", "details": str(e)}), 500

@education_bp.route('/education/<uuid:education_id>', methods=['PATCH'])
@jwt_required()
def update_education(education_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        education = Education.query.get(education_id)
        if not education:
            return jsonify({"error": "Ecole non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        for key in ['school', 'start_date', 'end_date', 'formation_type', 'description']:
            if key in data and data[key]:
                setattr(education, key, data[key])

        if 'person_id' in data and data['person_id']:
            person = People.query.get(data['person_id'])
            if not person:
                return jsonify({"error": "Personne non trouvée"}), 404
            education.person_id = person.id

        db.session.add(education)
        db.session.commit()

        return jsonify(return_education(education)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'éducation", "details": str(e)}), 500

@education_bp.route('/education/<uuid:education_id>', methods=['PUT'])
@jwt_required()
def update_education_put(education_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        education = Education.query.get(education_id)
        if not education:
            return jsonify({"error": "Ecole non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        education.school = data['school']
        education.start_date = data['start_date']
        education.end_date = data['end_date']
        education.formation_type = data['formation_type']
        education.description = data['description']

        if 'person_id' in data:
            person = People.query.get(data['person_id'])
            if not person:
                return jsonify({"error": "Personne non trouvée"}), 404
            education.person_id = data['person_id']

        db.session.add(education)
        db.session.commit()

        return jsonify(return_education(education)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'éducation", "details": str(e)}), 500

@education_bp.route('/education', methods=['GET'])
@jwt_required()
def get_all_education():
    try:

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        education = Education.query.all()
        education_data = []
        for edu in education:
            education_data.append(return_education(edu))
        return jsonify({"education": education_data}), 200

    except Exception as e:
        return jsonify({"error": "Échec de la récupération de l'école", "details": str(e)}), 500

@education_bp.route('/people/<uuid:person_id>/education', methods=['GET'])
@jwt_required()
def get_education_for_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404

        education = Education.query.filter_by(person_id=person.id).all()
        education_data = []
        for edu in education:
            education_data.append(return_education(edu))
        return jsonify({"education": education_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'école", "details": str(e)}), 500

@education_bp.route('/education/<string:name>', methods=['GET'])
@jwt_required()
def get_all_education_by_school(name):
    try:
        education = Education.query.filter(Education.school.ilike(f"%{name}%")).all()
        education_data = []
        for edu in education:
            education_data.append(return_education(edu))
        return jsonify({"education": education_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'école", "details": str(e)}), 500
