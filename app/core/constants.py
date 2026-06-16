"""Application constants"""

# HTTP Status Messages
INVALID_CREDENTIALS = "Invalid email or password"
USER_NOT_FOUND = "User not found"
USER_ALREADY_EXISTS = "User with this email already exists"
URL_NOT_FOUND = "URL not found"
UNAUTHORIZED = "Not authenticated"
FORBIDDEN = "Insufficient permissions"
CAMPAIGN_NOT_FOUND = "Campaign not found"
INVALID_TOKEN = "Invalid or expired token"
ALIAS_ALREADY_EXISTS = "Custom alias already exists"
RATE_LIMIT_EXCEEDED = "Rate limit exceeded"
LINK_EXPIRED = "Link has expired"
LINK_PASSWORD_PROTECTED = "This link is password protected"

# Device Types
DEVICE_DESKTOP = "desktop"
DEVICE_MOBILE = "mobile"
DEVICE_TABLET = "tablet"

# Email Regex
EMAIL_REGEX = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
