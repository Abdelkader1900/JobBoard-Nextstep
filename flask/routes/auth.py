import jwt
import os
from flask import Blueprint, jsonify, request, current_app
from models import db
from models.people import People
from services.minio_service import upload_file

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        data = request.form.to_dict()
        
        # les erreurs de données non présente sont gérer dans le front avec des rquired dans les input 
        # donc pas besoin de faire les même vérification dans le back 

        if People.query.filter_by(email=data["email"]).first():
            return jsonify({"error": "Utilisateur déjà existant"}), 400
        
        user = People()
        user.email = data["email"]
        user.first_name = data["first_name"]
        user.last_name = data["last_name"]
        user.age = int(data["age"])
        user.phone = data.get("phone") 
        user.location = data.get("location") 
        user.set_password(data["password"])
        
        db.session.add(user)
        db.session.commit()
        
        if 'profile_photo' in request.files:
            user.profile_photo = upload_file(
                request.files['profile_photo'], 
                People.PROFILE_PHOTO_FOLDER, 
                user.id
            )

        if 'cv' in request.files:
            user.cv = upload_file(
                request.files['cv'],
                People.CV_FOLDER,
                user.id
            )
        db.session.add(user)
        db.session.commit()
        
        token = jwt.encode({
            "sub": str(user.id),
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")
        
        bucket = os.environ.get('MINIO_BUCKET')
        
        if user.profile_photo:
            profile_photo_url = f"{bucket}/{People.PROFILE_PHOTO_FOLDER}/{user.profile_photo}"
        else:
            profile_photo_url = None
            
        if user.cv:
            cv_url = f"{bucket}/{People.CV_FOLDER}/{user.cv}"
        else:
            cv_url = None
            
        return jsonify({
            "message": "Utilisateur créé avec succès",
            "token": token,
            "user_id": str(user.id),
            "profile_photo": profile_photo_url,
            "cv": cv_url
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        data = request.json or {}

        user = People.query.filter_by(email=data["email"]).first()
        if not user :
            return jsonify({"error": "Email incorrect"}), 401
        if not user.check_password(data["password"]):
            return jsonify({"error": "mot de passe incorrect"}), 401
        
        token = jwt.encode({
            "sub": str(user.id),
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")
        
        return jsonify({"token": token, "user_id": str(user.id)}), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
