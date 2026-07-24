import base64
import requests
from datetime import datetime
from django.conf import settings


def format_phone(phone):

    phone = phone.replace("+", "")

    if phone.startswith("0"):
        phone = "254" + phone[1:]

    if phone.startswith("7"):
        phone = "254" + phone

    return phone


def generate_access_token():

    consumer_key = settings.MPESA_CONSUMER_KEY
    consumer_secret = settings.MPESA_CONSUMER_SECRET

    auth_url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"

    response = requests.get(auth_url, auth=(consumer_key, consumer_secret))

    data = response.json()

    return data.get("access_token")


def stk_push(phone, amount, account_reference="RentPay"):

    phone = format_phone(phone)

    token = generate_access_token()

    url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest"

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")

    password = base64.b64encode(
        (settings.MPESA_SHORTCODE + settings.MPESA_PASSKEY + timestamp).encode()
    ).decode("utf-8")

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": amount,
        "PartyA": phone,
        "PartyB": settings.MPESA_SHORTCODE,
        "PhoneNumber": phone,
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": account_reference,
        "TransactionDesc": "Rent Payment"
    }

    response = requests.post(url, json=payload, headers=headers)

    print("MPESA STATUS:", response.status_code)
    print("MPESA RESPONSE:", response.text)

    if response.status_code != 200:
        return {"error": response.text}

    return response.json()