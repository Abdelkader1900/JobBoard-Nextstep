from flask import Blueprint, jsonify, request
from models import db
from models.people import People
from models.skills import Skills

skills_bp = Blueprint('skills', __name__)

@skills_bp.route('/skills/<uuid:person_id>', methods=['POST'])
def add_skill(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Person not found"}), 404

        data = request.json
        if not data :
            return jsonify({"error": "Missing data"}), 400
        
        skill = Skills(person_id=person.id, name=data['name'].strip())
        db.session.add(skill)
        db.session.commit()

        return jsonify({
            "id": str(skill.id),
            "person_id": str(skill.person_id),
            "name": skill.name
        }), 201
    
    except Exception as e:
        return jsonify({"error": "Failed to add skill", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:person_id>', methods=['GET'])
def get_skills_of(person_id):
    try:
        person = People.query.get(person_id)
        if not person:
            return jsonify({"error": "Person not found"}), 404

        skills = Skills.query.filter_by(person_id=person.id).all()
        for skill in skills:
            return jsonify({
                "id": str(skill.id),
                "person_id": str(skill.person_id),
                "name": skill.name
            }), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve skills", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:skill_id>', methods=['GET'])
def get_skill(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Skill not found"}), 404

        return jsonify({
            "id": str(skill.id),
            "person_id": str(skill.person_id),
            "name": skill.name
        }), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve skill", "details": str(e)}), 500
    
@skills_bp.route('/skills', methods=['GET'])
def get_all_skills():
    try:
        skills = Skills.query.all()
        skill_data = []
        for skill in skills:
            skill_data.append({
                "id": str(skill.id),
                "person_id": str(skill.person_id),
                "name": skill.name
            })
        return jsonify({"skills": skill_data}), 200

    except Exception as e:
        return jsonify({"error": "Failed to retrieve skills", "details": str(e)}), 500

@skills_bp.route('/skills/<uuid:skill_id>', methods=['DELETE'])
def delete_skill(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Skill not found"}), 404

        db.session.delete(skill)
        db.session.commit()
        return jsonify({"message": "Skill deleted"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete skill", "details": str(e)}), 500
    
@skills_bp.route('/skills/<uuid:skill_id>', methods=['PUT'])
def update_skill(skill_id):
    try:
        skill = Skills.query.get(skill_id)
        if not skill:
            return jsonify({"error": "Skill not found"}), 404

        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        if 'person_id' in data and data['person_id']:
            person = People.query.get(data['person_id'])
            if not person:
                return jsonify({"error": "Person not found"}), 404
        
        if 'name' in data and data['name'] and not data['name'].strip():
            return jsonify({"error": "Skill name cannot be empty"}), 400

        for key in ['person_id', 'name']:
            if key in data and data[key]:
                if key == 'name':
                    setattr(skill, key, data[key].strip())
                else:
                    setattr(skill, key, data[key])

        db.session.add(skill)
        db.session.commit()
        return jsonify({"message": "Skill updated"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update skill", "details": str(e)}), 500