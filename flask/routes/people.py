from flask import Blueprint, jsonify, request, url_for
from models import db
from models.people import People
from services.minio_service import delete_file, upload_file

people_bp = Blueprint('people', __name__)    

@people_bp.route('/people/<uuid:person_id>', methods=['GET'])
def get_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Person not found"}), 404

        profile_photo_url = None
        cv_url = None
        
        if person.profile_photo:
            profile_photo_url = url_for('file.get_profile_photo', person_id=person.id, _external=True)
        
        if person.cv:
            cv_url = url_for('file.get_cv', person_id=person.id, _external=True)

        return jsonify({
            "id": str(person.id),
            "email": person.email,
            "first_name": person.first_name,
            "last_name": person.last_name,
            "age": person.age,
            "phone": person.phone,
            "location": person.location,
            "profile_photo_url": profile_photo_url,
            "cv_url": cv_url
        }), 200
    except Exception as e:
        return jsonify({"error": "Failed to retrieve person", "details": str(e)}), 500

@people_bp.route('/people/update/<uuid:person_id>', methods=['PUT'])
def update_person(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Person not found"}), 404

        if request.form:
            data = request.form.to_dict()
        elif request.json:
            data = request.json
        else:
            data = {}
        
        for field in ['first_name', 'last_name', 'phone', 'location', 'age']:
            if field in data and data[field]:
                setattr(person, field, data.get(field))

        if 'email' in data and data.get('email'):
            existing_user = People.query.filter_by(email=data['email']).first()
            if existing_user and existing_user.id != person.id:
                return jsonify({"error": "Email already in use"}), 400
            person.email = data.get('email')

        if 'password' in data and data.get('password'):
            person.set_password(data.get('password'))

        if 'cv' in request.files and request.files['cv'].filename:
            cv_file = request.files['cv']
            if person.cv:
                delete_file(person.cv, People.CV_FOLDER)
            
            person.cv = upload_file(cv_file, People.CV_FOLDER, person.id)

        if 'profile_photo' in request.files and request.files['profile_photo'].filename:
            photo_file = request.files['profile_photo']
            if person.profile_photo:
                delete_file(person.profile_photo, People.PROFILE_PHOTO_FOLDER)

            person.profile_photo = upload_file(photo_file, People.PROFILE_PHOTO_FOLDER, person.id)

        db.session.add(person)
        db.session.commit()
        return jsonify({"message": "Person updated"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update person", "details": str(e)}), 500

@people_bp.route('/people/update/is_admin/<uuid:user_uuid>', methods=['PUT'])
def set_admin_user(user_uuid):
    try:
        person = People.query.get(user_uuid)
        if not person:
            return jsonify({"error": "Person not found"}), 404
        person.is_admin = not person.is_admin
        
        db.session.add(person)
        db.session.commit()
        return jsonify({"message": "Admin status updated", "is_admin": person.is_admin}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update admin status", "details": str(e)}), 500

@people_bp.route('/people/<uuid:user_uuid>', methods=['DELETE'])
def delete_user(user_uuid):
    try:
        person = People.query.get(user_uuid)
        if not person:
            return jsonify({"error": "Person not found"}), 404
        
        if person.cv:
            delete_file(person.cv, People.CV_FOLDER)
        if person.profile_photo:
            delete_file(person.profile_photo, People.PROFILE_PHOTO_FOLDER)
        
        db.session.delete(person)
        db.session.commit()
        return jsonify({"message": "Person deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete person", "details": str(e)}), 500

@people_bp.route('/people', methods=['GET'])
def get_all_people():
    try:
        people = People.query.all()
        people_data = []
        
        for person in people:
            profile_photo_url = None
            cv_url = None
            
            if person.profile_photo:
                profile_photo_url = url_for('file.get_profile_photo', person_id=person.id, _external=True)
            
            if person.cv:
                cv_url = url_for('file.get_cv', person_id=person.id, _external=True)
            
            people_data.append({
                "id": str(person.id),
                "email": person.email,
                "first_name": person.first_name,
                "last_name": person.last_name,
                "age": person.age,
                "phone": person.phone,
                "location": person.location,
                "profile_photo_url": profile_photo_url,
                "cv_url": cv_url,
                "is_admin": person.is_admin
            })

        return jsonify({"people": people_data}), 200
    except Exception as e:
        return jsonify({"error": "Failed to retrieve people", "details": str(e)}), 500
    