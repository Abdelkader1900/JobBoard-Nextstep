from flask import Blueprint, jsonify, request
from models import db
from models.category import Category

category_bp = Blueprint('category', __name__)


@category_bp.route('category',"/categories/<uuid:category_id>", methods=["GET"])
def get_category(category_id):
    try:
        category = Category.query.get(category_id)

        if not category :
            return jsonify({"error": "Category not found"}), 400
        return jsonify({"id": str(category.id), "name": category.name}), 200
    except Exception as e:
        return jsonify({"error": "Failed to retrieve category"}), 500 


@category_bp.route('/category', methods=['GET'])
def get_all_category():
    try:
        categories = Category.query.all()
        category_data = []

        for categorie in categories:
            category_data.append({
                "id": str(categorie.id),
                "name": categorie.name
            })
        return jsonify({Category: category_data}), 200
    except Exception as e:
        return jsonify({"error": "Failed to retrieve categorys", "details": str(e)}), 500  


@category_bp.route('/category/<uuid:category_id>', methods=['DELETE'])
def delete_category(category_id):
    try:
        categorie = Category.query.get(category_id)
        if not categorie:
            return jsonify({"error": "Category not found"}), 404

        db.session.delete(categorie)
        db.session.commit()
        return jsonify({"message": "Category deleted"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete category", "details": str(e)}), 500 


@category_bp.route("/Category/create",methods=["GET"])
def create_category ():
    try :
        data = request.json
        name = data.get('name')

        if not name:
            return jsonify({"error": "The 'name' of the category is required"}), 400
        
        cat = Category(name=name)
        db.session.add(cat)
        db.session.commit()

        return jsonify({
            "id": str(cat.id),
            "name": cat.name
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "The Category already exists or there is an other problem", "details": str(e)}), 400


@category_bp.route('/category/update/<uuid:category_id>', methods=['PUT'])
def update_category(category_id):
    try:
        cat = Category.query.get(category_id)
        if not cat:
            return jsonify({"error": "category not found"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        if 'category_id' in data and data.get('category_id'):
            cat = Category.query.get(data.get('category_id'))
            if not cat:
                return jsonify({"error": "category not found"}), 404
        
        if 'name' in data and data.get('name') and not data.get('name').strip():
            return jsonify({"error": "category name cannot be empty"}), 400

        for key in ['categorie_id', 'name']:
            if key in data and data[key]:
                if key == 'name':
                    setattr(cat, key, data[key].strip())
                else:
                    setattr(cat, key, data[key])

        db.session.add(cat)
        db.session.commit()
        return jsonify({"message": "category updated"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update category", "details": str(e)}), 500
