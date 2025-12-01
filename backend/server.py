from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

# User Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    full_name: str
    hashed_password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    full_name: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

# Category Model
class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    nombre: str

# Product Model
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sku: str
    nombre: str
    categoria_id: str
    categoria_nombre: str
    precio_venta: float
    costo: float
    stock_actual: int
    stock_minimo: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    sku: str
    nombre: str
    categoria_id: str
    precio_venta: float
    costo: float
    stock_actual: int
    stock_minimo: int

# Customer Model
class Customer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombres: str
    apellidos: str
    cedula: str
    correo: EmailStr
    telefono: str
    calle: str
    sector: str
    apt_casa: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerCreate(BaseModel):
    nombres: str
    apellidos: str
    cedula: str
    correo: EmailStr
    telefono: str
    calle: str
    sector: str
    apt_casa: str

# Supplier Model
class Supplier(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    correo: EmailStr
    telefono: str
    direccion: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SupplierCreate(BaseModel):
    nombre: str
    correo: EmailStr
    telefono: str
    direccion: str

# Invoice Models


class PaymentDetails(BaseModel):
    metodo: str  # Efectivo, Transferencia, Tarjeta
    # Para transferencia
    banco: Optional[str] = None
    numero_referencia: Optional[str] = None
    # Para tarjeta
    tipo_tarjeta: Optional[str] = None  # Visa, Mastercard
    ultimos_4_digitos: Optional[str] = None
    nombre_titular: Optional[str] = None


class InvoiceItem(BaseModel):
    producto_id: str
    producto_nombre: str
    cantidad: int
    precio: float
    subtotal: float

class Invoice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    numero_factura: str
    cliente_id: str
    cliente_nombre: str
    cliente_correo: str
    cliente_telefono: str
    cliente_direccion: str
    items: List[InvoiceItem]
    subtotal: float
    itbis: float  # 18%
    total: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    usuario: str

class InvoiceCreate(BaseModel):
    cliente_id: str
    items: List[dict]  # {producto_id, cantidad}
    usuario: str

class InvoiceUpdatePayment(BaseModel):
    pago: dict
    estado_pago: str

# Purchase Order Models
# Purchase Order Models
class PurchaseOrderItem(BaseModel):
    producto_id: str
    producto_nombre: str
    sku: str
    cantidad: int
    precio: float
    subtotal: float

class PurchaseOrder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    numero_orden: str
    proveedor_id: str
    proveedor_nombre: str
    proveedor_correo: str
    proveedor_telefono: str
    proveedor_direccion: str
    items: List[PurchaseOrderItem]
    subtotal: float
    itbis: float
    total: float
    estado: str = "Pendiente"  # Pendiente, Aceptada, Rechazada, Recibida
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: Optional[datetime] = None
    usuario: str

class PurchaseOrderCreate(BaseModel):
    proveedor_id: str
    items: List[dict]  # {producto_id, cantidad, precio}
    usuario: str

class PurchaseOrderUpdateStatus(BaseModel):
    estado: str  # Aceptada, Rechazada, Recibida

# ============= AUTH HELPERS =============

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============= AUTH ROUTES =============

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    existing_email = await db.users.find_one({"email": user_data.email})
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user_data.model_dump()
    password = user_dict.pop('password')
    user_obj = User(**user_dict, hashed_password=get_password_hash(password))
    
    doc = user_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.username})
    return Token(
        access_token=access_token,
        token_type="bearer",
        user={"username": user_obj.username, "email": user_obj.email, "full_name": user_obj.full_name}
    )

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"username": credentials.username})
    if not user or not verify_password(credentials.password, user['hashed_password']):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    access_token = create_access_token(data={"sub": user['username']})
    return Token(
        access_token=access_token,
        token_type="bearer",
        user={"username": user['username'], "email": user['email'], "full_name": user['full_name']}
    )

# ============= CATEGORY ROUTES =============

@api_router.post("/categories", response_model=Category)
async def create_category(category: CategoryCreate, username: str = Depends(get_current_user)):
    cat_obj = Category(**category.model_dump())
    doc = cat_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.categories.insert_one(doc)
    return cat_obj

