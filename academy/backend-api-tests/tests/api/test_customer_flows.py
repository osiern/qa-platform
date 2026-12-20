from uuid import uuid4

import pytest

from clients.models import CartView, ProductView, UserView

pytestmark = pytest.mark.api


@pytest.mark.smoke
def test_cart_crud(user, product, cache):
    assert user.cart().json() == {'items': [], 'total': 0}
    for quantity in (1, 3):
        response = user.put_cart(product.id, quantity)
        assert response.status_code == 200
        cart = CartView.model_validate(user.cart().json())
        assert [(line.product_id, line.quantity) for line in cart.items] == [(product.id, quantity)]
        assert cart.total == quantity * product.price

    assert user.remove_from_cart(product.id).status_code == 204
    assert user.cart().json() == {'items': [], 'total': 0}
    assert not cache.exists(f'cart:{user.user.id}')


def test_favorites_shared_between_devices(user, api, password, product, cache):
    assert api.login(user.user.email, password).status_code == 200
    assert user.add_favorite(product.id).status_code == 204
    assert api.favorites().json() == [product.id]
    assert api.remove_favorite(product.id).status_code == 204
    assert user.favorites().json() == []
    assert not cache.exists(f'favorites:{user.user.id}')
    assert api.logout().status_code == 204
    assert user.me().status_code == 200


@pytest.mark.parametrize('name', ['Я', 'А' * 100, '  Иван  '], ids=['min', 'max', 'trim'])
def test_profile_update(user, name):
    assert user.update_profile(name).status_code == 200
    assert UserView.model_validate(user.me().json()).name == name.strip()


@pytest.mark.parametrize('name', ['', '   ', 'А' * 101], ids=['empty', 'blank', 'overflow'])
def test_invalid_profile_not_saved(user, name):
    assert user.request('PATCH', '/me', body={'name': name}).status_code == 422
    assert user.me().json()['name'] == user.user.name


@pytest.mark.parametrize('length,status', [(4, 422), (5, 201), (300, 201), (301, 422)])
def test_address_limits(user, product, length, status):
    assert user.put_cart(product.id, 1).status_code == 200
    response = user.request('POST', '/orders', body={'address': 'А' * length},
                            headers={'Idempotency-Key': uuid4().hex})
    assert response.status_code == status
    assert len(user.orders().json()) == int(status == 201)


@pytest.mark.parametrize('params', [{'limit': 0}, {'limit': 101}, {'offset': -1}])
def test_bad_page(api, params):
    assert api.products(**params).status_code == 422


def test_catalog_filtered_pages(api, make_product):
    prefix = uuid4().hex
    products = [make_product(name=f'{prefix} {i}', price=price, category='audio')
                for i, price in enumerate([300, 100, 100, 200])]
    make_product(name=prefix, category='screens', price=50)
    make_product(category='audio', price=50)
    pages = []
    for offset in (0, 2, 4):
        response = api.products(q=prefix, category='audio', sort='price_asc', offset=offset, limit=2)
        assert response.status_code == 200
        pages.append([ProductView.model_validate(item).id for item in response.json()])
    assert pages == [[products[1].id, products[2].id], [products[3].id, products[0].id], []]


@pytest.mark.smoke
@pytest.mark.parametrize('role,status', [('guest', 401), ('customer', 403), ('admin', 201)])
def test_catalog_permissions(api, user, admin, db, cleanup, role, status):
    client = {'guest': api, 'customer': user, 'admin': admin}[role]
    response = client.create_product(name=uuid4().hex, category='audio', price=500, stock=1)
    if response.status_code == 201:
        cleanup[1].callback(db.execute, 'DELETE FROM products WHERE id=%s', (response.json()['id'],))
    assert response.status_code == status
