from minio import Minio
import os
from config import Config

def upload_file(file_data, folder, entity_id):
    client = Minio(
        Config.MINIO_ENDPOINT,
        access_key=Config.MINIO_ACCESS_KEY,
        secret_key=Config.MINIO_SECRET_KEY
    )
    
    try:
        if not client.bucket_exists(Config.MINIO_BUCKET):
            client.make_bucket(Config.MINIO_BUCKET)
        file_name_store = f"{folder}/{entity_id}{file_data.filename}"
        
        client.put_object(Config.MINIO_BUCKET, file_name_store, file_data)
        return file_name_store
    except Exception as e:
        print(f"Error uploading file: {e}")
        return None

def delete_file(filename):
    if not filename:
        return True
        
    client = Minio(
        Config.MINIO_ENDPOINT,
        access_key=Config.MINIO_ACCESS_KEY,
        secret_key=Config.MINIO_SECRET_KEY
    )
    
    try:
        client.remove_object(Config.MINIO_BUCKET, filename)
        return True
    except Exception as e:
        print(f"Error deleting file: {e}")
        return False

def get_file_url(file_name_store):
    if not file_name_store:
        return None
        
    client = Minio(
        Config.MINIO_ENDPOINT,
        access_key=Config.MINIO_ACCESS_KEY,
        secret_key=Config.MINIO_SECRET_KEY
    )
    
    try:
        url = client.presigned_get_object(Config.MINIO_BUCKET, file_name_store)
        return url
    except Exception as e:
        print(f"Error getting file URL: {e}")
        return None

def file_exists(file_name_store):
    if not file_name_store:
        return False
        
    client = Minio(
        Config.MINIO_ENDPOINT,
        access_key=Config.MINIO_ACCESS_KEY,
        secret_key=Config.MINIO_SECRET_KEY
    )
    
    try:
        client.stat_object(Config.MINIO_BUCKET, file_name_store)
        return True
    except Exception:
        return False