@api_router.get("/categories", response_model=List[Category])
async def get_categories(username: str = Depends(get_current_user)):
    categories = await db.categories.find({}, {"_id": 0}).to_list(1000)
    for cat in categories:
        if isinstance(cat['created_at'], str):
            cat['created_at'] = datetime.fromisoformat(cat['created_at'])
    return categories

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, username: str = Depends(get_current_user)):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted"}

# ============= PRODUCT ROUTES =============

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate, username: str = Depends(get_current_user)):
    # Get category name
    category = await db.categories.find_one({"id": product.categoria_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    prod_dict = product.model_dump()
    prod_obj = Product(**prod_dict, categoria_nombre=category['nombre'])
    
    doc = prod_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.products.insert_one(doc)
    return prod_obj

@api_router.get("/products", response_model=List[Product])
async def get_products(username: str = Depends(get_current_user)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    for prod in products:
        if isinstance(prod['created_at'], str):
            prod['created_at'] = datetime.fromisoformat(prod['created_at'])
    return products

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: ProductCreate, username: str = Depends(get_current_user)):
    category = await db.categories.find_one({"id": product.categoria_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    update_data = product.model_dump()
    update_data['categoria_nombre'] = category['nombre']
    
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    updated_product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if isinstance(updated_product['created_at'], str):
        updated_product['created_at'] = datetime.fromisoformat(updated_product['created_at'])
    return Product(**updated_product)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, username: str = Depends(get_current_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}

# ============= CUSTOMER ROUTES =============

@api_router.post("/customers", response_model=Customer)
async def create_customer(customer: CustomerCreate, username: str = Depends(get_current_user)):
    cust_obj = Customer(**customer.model_dump())
    doc = cust_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.customers.insert_one(doc)
    return cust_obj

@api_router.get("/customers", response_model=List[Customer])
async def get_customers(username: str = Depends(get_current_user)):
    customers = await db.customers.find({}, {"_id": 0}).to_list(1000)
    for cust in customers:
        if isinstance(cust['created_at'], str):
            cust['created_at'] = datetime.fromisoformat(cust['created_at'])
    return customers

@api_router.put("/customers/{customer_id}", response_model=Customer)
async def update_customer(customer_id: str, customer: CustomerCreate, username: str = Depends(get_current_user)):
    result = await db.customers.update_one({"id": customer_id}, {"$set": customer.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Customer not found")
    updated = await db.customers.find_one({"id": customer_id}, {"_id": 0})
    if isinstance(updated['created_at'], str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return Customer(**updated)

@api_router.delete("/customers/{customer_id}")
async def delete_customer(customer_id: str, username: str = Depends(get_current_user)):
    result = await db.customers.delete_one({"id": customer_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Customer not found")
    return {"message": "Customer deleted"}

# ============= SUPPLIER ROUTES =============

@api_router.post("/suppliers", response_model=Supplier)
async def create_supplier(supplier: SupplierCreate, username: str = Depends(get_current_user)):
    supp_obj = Supplier(**supplier.model_dump())
    doc = supp_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.suppliers.insert_one(doc)
    return supp_obj

@api_router.get("/suppliers", response_model=List[Supplier])
async def get_suppliers(username: str = Depends(get_current_user)):
    suppliers = await db.suppliers.find({}, {"_id": 0}).to_list(1000)
    for supp in suppliers:
        if isinstance(supp['created_at'], str):
            supp['created_at'] = datetime.fromisoformat(supp['created_at'])
    return suppliers

@api_router.delete("/suppliers/{supplier_id}")
async def delete_supplier(supplier_id: str, username: str = Depends(get_current_user)):
    result = await db.suppliers.delete_one({"id": supplier_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return {"message": "Supplier deleted"}

# ============= INVOICE ROUTES =============

@api_router.post("/invoices", response_model=Invoice)
async def create_invoice(invoice_data: InvoiceCreate, username: str = Depends(get_current_user)):
    # Get customer
    customer = await db.customers.find_one({"id": invoice_data.cliente_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Build invoice items and calculate totals
    items = []
    subtotal = 0
    
    for item in invoice_data.items:
        product = await db.products.find_one({"id": item['producto_id']})
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item['producto_id']} not found")
        
        # Check stock
        if product['stock_actual'] < item['cantidad']:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product['nombre']}")
        
        item_subtotal = product['precio_venta'] * item['cantidad']
        items.append(InvoiceItem(
            producto_id=product['id'],
            producto_nombre=product['nombre'],
            cantidad=item['cantidad'],
            precio=product['precio_venta'],
            subtotal=item_subtotal
        ))
        subtotal += item_subtotal
        
        # Update stock
        new_stock = product['stock_actual'] - item['cantidad']
        await db.products.update_one({"id": product['id']}, {"$set": {"stock_actual": new_stock}})
    
    # Calculate ITBIS (18%) and total
    itbis = subtotal * 0.18
    total = subtotal + itbis
    
    # Generate invoice number
    count = await db.invoices.count_documents({})
    numero_factura = f"FAC-{count + 1:06d}"
    
    # Create invoice
    invoice_obj = Invoice(
    numero_factura=numero_factura,
    cliente_id=customer['id'],
    cliente_nombre=f"{customer['nombres']} {customer['apellidos']}",
    cliente_correo=customer['correo'],
    cliente_telefono=customer['telefono'],
    cliente_direccion=f"{customer['calle']}, {customer['sector']}, {customer['apt_casa']}",
    items=[item.model_dump() for item in items],
    subtotal=subtotal,
    itbis=itbis,
    total=total,
    usuario=invoice_data.usuario
)

    doc = invoice_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.invoices.insert_one(doc)
    return invoice_obj


@api_router.get("/invoices", response_model=List[Invoice])
async def get_invoices(username: str = Depends(get_current_user)):
    invoices = await db.invoices.find({}, {"_id": 0}).to_list(1000)
    for inv in invoices:
        if isinstance(inv['created_at'], str):
            inv['created_at'] = datetime.fromisoformat(inv['created_at'])
    return invoices


@api_router.get("/invoices/{invoice_id}", response_model=Invoice)
async def get_invoice(invoice_id: str, username: str = Depends(get_current_user)):
    invoice = await db.invoices.find_one({"id": invoice_id}, {"_id": 0})
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    if isinstance(invoice['created_at'], str):
        invoice['created_at'] = datetime.fromisoformat(invoice['created_at'])
    return Invoice(**invoice)


# ============= PURCHASE ORDER ROUTES =============

@api_router.post("/purchase-orders", response_model=PurchaseOrder)
async def create_purchase_order(order_data: PurchaseOrderCreate, username: str = Depends(get_current_user)):
    # Get supplier
    supplier = await db.suppliers.find_one({"id": order_data.proveedor_id})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    # Build order items (NO agregamos stock hasta que sea Recibida)
    items = []
    subtotal = 0
    
    for item in order_data.items:
        product = await db.products.find_one({"id": item['producto_id']})
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item['producto_id']} not found")
        
        item_subtotal = item['precio'] * item['cantidad']
        items.append(PurchaseOrderItem(
            producto_id=product['id'],
            producto_nombre=product['nombre'],
            sku=product['sku'],
            cantidad=item['cantidad'],
            precio=item['precio'],
            subtotal=item_subtotal
        ))
        subtotal += item_subtotal
    
    # Calculate ITBIS and total
    itbis = subtotal * 0.18
    total = subtotal + itbis
    
    # Generate order number
    count = await db.purchase_orders.count_documents({})
    numero_orden = f"PO-{count + 1:06d}"
    
    # Create order (estado inicial: Pendiente, NO se agrega stock)
    order_obj = PurchaseOrder(
        numero_orden=numero_orden,
        proveedor_id=supplier['id'],
        proveedor_nombre=supplier['nombre'],
        proveedor_correo=supplier['correo'],
        proveedor_telefono=supplier['telefono'],
        proveedor_direccion=supplier['direccion'],
        items=[item.model_dump() for item in items],
        subtotal=subtotal,
        itbis=itbis,
        total=total,
        estado="Pendiente",
        updated_at=None,
        usuario=order_data.usuario
    )
    
    doc = order_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.purchase_orders.insert_one(doc)
    return order_obj

@api_router.put("/purchase-orders/{order_id}/status")
async def update_purchase_order_status(
    order_id: str, 
    status_update: PurchaseOrderUpdateStatus,
    username: str = Depends(get_current_user)
):
    order = await db.purchase_orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    old_status = order['estado']
    new_status = status_update.estado
    
    # Validar transiciones de estado válidas
    valid_transitions = {
        "Pendiente": ["Aceptada", "Rechazada"],
        "Aceptada": ["Recibida", "Rechazada"],
        "Rechazada": [],  # No se puede cambiar desde rechazada
        "Recibida": []  # No se puede cambiar desde recibida
    }
    
    if new_status not in valid_transitions.get(old_status, []):
        raise HTTPException(
            status_code=400, 
            detail=f"No se puede cambiar de '{old_status}' a '{new_status}'"
        )
    
    # Solo agregamos stock cuando la orden es marcada como "Recibida"
    if new_status == "Recibida" and old_status != "Recibida":
        for item in order['items']:
            product = await db.products.find_one({"id": item['producto_id']})
            if product:
                new_stock = product['stock_actual'] + item['cantidad']
                await db.products.update_one(
                    {"id": item['producto_id']},
                    {"$set": {"stock_actual": new_stock}}
                )
    
    # Update order status and timestamp
    result = await db.purchase_orders.update_one(
        {"id": order_id},
        {"$set": {
            "estado": new_status,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    updated = await db.purchase_orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(updated['created_at'], str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    if updated.get('updated_at') and isinstance(updated['updated_at'], str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'])
    return PurchaseOrder(**updated)

@api_router.get("/purchase-orders/pending/list", response_model=List[PurchaseOrder])
async def get_pending_purchase_orders(username: str = Depends(get_current_user)):
    orders = await db.purchase_orders.find({"estado": "Pendiente"}, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if order.get('updated_at') and isinstance(order['updated_at'], str):
            order['updated_at'] = datetime.fromisoformat(order['updated_at'])
    return orders

@api_router.get("/purchase-orders", response_model=List[PurchaseOrder])
async def get_purchase_orders(username: str = Depends(get_current_user)):
    orders = await db.purchase_orders.find({}, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders


# ============= REPORTS =============

@api_router.get("/reports/inventory")
async def get_inventory_report(username: str = Depends(get_current_user)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    return {
        "total_products": len(products),
        "low_stock_products": [p for p in products if p['stock_actual'] <= p['stock_minimo']],
        "products": products
    }

@api_router.get("/reports/accounts-receivable")
async def get_accounts_receivable(username: str = Depends(get_current_user)):
    invoices = await db.invoices.find({}, {"_id": 0}).to_list(1000)
    return {
        "total_invoices": len(invoices),
        "total_receivable": sum(inv['total'] for inv in invoices),
        "invoices": invoices
    }

@api_router.get("/reports/dashboard")
async def get_dashboard_stats(username: str = Depends(get_current_user)):
    products_count = await db.products.count_documents({})
    customers_count = await db.customers.count_documents({})
    invoices_count = await db.invoices.count_documents({})
    suppliers_count = await db.suppliers.count_documents({})
    
    # Get low stock products
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    low_stock = [p for p in products if p['stock_actual'] <= p['stock_minimo']]
    
    # Get recent invoices
    invoices = await db.invoices.find({}, {"_id": 0}).sort([("created_at", -1)]).limit(5).to_list(5)
    total_sales = sum(inv['total'] for inv in invoices)
    
    return {
        "products_count": products_count,
        "customers_count": customers_count,
        "invoices_count": invoices_count,
        "suppliers_count": suppliers_count,
        "low_stock_count": len(low_stock),
        "total_sales": total_sales,
        "recent_invoices": invoices[:5]
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()