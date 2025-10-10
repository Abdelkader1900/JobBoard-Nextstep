from flask import Blueprint, redirect, jsonify
from models.people import People
from models.candidatures import Candidatures
from services.minio_service import get_file_url, file_exists

file_bp = Blueprint('file', __name__)

@file_bp.route('/file/profile_photo/<uuid:person_id>', methods=['GET'])
def get_profile_photo(person_id):
    try:
        person = People.query.get(person_id)
        if not person or not person.profile_photo:
            return jsonify({"error": "Person or profile photo not found"}), 404
        
        if not file_exists(person.profile_photo):
            return jsonify({"error": "Profile photo file not found"}), 404
        
        url = get_file_url(person.profile_photo)
        if not url:
            return jsonify({"error": "Unable to generate file URL"}), 404
        
        return redirect(url)
    except Exception as e:
        return jsonify({"error": "Internal server error"}), 500

@file_bp.route('/file/cv/<uuid:person_id>', methods=['GET'])
def get_cv(person_id):
    try:
        person = People.query.get(person_id)
        if not person or not person.cv:
            return jsonify({"error": "Person or CV not found"}), 404
        
        if not file_exists(person.cv):
            return jsonify({"error": "CV file not found"}), 404
        
        url = get_file_url(person.cv)
        if not url:
            return jsonify({"error": "Unable to generate file URL"}), 404
        
        return redirect(url)
    except Exception as e:
        return jsonify({"error": "Internal server error"}), 500

@file_bp.route('/file/candidature_cv/<uuid:candidature_id>', methods=['GET'])
def get_candidature_cv(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature or not candidature.cv:
            return jsonify({"error": "Candidature or CV not found"}), 404
        
        if not file_exists(candidature.cv):
            return jsonify({"error": "CV file not found"}), 404
        
        url = get_file_url(candidature.cv)
        if not url:
            return jsonify({"error": "Unable to generate file URL"}), 404
        
        return redirect(url)
    except Exception as e:
        return jsonify({"error": "Internal server error"}), 500

@file_bp.route('/file/cover_letter/<uuid:candidature_id>', methods=['GET'])
def get_cover_letter(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature or not candidature.cover_letter:
            return jsonify({"error": "Candidature or cover letter not found"}), 404
        
        if not file_exists(candidature.cover_letter):
            return jsonify({"error": "Cover letter file not found"}), 404
        
        url = get_file_url(candidature.cover_letter)
        if not url:
            return jsonify({"error": "Unable to generate file URL"}), 404
        
        return redirect(url)
    except Exception as e:
        return jsonify({"error": "Internal server error"}), 500