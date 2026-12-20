import json
import time
from contextlib import closing

import allure
from kafka import KafkaConsumer, KafkaProducer, TopicPartition
from kafka.admin import KafkaAdminClient

from clients.wait import until


class PaymentTopic:
    """Чтение и публикация событий оплаты в Kafka.

    Читаем без group_id: тестовый consumer не коммитит offset и не мешает
    worker (его группа qa-payments-v1). Перед действием встаём в конец топика,
    чтобы увидеть только новые сообщения.
    """

    def __init__(self, bootstrap: str, topic: str):
        self.topic = topic
        self.consumer = KafkaConsumer(
            bootstrap_servers=bootstrap, group_id=None, enable_auto_commit=False,
            value_deserializer=lambda value: json.loads(value.decode()),
            key_deserializer=lambda key: key.decode() if key else None,
        )
        try:
            until(lambda: self.consumer.partitions_for_topic(topic), f'метаданные топика {topic}')
            ids = self.consumer.partitions_for_topic(topic)
            self.partitions = [TopicPartition(topic, i) for i in sorted(ids)]
            self.consumer.assign(self.partitions)
        except Exception:
            self.consumer.close()
            raise
        self.bootstrap = bootstrap

    def close(self) -> None:
        self.consumer.close()

    def move_to_end(self) -> None:
        for partition, offset in self.consumer.end_offsets(self.partitions).items():
            self.consumer.seek(partition, offset)

    def wait_committed(self, record, group: str = 'qa-payments-v1'):
        partition = TopicPartition(self.topic, record.partition)
        with closing(KafkaAdminClient(bootstrap_servers=self.bootstrap, request_timeout_ms=10000)) as admin:
            def processed():
                offsets = admin.list_consumer_group_offsets(group, partitions=[partition])
                return partition in offsets and offsets[partition].offset > record.offset

            until(processed, f'{group} обработала {partition} offset {record.offset}')

    def wait_for(self, order_id: int, timeout: float = 20):
        with allure.step(f'Kafka: дождаться события оплаты заказа {order_id}'):
            deadline = time.monotonic() + timeout
            while time.monotonic() < deadline:
                for records in self.consumer.poll(timeout_ms=500).values():
                    for record in records:
                        if record.value.get('order_id') == order_id:
                            allure.attach(json.dumps({'partition': record.partition, 'offset': record.offset}),
                                          name='kafka record', attachment_type=allure.attachment_type.JSON)
                            return record
            raise AssertionError(f'За {timeout} с событие оплаты заказа {order_id} не появилось в {self.topic}')

    def publish(self, payload: dict, key: str, partition: int | None = None):
        """Повторно публикует событие. Только корректные события: см. урок 07 про poison message."""
        producer = KafkaProducer(bootstrap_servers=self.bootstrap, acks='all',
                                 value_serializer=lambda value: json.dumps(value).encode())
        try:
            with allure.step(f'Kafka: опубликовать событие {payload.get("event_id")}'):
                return producer.send(self.topic, partition=partition, key=key.encode(), value=payload).get(timeout=10)
        finally:
            producer.close()
