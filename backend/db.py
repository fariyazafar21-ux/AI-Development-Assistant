"""
Shared MongoDB connection and collections.
"""
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

mongo_client = MongoClient(os.getenv("MONGODB_URI"))
db = mongo_client["ai_dev_assistant"]

analyses_collection = db["analyses"]
users_collection = db["users"]
test_suites_collection = db["test_suites"]