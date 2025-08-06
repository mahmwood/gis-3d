from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import os
import logging
import uuid
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
SECRET_KEY = "emergent_secret_key_for_humanitarian_system"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

app = FastAPI(title="Emergent - Camp Management System")
api_router = APIRouter(prefix="/api")

# Models
class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: str = "user"  # admin, user
    full_name: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    role: str
    full_name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class CampCreate(BaseModel):
    name: str
    location: str
    latitude: float
    longitude: float
    capacity: int
    current_population: int = 0
    manager_name: str
    contact_phone: str
    description: str
    status: str = "active"  # active, inactive, full

class Camp(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    location: str
    latitude: float
    longitude: float
    capacity: int
    current_population: int
    manager_name: str
    contact_phone: str
    description: str
    status: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class RefugeeCreate(BaseModel):
    first_name: str
    last_name: str
    age: int
    gender: str
    nationality: str
    id_number: str
    camp_id: str
    family_id: Optional[str] = None
    medical_conditions: Optional[str] = None
    phone: Optional[str] = None
    arrival_date: datetime = Field(default_factory=datetime.utcnow)

class Refugee(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    first_name: str
    last_name: str
    age: int
    gender: str
    nationality: str
    id_number: str
    camp_id: str
    family_id: Optional[str]
    medical_conditions: Optional[str]
    phone: Optional[str]
    arrival_date: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class FamilyCreate(BaseModel):
    family_name: str
    head_of_family_id: str
    camp_id: str
    total_members: int

class Family(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    family_name: str
    head_of_family_id: str
    camp_id: str
    total_members: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Utility Functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"username": username})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

# Initialize admin user
async def create_admin_user():
    admin_exists = await db.users.find_one({"username": "admin"})
    if not admin_exists:
        admin_user = User(
            username="admin",
            email="admin@emergent.com",
            role="admin",
            full_name="System Administrator"
        )
        admin_dict = admin_user.dict()
        admin_dict["password"] = get_password_hash("admin123")
        await db.users.insert_one(admin_dict)

# Auth Routes
@api_router.post("/auth/login", response_model=Token)
async def login_user(user_data: UserLogin):
    user = await db.users.find_one({"username": user_data.username})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=User)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user

# User Management Routes
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create users")
    
    existing_user = await db.users.find_one({"$or": [{"username": user_data.username}, {"email": user_data.email}]})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    new_user = User(**user_data.dict(exclude={"password"}))
    user_dict = new_user.dict()
    user_dict["password"] = get_password_hash(user_data.password)
    
    await db.users.insert_one(user_dict)
    return new_user

@api_router.get("/users", response_model=List[User])
async def get_users(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can view users")
    
    users = await db.users.find({}, {"password": 0}).to_list(1000)
    return [User(**user) for user in users]

# Camp Management Routes
@api_router.post("/camps", response_model=Camp)
async def create_camp(camp_data: CampCreate, current_user: User = Depends(get_current_user)):
    new_camp = Camp(**camp_data.dict())
    await db.camps.insert_one(new_camp.dict())
    return new_camp

@api_router.get("/camps", response_model=List[Camp])
async def get_camps(current_user: User = Depends(get_current_user)):
    camps = await db.camps.find().to_list(1000)
    return [Camp(**camp) for camp in camps]

@api_router.get("/camps/{camp_id}", response_model=Camp)
async def get_camp(camp_id: str, current_user: User = Depends(get_current_user)):
    camp = await db.camps.find_one({"id": camp_id})
    if not camp:
        raise HTTPException(status_code=404, detail="Camp not found")
    return Camp(**camp)

@api_router.put("/camps/{camp_id}", response_model=Camp)
async def update_camp(camp_id: str, camp_data: CampCreate, current_user: User = Depends(get_current_user)):
    camp = await db.camps.find_one({"id": camp_id})
    if not camp:
        raise HTTPException(status_code=404, detail="Camp not found")
    
    updated_data = camp_data.dict()
    updated_data["updated_at"] = datetime.utcnow()
    
    await db.camps.update_one({"id": camp_id}, {"$set": updated_data})
    updated_camp = await db.camps.find_one({"id": camp_id})
    return Camp(**updated_camp)

@api_router.delete("/camps/{camp_id}")
async def delete_camp(camp_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can delete camps")
    
    result = await db.camps.delete_one({"id": camp_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Camp not found")
    return {"message": "Camp deleted successfully"}

# Refugee Management Routes  
@api_router.post("/refugees", response_model=Refugee)
async def create_refugee(refugee_data: RefugeeCreate, current_user: User = Depends(get_current_user)):
    # Check if camp exists
    camp = await db.camps.find_one({"id": refugee_data.camp_id})
    if not camp:
        raise HTTPException(status_code=404, detail="Camp not found")
    
    new_refugee = Refugee(**refugee_data.dict())
    await db.refugees.insert_one(new_refugee.dict())
    
    # Update camp population
    await db.camps.update_one(
        {"id": refugee_data.camp_id}, 
        {"$inc": {"current_population": 1}}
    )
    
    return new_refugee

@api_router.get("/refugees", response_model=List[Refugee])
async def get_refugees(current_user: User = Depends(get_current_user)):
    refugees = await db.refugees.find().to_list(1000)
    return [Refugee(**refugee) for refugee in refugees]

@api_router.get("/refugees/search")
async def search_refugees(query: str, current_user: User = Depends(get_current_user)):
    refugees = await db.refugees.find({
        "$or": [
            {"first_name": {"$regex": query, "$options": "i"}},
            {"last_name": {"$regex": query, "$options": "i"}},
            {"id_number": {"$regex": query, "$options": "i"}}
        ]
    }).to_list(100)
    return [Refugee(**refugee) for refugee in refugees]

@api_router.get("/refugees/camp/{camp_id}", response_model=List[Refugee])
async def get_refugees_by_camp(camp_id: str, current_user: User = Depends(get_current_user)):
    refugees = await db.refugees.find({"camp_id": camp_id}).to_list(1000)
    return [Refugee(**refugee) for refugee in refugees]

# Family Management Routes
@api_router.post("/families", response_model=Family)
async def create_family(family_data: FamilyCreate, current_user: User = Depends(get_current_user)):
    new_family = Family(**family_data.dict())
    await db.families.insert_one(new_family.dict())
    return new_family

@api_router.get("/families", response_model=List[Family])
async def get_families(current_user: User = Depends(get_current_user)):
    families = await db.families.find().to_list(1000)
    return [Family(**family) for family in families]

# Dashboard & Statistics Routes
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    total_camps = await db.camps.count_documents({})
    total_refugees = await db.refugees.count_documents({})
    active_camps = await db.camps.count_documents({"status": "active"})
    total_families = await db.families.count_documents({})
    
    # Camp capacity utilization
    camps = await db.camps.find().to_list(1000)
    total_capacity = sum(camp.get("capacity", 0) for camp in camps)
    
    # Refugees by camp
    camp_populations = []
    for camp in camps:
        refugee_count = await db.refugees.count_documents({"camp_id": camp["id"]})
        camp_populations.append({
            "camp_name": camp["name"],
            "population": refugee_count
        })
    
    # Gender distribution
    male_count = await db.refugees.count_documents({"gender": "male"})
    female_count = await db.refugees.count_documents({"gender": "female"})
    
    return {
        "total_camps": total_camps,
        "total_refugees": total_refugees,
        "active_camps": active_camps,
        "total_families": total_families,
        "total_capacity": total_capacity,
        "camp_populations": camp_populations,
        "gender_distribution": {
            "male": male_count,
            "female": female_count
        }
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await create_admin_user()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)