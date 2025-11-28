import os
from google.cloud import storage

# --- CONFIGURATION ---
PROJECT_ID = "teacher-vertex-core"
BUCKET_NAME = "YOUR_BUCKET_NAME_HERE" # Replace with the bucket name you created (e.g., teacher-docs-uploads)

def upload_blob(source_file_name, destination_blob_name):
    """Uploads a file to the bucket."""
    storage_client = storage.Client(project=PROJECT_ID)
    bucket = storage_client.bucket(BUCKET_NAME)
    blob = bucket.blob(destination_blob_name)

    blob.upload_from_filename(source_file_name)

    print(f"File {source_file_name} uploaded to {destination_blob_name}.")

def list_blobs():
    """Lists all the blobs in the bucket."""
    storage_client = storage.Client(project=PROJECT_ID)
    blobs = storage_client.list_blobs(BUCKET_NAME)

    print(f"\nFiles in {BUCKET_NAME}:")
    for blob in blobs:
        print(f" - {blob.name}")

if __name__ == "__main__":
    print(f"--- 🗄️ Data Store Manager ({PROJECT_ID}) ---")
    
    if BUCKET_NAME == "YOUR_BUCKET_NAME_HERE":
        print("❌ Error: Please update BUCKET_NAME in the script with your actual GCS bucket name.")
        exit(1)

    # Example usage: Upload all PDFs in the 'documents' folder
    docs_dir = "documents"
    if not os.path.exists(docs_dir):
        os.makedirs(docs_dir)
        print(f"Created '{docs_dir}' directory. Put your PDFs there to upload.")
    else:
        print(f"Scanning '{docs_dir}' for files...")
        for filename in os.listdir(docs_dir):
            if filename.endswith(".pdf") or filename.endswith(".docx") or filename.endswith(".txt"):
                upload_blob(os.path.join(docs_dir, filename), filename)
        
        list_blobs()
