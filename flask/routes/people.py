from flask import Blueprint, jsonify, request, url_for
from models import db
from models.people import People
from services.minio_service import delete_file, upload_file
from flask_jwt_extended import jwt_required, get_jwt
from models.skills import Skills
from routes.skills import delete_skill
from models.candidatures import Candidatures
from routes.candidatures import delete_candidature
from models.education import Education
from routes.education import delete_education
from models.experience import Experience
from routes.experience import delete_experience

people_bp = Blueprint('people', __name__)

def return_person(person):
    profile_photo_url = None
    cv_url = None
    
    if person.profile_photo:
        profile_photo_url = url_for('file.get_profile_photo', person_id=person.id, _external=True)
    
    if person.cv:
        cv_url = url_for('file.get_cv', person_id=person.id, _external=True)

    return {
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

@people_bp.route('/people/<uuid:person_id>', methods=['GET'])
def get_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        return jsonify(return_person(person)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'utilisateur", "details": str(e)}), 500


@people_bp.route('/people/<uuid:person_id>', methods=['DELETE'])
@jwt_required()
def delete_person(person_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        if person.profile_photo:
            delete_file(person.profile_photo)
        if person.cv:
            delete_file(person.cv)
        
        skills = Skills.query.filter_by(person_id=person.id).all()
        for skill in skills:
            delete_skill(skill.id)
        
        educations = Education.query.filter_by(person_id=person.id).all()
        for education in educations:
            delete_education(education.id)
        
        experiences = Experience.query.filter_by(person_id=person.id).all()
        for experience in experiences:
            delete_experience(experience.id)
        
        candidatures = Candidatures.query.filter_by(person_id=person.id).all()
        for candidature in candidatures:
            delete_candidature(candidature.id)
        
        db.session.delete(person)
        db.session.commit()

        return jsonify({"message": "Utilisateur supprimé"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de l'utilisateur", "details": str(e)}), 500

@people_bp.route('/people/<uuid:person_id>', methods=['PATCH'])
@jwt_required()
def update_person(person_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        for key in ['first_name', 'last_name', 'age', 'phone', 'location']:
            if key in data and data[key]:
                setattr(person, key, data[key])

        if 'email' in data and data.get('email'):
            existing_person = People.query.filter_by(email=data['email']).first()
            if existing_person and existing_person.id != person.id:
                return jsonify({"error": "Email déjà utilisé"}), 400
            person.email = data['email']

        if 'password' in data and data.get('password'):
            person.set_password(data['password'])

        if 'profile_photo' in request.files and request.files['profile_photo'].filename:
            if person.profile_photo:
                delete_file(person.profile_photo)
            person.profile_photo = upload_file(
                request.files['profile_photo'],
                People.PROFILE_PHOTO_FOLDER,
                person.id
            )

        if 'cv' in request.files and request.files['cv'].filename:
            if person.cv:
                delete_file(person.cv)
            person.cv = upload_file(
                request.files['cv'],
                People.CV_FOLDER,
                person.id
            )

        db.session.add(person)
        db.session.commit()

        return jsonify(return_person(person)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'utilisateur", "details": str(e)}), 500

@people_bp.route('/people/<uuid:person_id>', methods=['PUT'])
@jwt_required()
def update_person_put(person_id):
    try:

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        person.first_name = data['first_name']
        person.last_name = data['last_name']
        person.age = data['age']
        person.phone = data['phone']
        person.location = data['location']

        existing_person = People.query.filter_by(email=data['email']).first()
        if existing_person and existing_person.id != person.id:
            return jsonify({"error": "Email déjà utilisé"}), 400
        person.email = data.get('email', person.email)

        if 'password' in data and data.get('password'):
            person.set_password(data['password'])

        if person.profile_photo:
            delete_file(person.profile_photo)
        person.profile_photo = upload_file(
            request.files['profile_photo'],
            People.PROFILE_PHOTO_FOLDER,
            person.id
        )

        if person.cv:
            delete_file(person.cv)
        person.cv = upload_file(
            request.files['cv'],
            People.CV_FOLDER,
            person.id
        )

        db.session.add(person)
        db.session.commit()

        return jsonify(return_person(person)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la mise à jour de l'utilisateur", "details": str(e)}), 500

@people_bp.route('/people', methods=['GET'])
@jwt_required()
def get_all_people():
    try:

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        people = People.query.all()
        people_data = []
        for person in people:
            people_data.append(return_person(person))
        return jsonify({"people": people_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des utilisateurs", "details": str(e)}), 500


@people_bp.route('/people/admin/<uuid:person_id>', methods=['PATCH'])
@jwt_required()
def toggle_admin(person_id):
    try:

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        person.is_admin = not person.is_admin
        db.session.add(person)
        db.session.commit()

        return jsonify(return_person(person)), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la mise à jour du statut d'administrateur", "details": str(e)}), 500
    