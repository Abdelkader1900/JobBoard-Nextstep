from flask import Blueprint, jsonify, request
from models import db
from models.people import People
from models.skills import Skills
from flask_jwt_extended import jwt_required, get_jwt
from flask import url_for

skills_bp = Blueprint('skills', __name__)

def return_skill(skill):
    return {
        "id": str(skill.id),
        "person_id": str(skill.person_id),
        "name": skill.name
    }

@skills_bp.route('/skills', methods=['POST'])
@jwt_required()
def add_skill():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        person = People.query.get(data['person_id'])
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404

        existing_skill = Skills.query.filter(Skills.person_id == person.id, Skills.name.ilike(data['name'])).first()
        if existing_skill:
            return jsonify({"error": "Compétence déjà existante pour cette personne"}), 400

        skill = Skills(
            person_id=person.id,
            name=data['name']
        )

        db.session.add(skill)
        db.session.commit()

        return jsonify(return_skill(skill)), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de l'ajout de la compétence", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:skill_id>', methods=['GET'])
def get_skill(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Compétence non trouvée"}), 404

        return jsonify(return_skill(skill)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la compétence", "details": str(e)}), 500
    
@skills_bp.route('/skills/<uuid:skill_id>', methods=['DELETE'])
@jwt_required()
def delete_skill(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Compétence non trouvée"}), 404

        db.session.delete(skill)
        db.session.commit()

        return jsonify({"message": "Compétence supprimée"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de la compétence", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:skill_id>', methods=['PATCH'])
@jwt_required()
def update_skill(skill_id):
    try:

        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Compétence non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        if 'name' in data and data['name']:
            existing_skill = Skills.query.filter(Skills.person_id == skill.person_id, Skills.name.ilike(data['name'])).first()
            if existing_skill and existing_skill.id != skill.id:
                return jsonify({"error": "Compétence déjà existante pour cette personne"}), 400
            skill.name = data['name']

        if 'person_id' in data and data['person_id']:
            person = People.query.get(data['person_id'])
            if not person:
                return jsonify({"error": "Personne non trouvée"}), 404
            skill.person_id = person.id

        db.session.add(skill)
        db.session.commit()

        return jsonify(return_skill(skill)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de la compétence", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:skill_id>', methods=['PUT'])
@jwt_required()
def update_skill_put(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Compétence non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        skill.name = data['name']

        person = People.query.get(data['person_id'])
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404
        skill.person_id = data['person_id']

        db.session.add(skill)
        db.session.commit()

        return jsonify(return_skill(skill)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de la compétence", "details": str(e)}), 500

@skills_bp.route('/skills', methods=['GET'])
def get_all_skills():
    try:
        skills = Skills.query.all()
        skills_data = []
        for skill in skills:
            skills_data.append(return_skill(skill))
        return jsonify({"skills": skills_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la compétences", "details": str(e)}), 500

@skills_bp.route('/people/<uuid:person_id>/skills', methods=['GET'])
@jwt_required()
def get_skills_for_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Personne non trouvée"}), 404

        skills = Skills.query.filter_by(person_id=person.id).all()
        skills_data = []
        for skill in skills:
            skills_data.append(return_skill(skill))
        return jsonify({"skills": skills_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la compétences", "details": str(e)}), 500

@skills_bp.route('/skills/<string:name>', methods=['GET'])
@jwt_required()
def get_all_person_with_skills_name(name):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        skills = Skills.query.filter(Skills.name.ilike(f"%{name}%")).all()
        skills_data = []
        for skill in skills:
            person = People.query.get(skill.person_id)
            if person:
                profile_photo_url = None
                cv_url = None
                try:
                    if person.profile_photo:
                        profile_photo_url = url_for('file.get_profile_photo', person_id=person.id, _external=True)
                    if person.cv:
                        cv_url = url_for('file.get_cv', person_id=person.id, _external=True)
                except Exception as e:
                    print(e)
                    return jsonify({"error": "Erreur lors de la génération des URLs des fichiers"}), 500
                
                person_data = {
                    "id": str(person.id),
                    "first_name": person.first_name,
                    "last_name": person.last_name,
                    "age": person.age,
                    "email": person.email,
                    "phone": person.phone,
                    "location": person.location,
                    "profile_photo_url": profile_photo_url,
                    "cv_url": cv_url,
                    "is_admin": person.is_admin
                }
                
                skills_data.append({
                    "skill": return_skill(skill),
                    "person": person_data
                })
        return jsonify({"skills": skills_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la compétences", "details": str(e)}), 500
    
