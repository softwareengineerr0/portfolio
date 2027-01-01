# Backend

A small API for the portfolio, built with Python and FastAPI. Right now it receives messages from the contact form.

## Run it

You need Python 3.10 or newer. On Mac:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Open http://localhost:8000/docs to see and try the API. On your computer, messages are printed in the terminal.

## Get messages by email

Copy `.env.example` to `.env` and fill in the email settings. Never commit `.env`.

## Test it

```bash
python -m pytest
```

## When it is online

- Set `ENVIRONMENT=production`, the email settings, and `ALLOWED_ORIGINS` to your website address.
- Behind a hosting service, start it with `--proxy-headers`, so the message limit counts each visitor separately. Check your host's guide for the right `--forwarded-allow-ips` value.

## Files

- `app/main.py` has the API addresses
- `app/schemas.py` checks the data
- `app/mailer.py` sends the email
- `app/rate_limit.py` stops too many messages
- `app/config.py` reads the settings
- `tests` has the tests
