"""Cross-service integration: an order flows through HTTP → PostgreSQL → Redis → gRPC → Kafka → worker.

Это ответ на вопрос «как проверить, что система работает под капотом, а не только экран».
"""
import allure
import pytest

from clients.models import OrderView
from clients.wait import wait_status

pytestmark = [pytest.mark.e2e, allure.feature('Order flow across services')]


@allure.title('Заказ и оплата через все слои системы')
@pytest.mark.smoke
def test_order_through_all_layers(user, make_product, db, cache, inventory, payments):
    product = make_product(price=150000, stock=5)
    user_id = user.user.id

    with allure.step('HTTP: положить 2 шт. в корзину'):
        assert user.put_cart(product.id, 2).status_code == 200

    with allure.step('Redis: корзина лежит в hash cart:{user_id}'):
        assert cache.hgetall(f'cart:{user_id}') == {str(product.id): '2'}

    with allure.step('HTTP: оформить заказ'):
        response = user.create_order('Самара, Учебная улица, 10')
        assert response.status_code == 201
        order = OrderView.model_validate(response.json())

    with allure.step('PostgreSQL: заказ и позиция записаны, остаток списан'):
        assert db.scalar('SELECT total FROM orders WHERE id=%s', (order.id,)) == 300000
        assert db.all('SELECT product_id, quantity FROM order_items WHERE order_id=%s', (order.id,)) == [
            {'product_id': product.id, 'quantity': 2}]
        assert db.scalar('SELECT stock FROM products WHERE id=%s', (product.id,)) == 3

    with allure.step('Redis: корзина удалена после заказа'):
        assert not cache.exists(f'cart:{user_id}')

    with allure.step('gRPC: Inventory видит тот же остаток'):
        assert inventory.get_stock(product.id, token=user.token).available == 3

    with allure.step('HTTP: оплатить — 202, обработка асинхронная'):
        assert user.pay(order.id).status_code == 202

    with allure.step('Kafka: в топике событие с суммой заказа'):
        record = payments.wait_for(order.id)
        assert record.value['amount'] == 300000

    with allure.step('Worker: заказ стал paid'):
        wait_status(user, order.id, 'paid')

    with allure.step('PostgreSQL: событие оплаты сохранено ровно один раз'):
        row = db.one('SELECT event_id, amount FROM payment_events WHERE order_id=%s', (order.id,))
        assert row == {'event_id': record.value['event_id'], 'amount': 300000}


@allure.title('Повторная отмена полностью возвращает остаток без события оплаты')
def test_cancel_restores_stock(user, product, inventory, db):
    assert user.put_cart(product.id, 3).status_code == 200
    order = OrderView.model_validate(user.create_order('Дом 5').json())
    assert inventory.get_stock(product.id, user.token).available == product.stock - 3
    for _ in range(2):
        response = user.cancel(order.id)
        assert response.status_code == 200
        assert response.json()['status'] == 'cancelled'
    assert inventory.get_stock(product.id, user.token).available == product.stock
    assert user.pay(order.id).status_code == 409
    assert db.scalar('SELECT COUNT(*) FROM outbox WHERE order_id=%s', (order.id,)) == 0


@allure.title('Скидка на всю корзину, повторная оплата и единственное списание')
def test_discounted_payment_retry(user, make_product, payments, db, inventory):
    product = make_product(price=123401, stock=3)
    assert user.put_cart(product.id, 3).status_code == 200
    assert user.create_order('Дом 5', coupon='INVALID').status_code == 400
    assert user.cart().json()['total'] == 370203
    order = OrderView.model_validate(user.create_order('Дом 5', coupon='SAVE10').json())
    assert order.total == 333182
    assert user.pay(order.id).status_code == 202
    event = payments.wait_for(order.id)
    assert event.value['amount'] == order.total
    payments.wait_committed(event)
    assert user.pay(order.id).json() == {'id': order.id, 'status': 'paid'}
    assert db.scalar('SELECT COUNT(*) FROM outbox WHERE order_id=%s', (order.id,)) == 1
    assert db.all('SELECT event_id, amount FROM payment_events WHERE order_id=%s', (order.id,)) == [
        {'event_id': event.value['event_id'], 'amount': order.total}]
    assert inventory.get_stock(product.id, user.token).available == 0
