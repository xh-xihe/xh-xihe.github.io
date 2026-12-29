"""Publish only unordered coverage, never statistics or API responses."""
import json
import os
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

ATLAS = Path(__file__).resolve().parents[1] / 'assets' / 'atlas'
CODES = set(json.loads((ATLAS / 'centers.json').read_text()))
THRESHOLD = 3


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def coverage(fetch, now):
    # Location stats are grouped by calendar day, inclusive of both endpoints.
    end = now.replace(minute=0, second=0, microsecond=0)
    params = dict(start=(end - timedelta(days=29)).isoformat(), end=end.isoformat(),
                  limit=100, offset=0, path_by_name='true', include_paths='/')
    result = set()
    for _ in range(5):
        page = fetch(urlencode(params))
        rows = page['stats']
        if rows is None:
            rows = []
        if not isinstance(rows, list) or type(page['more']) is not bool:
            raise ValueError('Invalid stats response')
        for row in rows:
            code, count = row['id'], row['count']
            if type(count) is not int:
                raise ValueError('Invalid count')
            if code in CODES and count >= THRESHOLD:
                result.add(code)
        if not page['more']:
            return sorted(result)
        if not rows:
            break
        params['offset'] += len(rows)
    raise ValueError('Incomplete stats response')


def refresh():
    path = ATLAS / 'regions.json'
    site = os.environ.get('GOATCOUNTER_SITE') or json.loads(path.read_text())['site']
    if not site or not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,61}', site):
        raise ValueError('Missing site')
    token = os.environ['GOATCOUNTER_READ_TOKEN'].strip()
    if not token:
        raise ValueError('Missing token')
    opener = build_opener(NoRedirects())

    def fetch(query):
        url = f'https://{site}.goatcounter.com/api/v0/stats/locations?{query}'
        req = Request(url, headers={'Authorization': 'Bearer ' + token,
                                    'Content-Type': 'application/json'})
        with opener.open(req, timeout=20) as response:
            return json.load(response)

    for attempt in range(3):
        try:
            codes = coverage(fetch, datetime.now(timezone.utc))
            break
        except (OSError, ValueError, KeyError, TypeError):
            if attempt == 2:
                raise SystemExit('Atlas unchanged. Check the read-only token and location service.') from None
            time.sleep(3)
    path.write_text(json.dumps(dict(site=site, regions=codes), separators=(',', ':')) + '\n')


if __name__ == '__main__':
    refresh()
