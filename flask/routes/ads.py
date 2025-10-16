from flask import Blueprint, jsonify, request
from models import db
from models.ads import Ads
from models.companies import Companies
from models.category import Category

ads_bp = Blueprint('ads', __name__)

def return_ad(ad):
    return {
        "id": str(ad.id),
        "company_id": str(ad.company_id),
        "title": ad.title,
        "description": ad.description,
        "location": ad.location,
        "contract_type": ad.contract_type,
        "salary": ad.salary,
        "duration": ad.duration,
        "required_degree": ad.required_degree,
        "category_id": str(ad.category_id),
        "category": ad.category.name,
        "company": ad.company.name
    }

@ads_bp.route('/ads/<uuid:ad_id>', methods=['GET'])
def get_ad(ad_id):
    try:
        ad = Ads.query.get(ad_id)
        if not ad:
            return jsonify({"error": "Ad non trouvé"}), 404

        return jsonify(return_ad(ad)), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Échec de la récupération de l'annonce", "details": str(e)}), 500

@ads_bp.route('/ads', methods=['POST'])
def add_ad():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        company = Companies.query.get(data['company_id'])
        if not company:
            return jsonify({"error": "Société non trouvée"}), 404

        category = Category.query.get(data['category_id'])
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        ad = Ads(
            company_id=company.id,
            title=data.get('title'),
            description=data.get('description'),
            location=data.get('location'),
            contract_type=data.get('contract_type'),
            salary=data.get('salary'),
            duration=data.get('duration'),
            required_degree=data.get('required_degree'),
            category_id=category.id
        )

        db.session.add(ad)
        db.session.commit()

        return jsonify(return_ad(ad)), 201

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de l'ajout de l'annonce", "details": str(e)}), 500

@ads_bp.route('/ads/<uuid:ad_id>', methods=['DELETE'])
def delete_ad(ad_id):
    try:
        ad = Ads.query.get(ad_id)
        if not ad:
            return jsonify({"error": "Ad non trouvé"}), 404

        db.session.delete(ad)
        db.session.commit()

        return jsonify({"message": "Ad supprimé"}), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Échec de la suppression de l'annonce", "details": str(e)}), 500

@ads_bp.route('/ads/<uuid:ad_id>', methods=['PATCH'])
def update_ad(ad_id):
    try:
        ad = Ads.query.get(ad_id)
        if not ad:
            return jsonify({"error": "Ad non trouvé"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        for key in ['title', 'description', 'location', 'contract_type', 'salary', 'duration', 'required_degree']:
            if key in data and data[key]:
                setattr(ad, key, data[key])

        if 'company_id' in data and data['company_id']:
            company = Companies.query.get(data['company_id'])
            if not company:
                return jsonify({"error": "Société non trouvée"}), 404
            ad.company_id = company.id

        if 'category_id' in data and data['category_id']:
            category = Category.query.get(data['category_id'])
            if not category:
                return jsonify({"error": "Catégorie non trouvée"}), 404
            ad.category_id = category.id

        db.session.add(ad)
        db.session.commit()

        return jsonify(return_ad(ad)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Echec de la mise à jour de l'annonce", "details": str(e)}), 500

@ads_bp.route('/ads/<uuid:ad_id>', methods=['PUT'])
def update_ad_put(ad_id):
    try:
        ad = Ads.query.get(ad_id)
        if not ad:
            return jsonify({"error": "Ad non trouvé"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Données manquantes"}), 400

        ad.title = data.get('title', ad.title)
        ad.description = data.get('description', ad.description)
        ad.location = data.get('location', ad.location)
        ad.contract_type = data.get('contract_type', ad.contract_type)
        ad.salary = data.get('salary', ad.salary)
        ad.duration = data.get('duration', ad.duration)
        ad.required_degree = data.get('required_degree', ad.required_degree)

        if 'company_id' in data:
            company = Companies.query.get(data['company_id'])
            if not company:
                return jsonify({"error": "Société non trouvée"}), 404
            ad.company_id = data.get('company_id', ad.company_id)

        if 'category_id' in data:
            category = Category.query.get(data['category_id'])
            if not category:
                return jsonify({"error": "Catégorie non trouvée"}), 404
            ad.category_id = data.get('category_id', ad.category_id)

        db.session.add(ad)
        db.session.commit()

        return jsonify(return_ad(ad)), 200

    except Exception as e:
        print(e)
        db.session.rollback()
        return jsonify({"error": "Echec de la mise à jour de l'annonce", "details": str(e)}), 500

@ads_bp.route('/ads', methods=['GET'])
def get_all_ads():
    try:
        ads = Ads.query.all()
        ads_data = []
        for ad in ads:
            ads_data.append(return_ad(ad))
        return jsonify({"ads": ads_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la récupération des annonces", "details": str(e)}), 500


@ads_bp.route('/ads/ten', methods=['GET'])
def get_ten_ads():
    try:
        ads = Ads.query.limit(10).all()
        ads_data = []
        for ad in ads:
            ads_data.append(return_ad(ad))
        return jsonify({"ads": ads_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la récupération des annonces", "details": str(e)}), 500

@ads_bp.route('/companies/<uuid:company_id>/ads', methods=['GET'])
def get_ads_for_company(company_id):
    try:
        company = Companies.query.get(company_id)
        if not company:
            return jsonify({"error": "Société non trouvée"}), 404

        ads = Ads.query.filter_by(company_id=company.id).all()
        ads_data = []
        for ad in ads:
            ads_data.append(return_ad(ad))
        return jsonify({"ads": ads_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la récupération des annonces", "details": str(e)}), 500

@ads_bp.route('/categories/<uuid:category_id>/ads', methods=['GET'])
def get_ads_for_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Catégorie non trouvée"}), 404

        ads = Ads.query.filter_by(category_id=category.id).all()
        ads_data = []
        for ad in ads:
            ads_data.append(return_ad(ad))
        return jsonify({"ads": ads_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la récupération des annonces", "details": str(e)}), 500
    
@ads_bp.route('/ads/<string:title>', methods=['GET'])
def get_all_ads_by_title(title):
    try:
        ads = Ads.query.filter(Ads.title.ilike(f"%{title}%")).all()
        ads_data = []
        for ad in ads:
            ads_data.append(return_ad(ad))
        return jsonify({"ads": ads_data}), 200

    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la récupération des annonces", "details": str(e)}), 500
    