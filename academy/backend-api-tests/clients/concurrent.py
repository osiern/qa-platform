from concurrent.futures import ThreadPoolExecutor
from threading import Barrier


def race(*actions):
    start = Barrier(len(actions), timeout=5)

    def run(action):
        start.wait()
        return action()

    with ThreadPoolExecutor(max_workers=len(actions)) as pool:
        return list(pool.map(run, actions))
