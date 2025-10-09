from flask import Blueprint, jsonify, request
from models import db
from models.category import Category

category_bp = Blueprint('category', __name__)


@category_bp.route('category',"/categories/<uuid:category_id>", methods=["GET"])
def get_category(category_id):
    category = Category.query.get(category_id)

    if not category :
        return jsonify({"error": "Category not found"}), 400
    return jsonify({"id": str(category.id), "name": category.name}), 200


@category_bp.route('/category', methods=['GET'])
def get_all_category():
    categories = Category.query.all()
    category_data = []

    for categorie in categories:
        category_data.append({
            "id": str(categorie.id),
            "name": categorie.name
        })

    return jsonify(category_data), 200

        

@category_bp.route('/category/update/<uuid:category_id>', methods=['PUT'])
def update_person(category_id):
    category = Category.query.get(category_id) 
