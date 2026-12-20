"""Kafka outbox, payment event and worker integration."""
from contextlib import closing
from uuid import uuid4

import allure
import pytest
from kafka.admin import KafkaAdminClient, NewTopic

from clients import settings
from clients.events import PaymentTopic
from clients.wait import until, wait_status

pytestmark = [pytest.mark.kafka, allure.feature('Kafka payments')]


@allure.title('Оплата: API сразу отвечает 202 и payment_pending, а не paid')
def test_pay_is_accepted_not_completed(user, order):
    response = user.pay(order.id)

    assert response.status_code == 202
    assert response.json()['status'] == 'payment_pending'


@allure.title('Outbox: событие записано в БД в той же транзакции, что и смена статуса')
def test_outbox_row_created(user, order, db):
    assert user.pay(order.id).status_code == 202

    row = db.one('SELECT payload FROM outbox WHERE order_id=%s', (order.id,))

    assert row['payload']['order_id'] == order.id
    assert row['payload']['amount'] == order.total


@allure.title('Топик: worker публикует событие с ключом = id заказа')
def test_event_in_topic(user, order, payments):
    assert user.pay(order.id).status_code == 202

    record = payments.wait_for(order.id)

    assert record.key == str(order.id)
    assert set(record.value) == {'event_id', 'order_id', 'amount'}
    assert record.value['amount'] == order.total


@allure.title('Consumer: событие обработано, заказ paid, есть запись payment_events')
def test_event_is_consumed(user, order, db):
    assert user.pay(order.id).status_code == 202

    wait_status(user, order.id, 'paid')

    assert db.scalar('SELECT COUNT(*) FROM payment_events WHERE order_id=%s', (order.id,)) == 1
    assert db.scalar('SELECT published FROM outbox WHERE order_id=%s', (order.id,)) is True


@allure.title('Повторная оплата не создаёт второе событие')
def test_second_pay_is_noop(user, order, db):
    assert user.pay(order.id).status_code == 202
    assert user.pay(order.id).status_code == 202

    assert db.scalar('SELECT COUNT(*) FROM outbox WHERE order_id=%s', (order.id,)) == 1


@allure.title('At-least-once: дубль события не меняет заказ дважды')
def test_duplicate_event_is_ignored(user, order, payments, db):
    assert user.pay(order.id).status_code == 202
    original = payments.wait_for(order.id)
    wait_status(user, order.id, 'paid')
    payments.move_to_end()

    sent = payments.publish(original.value, key=original.key)
    duplicate = payments.wait_for(order.id)
    assert (duplicate.partition, duplicate.offset) == (sent.partition, sent.offset)
    payments.wait_committed(duplicate)

    assert db.scalar('SELECT COUNT(*) FROM payment_events WHERE order_id=%s', (order.id,)) == 1
    assert user.order(order.id).json()['status'] == 'paid'


@allure.title('Отменённый заказ нельзя оплатить: 409, событие не создаётся')
def test_cancelled_order_cannot_be_paid(user, order, db):
    user.cancel(order.id)

    response = user.pay(order.id)

    assert response.status_code == 409
    assert db.scalar('SELECT COUNT(*) FROM outbox WHERE order_id=%s', (order.id,)) == 0


@allure.title('Оплаченный заказ нельзя отменить: 409')
def test_paid_order_cannot_be_cancelled(user, order):
    assert user.pay(order.id).status_code == 202
    wait_status(user, order.id, 'paid')

    assert user.cancel(order.id).status_code == 409


def test_read_multiple_partitions():
    name = f'qa.test.payments.{uuid4().hex}'
    with closing(KafkaAdminClient(bootstrap_servers=settings.KAFKA_BOOTSTRAP)) as admin:
        admin.create_topics([NewTopic(name, num_partitions=2, replication_factor=1)])
        try:
            with closing(PaymentTopic(settings.KAFKA_BOOTSTRAP, name)) as topic:
                topic.move_to_end()
                for partition in (1, 0):
                    payload = {'order_id': partition + 1, 'event_id': uuid4().hex, 'amount': 100}
                    topic.publish(payload, key=str(partition + 1), partition=partition)
                    record = topic.wait_for(partition + 1)
                    assert (record.partition, record.value) == (partition, payload)
        finally:
            admin.delete_topics([name])


@allure.title('Worker завершает обработку отложенного дубля после снятия блокировки заказа')
def test_delayed_redelivery(user, order, payments, db):
    assert user.pay(order.id).status_code == 202
    original = payments.wait_for(order.id)
    payments.wait_committed(original)
    with db.transaction() as lock:
        lock.execute('SELECT id FROM orders WHERE id=%s FOR UPDATE', (order.id,))
        payments.publish(original.value, key=original.key)
        delayed = payments.wait_for(order.id)
        assert delayed.offset > original.offset
        holder = lock.execute('SELECT pg_backend_pid() AS pid').fetchone()['pid']
        until(lambda: db.scalar(
            'SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE %s = ANY(pg_blocking_pids(pid)))',
            (holder,),
        ), 'worker ожидает снятия блокировки заказа', timeout=5)
        assert user.order(order.id).json()['status'] == 'paid'
    payments.wait_committed(delayed)
    assert db.scalar('SELECT COUNT(*) FROM payment_events WHERE order_id=%s', (order.id,)) == 1
