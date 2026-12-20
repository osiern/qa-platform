import json
import uuid

import allure
import httpx
from pydantic import BaseModel

from clients.models import CartUpdate, Checkout, Credentials, LoginView, ProductCreate, ProfileUpdate, UserView


class Transport:
    def __init__(self, base_url: str, token: str | None = None):
        self.http = httpx.Client(base_url=base_url + '/api', timeout=10)
        self.token = token
        self.user: UserView | None = None

    def close(self) -> None:
        self.http.close()

    def request(self, method: str, path: str, *, body=None, params=None, headers=None) -> httpx.Response:
        auth = {'Authorization': f'Bearer {self.token}'} if self.token else {}
        data = body.model_dump() if isinstance(body, BaseModel) else body
        with allure.step(f'{method} {path}'):
            response = self.http.request(method, path, json=data, params=params,
                                         headers={**auth, **(headers or {})})
            summary = {'status': response.status_code, 'bytes': len(response.content)}
            allure.attach(json.dumps(summary), name='HTTP', attachment_type=allure.attachment_type.JSON)
            return response


class AuthClient(Transport):
    def register(self, email: str, password: str) -> httpx.Response:
        return self.request('POST', '/users', body=Credentials(email=email, password=password))

    def login(self, email: str, password: str) -> httpx.Response:
        response = self.request('POST', '/login', body=Credentials(email=email, password=password))
        if response.status_code == 200:
            session = LoginView.model_validate(response.json())
            self.token, self.user = session.token, session.user
        return response

    def logout(self) -> httpx.Response:
        return self.request('POST', '/logout')

    def me(self) -> httpx.Response:
        return self.request('GET', '/me')

    def update_profile(self, name: str) -> httpx.Response:
        return self.request('PATCH', '/me', body=ProfileUpdate(name=name))


class CatalogClient(Transport):
    def products(self, **params) -> httpx.Response:
        return self.request('GET', '/products', params=params)

    def product(self, product_id: int) -> httpx.Response:
        return self.request('GET', f'/products/{product_id}')

    def create_product(self, **body) -> httpx.Response:
        return self.request('POST', '/admin/products', body=ProductCreate(**body))

    def add_favorite(self, product_id: int) -> httpx.Response:
        return self.request('PUT', f'/favorites/{product_id}')

    def remove_favorite(self, product_id: int) -> httpx.Response:
        return self.request('DELETE', f'/favorites/{product_id}')

    def favorites(self) -> httpx.Response:
        return self.request('GET', '/favorites')


class CartClient(Transport):
    def cart(self) -> httpx.Response:
        return self.request('GET', '/cart')

    def put_cart(self, product_id: int, quantity: int) -> httpx.Response:
        return self.request('PUT', '/cart', body=CartUpdate(product_id=product_id, quantity=quantity))

    def remove_from_cart(self, product_id: int) -> httpx.Response:
        return self.request('DELETE', f'/cart/{product_id}')


class OrdersClient(Transport):
    def create_order(self, address: str, coupon: str = '', key: str | None = None) -> httpx.Response:
        return self.request('POST', '/orders', body=Checkout(address=address, coupon=coupon),
                            headers={'Idempotency-Key': uuid.uuid4().hex if key is None else key})

    def orders(self) -> httpx.Response:
        return self.request('GET', '/orders')

    def order(self, order_id: int) -> httpx.Response:
        return self.request('GET', f'/orders/{order_id}')

    def pay(self, order_id: int) -> httpx.Response:
        return self.request('POST', f'/orders/{order_id}/pay')

    def cancel(self, order_id: int) -> httpx.Response:
        return self.request('POST', f'/orders/{order_id}/cancel')


class ShopApi(AuthClient, CatalogClient, CartClient, OrdersClient):
    """Единая сессия покупателя для всех операций магазина."""
