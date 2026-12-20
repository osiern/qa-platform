import httpx
import pytest
from jsonschema import Draft202012Validator

from clients import settings
from clients.models import CartView, OrderView, ProductView, UserView

pytestmark = pytest.mark.api


@pytest.fixture(scope='module')
def schema():
    response = httpx.get(settings.BASE_URL + '/openapi.json')
    response.raise_for_status()
    return response.json()


@pytest.mark.smoke
def test_live_responses_match_openapi(schema, user, order, product):
    for path, response, contract in [
        ('/me', user.me(), UserView),
        ('/cart', user.cart(), CartView),
        ('/products/{pid}', user.product(product.id), ProductView),
        ('/orders/{oid}', user.order(order.id), OrderView),
    ]:
        assert response.status_code == 200
        operation = schema['paths']['/api' + path]['get']
        declared = operation['responses']['200']['content']['application/json']['schema']
        assert declared, path
        validator = Draft202012Validator({'components': schema['components'], **declared})
        validator.validate(response.json())
        contract.model_validate(response.json())


@pytest.mark.parametrize('model,contract', [
    ('Account', UserView), ('CatalogProduct', ProductView), ('Basket', CartView), ('Purchase', OrderView),
])
def test_required_response_fields_remain_compatible(schema, model, contract):
    published = schema['components']['schemas'][model]
    expected = contract.model_json_schema()
    assert set(expected['required']) <= set(published['required'])
    for name, field in expected['properties'].items():
        actual = published['properties'][name]
        assert actual['type'] == field['type'], name
        if 'enum' in field:
            assert set(actual.get('enum', [])) == set(field['enum'])


def test_checkout_request_compatibility(schema):
    operation = schema['paths']['/api/orders']['post']
    assert '201' in operation['responses']
    assert any(p['in'] == 'header' and p['name'].lower() == 'idempotency-key' and p['required']
               for p in operation['parameters'])
    body = operation['requestBody']['content']['application/json']['schema']
    validator = Draft202012Validator({'components': schema['components'], **body})
    for length in (5, 300):
        validator.validate({'address': 'А' * length})
