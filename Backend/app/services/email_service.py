import random
from datetime import datetime
from typing import Optional

def send_reset_email(to_email: str, code: str):
    """
    Mock service to send a password reset email.
    In a real app, this would use SMTP or an API like SendGrid/Mailgun.
    """
    print("\n" + "="*50)
    print("📧  NUTRISENSE AI - EMAIL SERVICE  📧")
    print("="*50)
    print(f"TO:      {to_email}")
    print(f"DATE:    {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("-"*50)
    print("SUBJECT: Your NutriSense Password Reset Code")
    print("\nHello,")
    print("\nWe received a request to reset your NutriSense AI password.")
    print(f"Your 6-digit verification code is:")
    print(f"\n      > > >  {code}  < < <")
    print("\nThis code will expire in 10 minutes.")
    print("\nIf you did not request this, please ignore this email.")
    print("="*50 + "\n")

def generate_reset_code() -> str:
    """Generates a random 6-digit numeric string."""
    return "".join([str(random.randint(0, 9)) for _ in range(6)])
