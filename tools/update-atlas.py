"""Publish only unordered coverage, never statistics or API responses."""
import json
import os
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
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
    stamp = '%Y-%m-%dT%H:00:00Z'
    params = dict(start=(end - timedelta(days=29)).strftime(stamp), end=end.strftime(stamp),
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
    # Do not send authenticator enrollment codes to the reporting endpoint.
    if re.fullmatch(r'[A-Z2-7]{32}', token, flags=re.I):
        raise SystemExit('Use a Read statistics token from /user/api, never an MFA setup key.')
    if not token or not token.isascii() or any(ch.isspace() for ch in token):
        raise SystemExit('Expected the raw GoatCounter API token only.')
    opener = build_opener(NoRedirects())

    def fetch(query):
        url = f'https://{site}.goatcounter.com/api/v0/stats/locations?{query}'
        req = Request(url, headers={'Authorization': 'Bearer ' + token,
                                    'User-Agent': 'XiHe-ReaderAtlas/1.0 (+https://xh-xihe.github.io/)',
                                    'Accept': 'application/json', 'Content-Type': 'application/json'})
        with opener.open(req, timeout=20) as response:
            return json.load(response)

    codes = None
    for attempt in range(3):
        try:
            codes = coverage(fetch, datetime.now(timezone.utc))
            break
        except HTTPError as exc:
            # Never log a response body, URL, token or any visitor data.
            reason = {
                400: 'Invalid location filter or date range',
                401: 'Check the configured site and API token',
                403: 'Check read statistics permission',
                404: 'Check the configured site and API path',
                429: 'Rate limit reached',
            }.get(exc.code, 'Location service unavailable')
            message = f'HTTP {exc.code}. {reason}.'
            if exc.code < 500 and exc.code != 429:
                break
        except OSError:
            message = 'Network error contacting GoatCounter.'
        except (ValueError, KeyError, TypeError):
            message = 'Unexpected location response format.'
            break
        if attempt < 2:
            time.sleep(3)
    if codes is None:
        print(f'::error::Atlas unchanged. {message}')
        raise SystemExit(1)
    path.write_text(json.dumps(dict(site=site, regions=codes), separators=(',', ':')) + '\n')


if __name__ == '__main__':
    refresh()
