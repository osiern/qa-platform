from contextlib import ExitStack
import uuid

import pytest

from clients import settings
from clients.api import ShopApi
from clients.cache import Cache
from clients.compose import Compose
from clients.db import Db
from clients.events import PaymentTopic
from clients.inventory import InventoryClient
from clients.models import ProductView, OrderView

PASSWORD = 'Study-password-123'


@pytest.fixture(scope='session')
def db():
    client = Db(settings.DATABASE_URL)
    yield client
    client.close()


@pytest.fixture(scope='session')
def cache():
    client = Cache(settings.REDIS_URL)
    yield client
    client.close()


@pytest.fixture(scope='session')
def inventory():
    client = InventoryClient(settings.GRPC_TARGET)
    yield client
    client.close()


@pytest.fixture(scope='session')
def compose():
    return Compose()


@pytest.fixture
def api():
    """Анонимный клиент: без токена."""
    client = ShopApi(settings.BASE_URL)
    yield client
    client.close()


@pytest.fixture(scope='session')
def admin():
    client = ShopApi(settings.BASE_URL)
    try:
        assert client.login(settings.ADMIN_EMAIL, settings.ADMIN_PASSWORD).status_code == 200
        yield client
        client.logout()
    finally:
        client.close()


@pytest.fixture
def new_email():
    return f'stack-{uuid.uuid4().hex}@example.test'


@pytest.fixture
def password():
    return PASSWORD


@pytest.fixture
def cleanup():
    with ExitStack() as products, ExitStack() as users:
        yield users, products


@pytest.fixture
def make_user(db, cache, cleanup, password):
    users, _ = cleanup

    def factory() -> ShopApi:
        email = f'stack-{uuid.uuid4().hex}@example.test'
        client = ShopApi(settings.BASE_URL)
        users.callback(client.close)
        created = client.register(email, password)
        assert created.status_code == 201
        user_id = created.json()['id']
        users.callback(db.execute, 'DELETE FROM users WHERE id=%s AND email=%s', (user_id, email))
        users.callback(cache.delete_user_data, user_id)
        assert client.login(email, password).status_code == 200
        return client

    return factory


@pytest.fixture
def user(make_user) -> ShopApi:
    return make_user()


@pytest.fixture
def make_product(admin, db, cleanup):
    _, products = cleanup

    def factory(**overrides) -> ProductView:
        body = {'name': f'Учебный товар {uuid.uuid4().hex[:8]}', 'category': 'accessories',
                'price': 123400, 'stock': 10, 'description': 'Товар одного теста', **overrides}
        response = admin.create_product(**body)
        assert response.status_code == 201
        data = response.json()
        products.callback(db.execute, 'DELETE FROM products WHERE id=%s', (data['id'],))
        return ProductView.model_validate(data)

    return factory


@pytest.fixture
def product(make_product):
    return make_product()


@pytest.fixture
def order(user, product):
    """Заказ в статусе new на одну единицу товара."""
    assert user.put_cart(product.id, 1).status_code == 200
    response = user.create_order('Самара, Учебная улица, 10')
    assert response.status_code == 201, response.text
    return OrderView.model_validate(response.json())


@pytest.fixture
def payments():
    topic = PaymentTopic(settings.KAFKA_BOOTSTRAP, settings.PAYMENT_TOPIC)
    try:
        topic.move_to_end()
        yield topic
    finally:
        topic.close()


@pytest.hookimpl(tryfirst=True)
def pytest_collection_modifyitems(items):
    for item in items:
        item.add_marker(pytest.mark.regression)


@pytest.hookimpl(tryfirst=True)
def pytest_configure(config):
    if hasattr(config, 'workerinput'):
        config.option.clean_alluredir = False
