from flask import Blueprint, abort, redirect
from models.people import People
from models.candidatures import Candidatures
from services.minio_service import get_file_url, file_exists

file_bp = Blueprint('file', __name__)

@file_bp.route('/file/profile_photo/<uuid:person_id>', methods=['GET'])
def get_profile_photo(person_id):
    try:
        person = People.query.get(person_id)
        if not person or not person.profile_photo:
            abort(404)
        
        if not file_exists(person.profile_photo):
            abort(404)
        
        url = get_file_url(person.profile_photo)
        if not url:
            abort(404)
        
        return redirect(url)
    except Exception as e:
        print(f"Error retrieving profile photo: {e}")
        abort(404)

@file_bp.route('/file/cv/<uuid:person_id>', methods=['GET'])
def get_cv(person_id):
    try:
        person = People.query.get(person_id)
        if not person or not person.cv:
            abort(404)
        
        if not file_exists(person.cv):
            abort(404)
        
        url = get_file_url(person.cv)
        if not url:
            abort(404)
        
        return redirect(url)
    except Exception as e:
        print(f"Error retrieving CV: {e}")
        abort(404)

@file_bp.route('/file/candidature_cv/<uuid:candidature_id>', methods=['GET'])
def get_candidature_cv(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature or not candidature.cv:
            abort(404)
        
        if not file_exists(candidature.cv):
            abort(404)
        
        url = get_file_url(candidature.cv)
        if not url:
            abort(404)
        
        return redirect(url)
    except Exception as e:
        print(f"Error retrieving candidature CV: {e}")
        abort(404)

@file_bp.route('/file/cover_letter/<uuid:candidature_id>', methods=['GET'])
def get_cover_letter(candidature_id):
    try:
        candidature = Candidatures.query.get(candidature_id)
        if not candidature or not candidature.cover_letter:
            abort(404)
        
        if not file_exists(candidature.cover_letter):
            abort(404)
        
        url = get_file_url(candidature.cover_letter)
        if not url:
            abort(404)
        
        return redirect(url)
    except Exception as e:
        print(f"Error retrieving cover letter: {e}")
        abort(404)