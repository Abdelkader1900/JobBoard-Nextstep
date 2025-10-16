from flask import Blueprint, jsonify, request
from models import db
from models.ads import Ads
from models.category import Category

search_bp = Blueprint('search', __name__)

@search_bp.route('/search', methods=['GET'])
def search_ads():
    try: 
        query = Ads.query.join(Category)
        
        sector_activity = request.args.get('sector_activity')
        if sector_activity and sector_activity.lower() != 'all':
            query = query.filter(Category.name.ilike(f"%{sector_activity}%"))
        
        post_title = request.args.get('post_title')
        if post_title and post_title.lower() != 'all':
            query = query.filter(Ads.title.ilike(f"%{post_title}%"))
        
        diplome = request.args.get('diplome')
        if diplome and diplome.lower() != 'all':
            query = query.filter(Ads.required_degree.ilike(f"%{diplome}%"))

        salary_min = request.args.get('salary_min')
        if salary_min:
            query = query.filter(Ads.salary >= salary_min)
        
        salary_max = request.args.get('salary_max')
        if salary_max:
            query = query.filter(Ads.salary <= salary_max)

        ads = query.all()

        results = []
        for ad in ads:
            results.append({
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
                "category_name": ad.category.name
            })

        return jsonify(results), 200
    except Exception as e:
        print(e)
        return jsonify({"error": "Erreur lors de la recherche", "details": str(e)}), 500
