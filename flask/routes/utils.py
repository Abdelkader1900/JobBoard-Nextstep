from flask import url_for

def return_person(person):
    profile_photo_url = None
    cv_url = None
    
    if person.profile_photo:
        profile_photo_url = url_for('file.get_profile_photo', person_id=person.id, _external=True)
    
    if person.cv:
        cv_url = url_for('file.get_cv', person_id=person.id, _external=True)

    return {
        "id": str(person.id),
        "first_name": person.first_name,
        "last_name": person.last_name,
        "age": person.age,
        "email": person.email,
        "phone": person.phone,
        "location": person.location,
        "profile_photo_url": profile_photo_url,
        "cv_url": cv_url,
        "is_admin": person.is_admin
    }