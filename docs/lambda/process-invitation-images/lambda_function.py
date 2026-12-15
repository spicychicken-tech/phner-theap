"""Resize and clean an invitation image after it is uploaded to S3."""
import io
import os
from urllib.parse import unquote_plus

import boto3
from bson import ObjectId
from PIL import Image, ImageOps, UnidentifiedImageError
from pymongo import MongoClient

s3 = boto3.client("s3")
db = MongoClient(os.environ["MONGODB_URI"]).get_default_database()

MAX_BYTES = int(os.environ.get("MAX_BYTES", 5 * 1024 * 1024))
PUBLIC_BASE_URL = os.environ["PUBLIC_BASE_URL"].rstrip("/")
ALLOWED = {"JPEG", "PNG", "WEBP"}
SIZES = {"display": 1600, "thumb": 400}  # longest side, in pixels


def lambda_handler(event, context):
    for record in event["Records"]:
        bucket = record["s3"]["bucket"]["name"]
        key = unquote_plus(record["s3"]["object"]["key"])
        process(bucket, key, record["s3"]["object"]["size"])


def process(bucket, key, size):
    asset = db.assets.find_one({"storageKey": key})
    if asset is None:
        # Already processed (storageKey now points to the output), or unknown file.
        if db.assets.find_one({"originalKey": key}):
            return
        raise RuntimeError(f"No asset record for {key}")

    if size > MAX_BYTES:
        return reject(bucket, key, asset, "too large")

    data = s3.get_object(Bucket=bucket, Key=key)["Body"].read()
    try:
        image = Image.open(io.BytesIO(data))
        if image.format not in ALLOWED:
            return reject(bucket, key, asset, "type not allowed")
        image = ImageOps.exif_transpose(image)  # apply phone rotation
        image = image.convert("RGBA" if image.has_transparency_data else "RGB")
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError):
        return reject(bucket, key, asset, "not a valid image")

    base = f"processed/{asset['ownerId']}/{asset['_id']}"
    results = {}
    for name, longest in SIZES.items():
        copy = image.copy()
        copy.thumbnail((longest, longest))
        out = io.BytesIO()
        copy.save(out, "WEBP", quality=82)  # EXIF (including GPS) is not copied
        s3.put_object(Bucket=bucket, Key=f"{base}-{name}.webp",
                      Body=out.getvalue(), ContentType="image/webp")
        results[name] = (copy.width, copy.height, out.tell())

    width, height, out_size = results["display"]
    out_key = f"{base}-display.webp"
    db.assets.update_one({"_id": ObjectId(asset["_id"])}, {"$set": {
        "originalKey": key, "storageKey": out_key,
        "url": f"{PUBLIC_BASE_URL}/{out_key}", "mimeType": "image/webp",
        "width": width, "height": height, "sizeBytes": out_size,
    }})


def reject(bucket, key, asset, reason):
    print(f"Rejected {key}: {reason}")
    s3.delete_object(Bucket=bucket, Key=key)
    db.assets.update_one({"_id": asset["_id"]}, {"$set": {"status": "removed"}})
