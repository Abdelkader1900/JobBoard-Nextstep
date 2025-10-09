import jwt
from flask import Blueprint, jsonify, request, current_app
from models import db
from models.people import People
from services.minio_service import upload_file


auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        if request.form:
            data = request.form.to_dict()
        elif request.json:
            data = request.json
        else:
            data = {}
        
        # les erreurs de données non présente sont gérer dans le front avec des rquired dans les input 
        # donc pas besoin de faire les même vérification dans le back 

        if People.query.filter_by(email=data.get('email')).first():
            return jsonify({"error": "Utilisateur déjà existant"}), 400
        
        user = People()
        user.email = data.get('email')
        user.first_name = data.get('first_name')
        user.last_name = data.get('last_name')
        user.age = data.get('age')
        user.phone = data.get('phone') 
        user.location = data.get('location') 
        user.set_password(data.get('password'))
        
        db.session.add(user)
        db.session.commit()
        
        if 'profile_photo' in request.files and request.files['profile_photo'].filename:
            user.profile_photo = upload_file(
                request.files['profile_photo'], 
                People.PROFILE_PHOTO_FOLDER, 
                user.id
            )

        if 'cv' in request.files and request.files['cv'].filename:
            user.cv = upload_file(
                request.files['cv'],
                People.CV_FOLDER,
                user.id
            )
        
        if ('profile_photo' in request.files and request.files['profile_photo'].filename) or ('cv' in request.files and request.files['cv'].filename):
            db.session.commit()
        
        token = jwt.encode({
            "sub": str(user.id),
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name
        }, current_app.config["SECRET_KEY"], algorithm="HS256")
        
        return jsonify({
            "message": "Utilisateur créé avec succès",
            "token": token,
            "user_id": str(user.id)
        }), 201   
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        data = request.json or {}

        user = People.query.filter_by(email=data.get('email')).first()
        if not user :
            return jsonify({"error": "Email incorrect"}), 401
        if not user.check_password(data.get('password')):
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
