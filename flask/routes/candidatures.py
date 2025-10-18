from flask import Blueprint, jsonify, request
from models import db
import uuid
from models.people import People
from models.candidatures import Candidatures
from models.ads import Ads
from services.minio_service import delete_file, upload_file
from flask_jwt_extended import jwt_required, get_jwt

candidatures_bp = Blueprint('candidatures', __name__)

def return_candidature(candidature):
    if not candidature.person_id:
        candidature.person_id = None
    return {
        "id": str(candidature.id),
        "person_id": str(candidature.person_id),
        "ad_id": str(candidature.ads_id),
        "resume": candidature.cv,
        "cover_letter": candidature.cover_letter,
        "message": candidature.message,
        "date_applied": candidature.date_applied,
        "first_name": candidature.first_name,
        "last_name": candidature.last_name,
        "age": candidature.age,
        "email": candidature.email,
        "phone": candidature.phone,
        "location": candidature.location
    }

@candidatures_bp.route('/candidatures/<uuid:candidature_id>', methods=['GET'])
def get_candidature(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature:
            return jsonify({"error": "Candidature non trouvée"}), 404

        return jsonify(return_candidature(candidature)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la candidature", "details": str(e)}), 500

@candidatures_bp.route('/candidatures', methods=['POST'])
def add_candidature():
    try:
        data = request.form.to_dict()

        ad = Ads.query.get(data.get('ads_id'))
        if not ad:
            return jsonify({"error": "Annonce non trouvée"}), 404

        person = None
        if data.get('person_id'):
            person = People.query.get(data.get('person_id'))
            if not person:
                return jsonify({"error": "Personne non trouvée"}), 404

            existing_candidature = Candidatures.query.filter_by(person_id=person.id, ads_id=ad.id).first()
            if existing_candidature:
                return jsonify({"error": "Candidature déjà existante pour cette personne et cette annonce"}), 400

            candidature = Candidatures(
                id=uuid.uuid4(),  
                person_id=person.id,
                ads_id=ad.id,
                message=data.get('message'),
                email=person.email
            )
            
        else:
            if not data.get('email'):
                return jsonify({"error": "L'email est requis pour les candidatures anonymes"}), 400

            existing_candidature = Candidatures.query.filter_by(email=data.get('email'), ads_id=ad.id).first()
            if existing_candidature:
                return jsonify({"error": "Candidature déjà existante pour cet email et cette annonce"}), 400

            candidature = Candidatures(
                id=uuid.uuid4(),  
                ads_id=ad.id,
                person_id=None,
                message=data.get('message'),
                first_name=data['first_name'],
                last_name=data['last_name'],
                age=data['age'],
                email=data['email'],
                phone=data['phone'],
                location=data['location']
            )

        if 'cv' in request.files and request.files['cv'].filename:
            candidature.cv = upload_file(
                request.files['cv'],
                Candidatures.CV_FOLDER,
                candidature.id
            )

        if 'cover_letter' in request.files and request.files['cover_letter'].filename:
            candidature.cover_letter = upload_file(
                request.files['cover_letter'],
                Candidatures.LETTRE_DE_MOTIVATION_FOLDER,
                candidature.id
            )

        db.session.add(candidature)
        db.session.commit()

        return jsonify(return_candidature(candidature)), 201

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de l'ajout de la candidature", "details": str(e)}), 500

@candidatures_bp.route('/candidatures/<uuid:candidature_id>', methods=['DELETE'])
@jwt_required()
def delete_candidature(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature:
            return jsonify({"error": "Candidature non trouvée"}), 404

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        if candidature.cv:
            delete_file(candidature.cv)
        if candidature.cover_letter:
            delete_file(candidature.cover_letter)



        db.session.delete(candidature)
        db.session.commit()

        return jsonify({"message": "Candidature supprimée"}), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la suppression de la candidature", "details": str(e)}), 500
    
@candidatures_bp.route('/candidatures/<uuid:candidature_id>', methods=['PATCH'])
@jwt_required()
def update_candidature(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature:
            return jsonify({"error": "Candidature non trouvée"}), 404

        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400
        if candidature.person_id:
            if "message" in data and data["message"]:
                setattr(candidature, "message", data["message"])
        else:
            for key in ['first_name', 'last_name', 'age', 'email', 'phone', 'location', 'message']:
                if key in data and data[key]:
                    setattr(candidature, key, data[key])

        if 'cv' in request.files and request.files['cv'].filename:
            if candidature.cv:
                delete_file(candidature.cv)
            candidature.cv = upload_file(
                request.files['cv'],
                Candidatures.CV_FOLDER,
                candidature.id
            )

        if 'cover_letter' in request.files and request.files['cover_letter'].filename:
            if candidature.cover_letter:
                delete_file(candidature.cover_letter)
            candidature.cover_letter = upload_file(
                request.files['cover_letter'],
                Candidatures.LETTRE_DE_MOTIVATION_FOLDER,
                candidature.id
            )

        db.session.add(candidature)
        db.session.commit()

        return jsonify(return_candidature(candidature)), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la mise à jour de la candidature", "details": str(e)}), 500
    
@candidatures_bp.route('/candidatures/<uuid:candidature_id>', methods=['PUT'])
@jwt_required()
def update_candidature_put(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature:
            return jsonify({"error": "Candidature non trouvée"}), 404

        data = request.form.to_dict()
        if not data:
            return jsonify({"error": "Données manquantes"}), 400
        
        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        if candidature.person_id:
            candidature.message = data["message"]
            candidature.email = data["email"]
            if candidature.cover_letter:
                delete_file(candidature.cover_letter)
            candidature.cover_letter = upload_file(
                request.files['cover_letter'],
                Candidatures.LETTRE_DE_MOTIVATION_FOLDER,
                candidature.id
                )
            if 'cv' in request.files and request.files['cv'].filename:
                if candidature.cv:
                    delete_file(candidature.cv)
                candidature.cv = upload_file(
                    request.files['cv'],
                    Candidatures.CV_FOLDER,
                    candidature.id
                )

        else:
            candidature.message = data["message"]
            candidature.first_name = data["first_name"]
            candidature.last_name = data["last_name"]
            candidature.age = data["age"]
            candidature.email = data["email"]
            candidature.phone = data["phone"]
            candidature.location = data["location"]

            if candidature.cv:
                delete_file(candidature.cv)
            candidature.cv = upload_file(
                request.files['cv'],
                Candidatures.CV_FOLDER,
                candidature.id
            )
            if candidature.cover_letter:
                delete_file(candidature.cover_letter)
            candidature.cover_letter = upload_file(
                request.files['cover_letter'],
                Candidatures.LETTRE_DE_MOTIVATION_FOLDER,
                candidature.id
            )

        db.session.add(candidature)
        db.session.commit()

        return jsonify(return_candidature(candidature)), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la mise à jour de la candidature", "details": str(e)}), 500

@candidatures_bp.route('/ads/<uuid:ad_id>/candidatures', methods=['GET'])
@jwt_required()
def get_candidatures_for_ad(ad_id):
    try:
        ad = Ads.query.get(ad_id)
        if not ad:
            return jsonify({"error": "Annonce non trouvée"}), 404

        token_claims = get_jwt()
        if token_claims["type"] != "entreprise" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        candidatures = Candidatures.query.filter_by(ads_id=ad.id).all()
        candidature_data = []
        for candidature in candidatures:
            candidature_data.append(return_candidature(candidature))
        return jsonify({"candidatures": candidature_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des candidatures", "details": str(e)}), 500
    
@candidatures_bp.route('/candidatures', methods=['GET'])
@jwt_required()
def get_all_candidatures():
    try:
        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        candidatures = Candidatures.query.all()
        candidature_data = []
        for candidature in candidatures:
            candidature_data.append(return_candidature(candidature))
        return jsonify({"candidatures": candidature_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des candidatures", "details": str(e)}), 500
    
@candidatures_bp.route('/candidatures/email/<string:email>', methods=['GET'])
@jwt_required()
def get_candidature_by_email(email):
    try:
        token_claims = get_jwt()
        if token_claims["type"] != "people" or token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        candidatures_with_person_id = db.session.query(Candidatures).join(People, Candidatures.person_id == People.id).filter(People.email == email).all()
        
        candidatures_without_person_id = Candidatures.query.filter(
            Candidatures.person_id == (None),
            Candidatures.email == email
        ).all()

        all_candidatures = candidatures_with_person_id + candidatures_without_person_id

        if not all_candidatures:
            return jsonify({"error": "aucune candidature trouvée pour cet email"}), 404
        
        candidature_data = []
        for candidature in all_candidatures:
            candidature_data.append(return_candidature(candidature))
        return jsonify({"candidatures": candidature_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des candidatures", "details": str(e)}), 500