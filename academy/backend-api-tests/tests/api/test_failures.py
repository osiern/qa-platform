import asyncio
from unittest.mock import Mock

import httpx
import pytest
from redis.exceptions import ConnectionError, TimeoutError

from shop import api as shop

pytestmark = pytest.mark.api


@pytest.mark.parametrize('error', [TimeoutError, ConnectionError])
def test_session_store_outage_denies_access(monkeypatch, error):
    lookup = Mock(side_effect=error('simulated outage'))
    monkeypatch.setattr(shop, 'session_user', lookup)

    async def get_profile():
        transport = httpx.ASGITransport(app=shop.app, raise_app_exceptions=False)
        async with httpx.AsyncClient(transport=transport, base_url='http://test') as client:
            return await client.get('/api/me', headers={'Authorization': 'Bearer test-session'})

    response = asyncio.run(get_profile())
    lookup.assert_called_once_with('test-session')
    assert response.status_code == 500
    assert response.text == 'Internal Server Error'


def test_http_report_excludes_credentials(api, monkeypatch):
    from clients import api as client

    attach = Mock()
    monkeypatch.setattr(client.allure, 'attach', attach)
    monkeypatch.setattr(api.http, 'request', Mock(return_value=httpx.Response(
        422, json={'detail': [{'input': 'test-sensitive-input'}], 'token': 'test-session'})))
    api.request('POST', '/login', body={'password': 'test-password'},
                headers={'authorization': 'Bearer test-session'})
    attach.assert_called_once()
    for value in ('test-sensitive-input', 'test-session', 'test-password'):
        assert value not in str(attach.call_args)
