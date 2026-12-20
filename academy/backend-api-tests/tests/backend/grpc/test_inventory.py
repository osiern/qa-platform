"""Inventory gRPC contract, authorization and error behavior."""
from contextlib import closing

import allure
import grpc
import pytest

from clients.inventory import InventoryClient

pytestmark = [pytest.mark.grpc, allure.feature('gRPC inventory')]


@allure.title('OK: GetStock возвращает тот же остаток, что лежит в PostgreSQL')
def test_get_stock_matches_database(inventory, user, make_product, db):
    product = make_product(stock=7)

    reply = inventory.get_stock(product.id, token=user.token)

    assert (reply.product_id, reply.available) == (product.id, 7)
    assert reply.available == db.scalar('SELECT stock FROM products WHERE id=%s', (product.id,))


@allure.title('gRPC видит списание остатка после заказа через HTTP')
def test_stock_decreases_after_order(inventory, user, make_product):
    product = make_product(stock=5)
    user.put_cart(product.id, 2)
    user.create_order('Самара, Учебная улица, 10')

    assert inventory.get_stock(product.id, token=user.token).available == 3


@allure.title('Ошибки: код статуса — часть контракта, как HTTP-код')
@pytest.mark.parametrize(
    ('product_id', 'with_token', 'code'),
    [
        pytest.param(1, False, grpc.StatusCode.UNAUTHENTICATED, id='без токена'),
        pytest.param(0, True, grpc.StatusCode.INVALID_ARGUMENT, id='id = 0'),
        pytest.param(-5, True, grpc.StatusCode.INVALID_ARGUMENT, id='отрицательный id'),
        pytest.param(999999999, True, grpc.StatusCode.NOT_FOUND, id='нет товара'),
    ],
)
def test_error_codes(inventory, user, product_id, with_token, code):
    with pytest.raises(grpc.RpcError) as error:
        inventory.get_stock(product_id, token=user.token if with_token else None)

    assert error.value.code() == code


@allure.title('Сообщение ошибки передаётся в details')
def test_error_details(inventory, user):
    with pytest.raises(grpc.RpcError) as error:
        inventory.get_stock(0, token=user.token)

    assert error.value.details() == 'product_id должен быть положительным'


@allure.title('Протухший токен: после logout gRPC тоже отказывает — сессия общая в Redis')
def test_logout_invalidates_grpc(inventory, user, product):
    token = user.token
    user.logout()

    with pytest.raises(grpc.RpcError) as error:
        inventory.get_stock(product.id, token=token)

    assert error.value.code() == grpc.StatusCode.UNAUTHENTICATED


@pytest.mark.parametrize('wait,code', [
    (True, grpc.StatusCode.DEADLINE_EXCEEDED),
    (False, grpc.StatusCode.UNAVAILABLE),
])
def test_unavailable_inventory(wait, code):
    with closing(InventoryClient('127.0.0.1:1')) as client:
        with pytest.raises(grpc.RpcError) as error:
            client.get_stock(1, timeout=0.5, wait_for_ready=wait)
    assert error.value.code() == code


@pytest.mark.parametrize('header,scheme', [('x-auth', 'Bearer'), ('authorization', 'Basic')])
def test_invalid_metadata(inventory, user, product, header, scheme):
    from shop.proto import inventory_pb2

    request = inventory_pb2.StockRequest(product_id=product.id)
    with pytest.raises(grpc.RpcError) as error:
        inventory.stub.GetStock(request, metadata=[(header, f'{scheme} {user.token}')], timeout=5)
    assert error.value.code() == grpc.StatusCode.UNAUTHENTICATED


def test_inactive_product_hidden_in_both_protocols(inventory, user, product, db):
    db.execute('UPDATE products SET active=false WHERE id=%s', (product.id,))
    assert user.product(product.id).status_code == 404
    with pytest.raises(grpc.RpcError) as error:
        inventory.get_stock(product.id, token=user.token)
    assert error.value.code() == grpc.StatusCode.NOT_FOUND


def test_inventory_wire_contract():
    from shop.proto import inventory_pb2
    from google.protobuf.descriptor import FieldDescriptor

    method = inventory_pb2.DESCRIPTOR.services_by_name['Inventory'].methods_by_name['GetStock']
    assert method.full_name == 'inventory.Inventory.GetStock'
    assert not method.client_streaming and not method.server_streaming
    assert method.input_type.fields_by_number[1].type == FieldDescriptor.TYPE_INT64
    assert method.output_type.fields_by_number[1].type == FieldDescriptor.TYPE_INT64
    assert method.output_type.fields_by_number[2].type == FieldDescriptor.TYPE_INT32
