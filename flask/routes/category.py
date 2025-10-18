from flask import Blueprint, jsonify, request
from models.candidatures import Candidatures
from models import db
from models.category import Category
from flask_jwt_extended import jwt_required, get_jwt
from models.ads import Ads
from services.minio_service import delete_file

category_bp = Blueprint('category', __name__)

def return_category(category):
    return {
        "id": str(category.id),
        "name": category.name
    }

@category_bp.route('/categories/<uuid:category_id>', methods=['GET'])
def get_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        return jsonify(return_category(category)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la catégorie", "details": str(e)}), 500

@category_bp.route('/categories', methods=['POST'])
@jwt_required()
def add_category():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        existing_category = Category.query.filter(Category.name.ilike(data['name'])).first()
        if existing_category:
            return jsonify({"error": "La catégorie existe déjà"}), 400

        category = Category(
            name=data['name']
        )

        db.session.add(category)
        db.session.commit()

        return jsonify(return_category(category)), 201

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de l'ajout de la catégorie", "details": str(e)}), 500

@category_bp.route('/categories/<uuid:category_id>', methods=['DELETE'])
@jwt_required()
def delete_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        ads = Ads.query.filter_by(category_id=category.id).all()
        for ad in ads:
            candidatures = Candidatures.query.filter_by(ads_id=ad.id).all()
            for candidature in candidatures:
                if candidature.cv:
                    delete_file(candidature.cv)
                if candidature.cover_letter:
                    delete_file(candidature.cover_letter)
                db.session.delete(candidature)
           
            db.session.delete(ad)
        db.session.delete(category)
        db.session.commit()

        return jsonify({"message": "Catégorie supprimée"}), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la suppression de la catégorie", "details": str(e)}), 500

@category_bp.route('/categories/<uuid:category_id>', methods=['PUT', 'PATCH'])
@jwt_required()
def update_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        token_claims = get_jwt()
        if token_claims["is_admin"] == False:
            return jsonify({"error": "Accès refusé"}), 403

        if 'name' in data and data['name']:
            existing_category = Category.query.filter(Category.name.ilike(data['name'])).first()
            if existing_category and existing_category.id != category.id:
                return jsonify({"error": "Le nom de catégorie existe déjà"}), 400
            category.name = data['name']

        db.session.add(category)
        db.session.commit()

        return jsonify(return_category(category)), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Échec de la mise à jour de la catégorie", "details": str(e)}), 500

@category_bp.route('/categories', methods=['GET'])
def get_all_categories():
    try:
        categories = Category.query.all()
        category_data = []
        for category in categories:
            category_data.append(return_category(category))
        return jsonify({"categories": category_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération des catégories", "details": str(e)}), 500

@category_bp.route('/categories/<string:name>', methods=['GET'])
def get_category_by_name(name):
    try:
        category = Category.query.filter(Category.name.ilike(name)).first()
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        return jsonify(return_category(category)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de la catégorie", "details": str(e)}), 500
