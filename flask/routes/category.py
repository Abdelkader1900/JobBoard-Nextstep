from flask import Blueprint, jsonify, request
from models import db
from models.category import Category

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
            return jsonify({"error": "Category not found"}), 404

        return jsonify(return_category(category)), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve category", "details": str(e)}), 500

@category_bp.route('/categories', methods=['POST'])
def add_category():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Missing data"}), 400

        if not data.get('name'):
            return jsonify({"error": "Name is required"}), 400

        existing_category = Category.query.filter(Category.name.ilike(data['name'])).first()
        if existing_category:
            return jsonify({"error": "Category already exists"}), 400

        category = Category(
            name=data['name']
        )

        db.session.add(category)
        db.session.commit()

        return jsonify(return_category(category)), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to add category", "details": str(e)}), 500

@category_bp.route('/categories/<uuid:category_id>', methods=['DELETE'])
def delete_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Category not found"}), 404

        db.session.delete(category)
        db.session.commit()

        return jsonify({"message": "Category deleted"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete category", "details": str(e)}), 500

@category_bp.route('/categories/<uuid:category_id>', methods=['PUT', 'PATCH'])
def update_category(category_id):
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({"error": "Category not found"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "Missing data"}), 400

        if 'name' in data and data['name']:
            existing_category = Category.query.filter(Category.name.ilike(data['name'])).first()
            if existing_category and existing_category.id != category.id:
                return jsonify({"error": "Category name already exists"}), 400
            category.name = data['name']

        db.session.add(category)
        db.session.commit()

        return jsonify(return_category(category)), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update category", "details": str(e)}), 500

@category_bp.route('/categories', methods=['GET'])
def get_all_categories():
    try:
        categories = Category.query.all()
        category_data = []
        for category in categories:
            category_data.append(return_category(category))
        return jsonify({"categories": category_data}), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve categories", "details": str(e)}), 500

@category_bp.route('/categories/<string:name>', methods=['GET'])
def get_category_by_name(name):
    try:
        category = Category.query.filter(Category.name.ilike(name)).first()
        if not category:
            return jsonify({"error": "Category not found"}), 404

        return jsonify(return_category(category)), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve category", "details": str(e)}), 500
