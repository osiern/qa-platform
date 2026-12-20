import time


def until(predicate, description: str, timeout: float = 20):
    deadline = time.monotonic() + timeout
    while not predicate():
        if time.monotonic() >= deadline:
            raise AssertionError(f'За {timeout} с не выполнено условие: {description}')
        time.sleep(0.1)


def wait_status(user, order_id: int, status: str):
    def reached():
        response = user.order(order_id)
        assert response.status_code == 200
        return response.json()['status'] == status

    until(reached, f'статус заказа {order_id} равен {status}')
