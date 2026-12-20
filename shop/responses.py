from typing import Literal

from pydantic import BaseModel


class Account(BaseModel):
    id: int
    email: str
    name: str
    role: Literal['customer', 'admin']


class SessionInfo(BaseModel):
    token: str
    user: Account
    expires_in: int


class CatalogProduct(BaseModel):
    id: int
    name: str
    category: Literal['accessories', 'screens', 'computers', 'audio']
    price: int
    stock: int
    description: str
    active: bool


class OrderLine(BaseModel):
    product_id: int
    quantity: int
    price: int


class CartLine(OrderLine):
    name: str


class Basket(BaseModel):
    items: list[CartLine]
    total: int


class Purchase(BaseModel):
    id: int
    status: Literal['new', 'payment_pending', 'paid', 'cancelled']
    total: int
    address: str
    coupon: str
    items: list[OrderLine]


class Payment(BaseModel):
    id: int
    status: Literal['payment_pending', 'paid']
