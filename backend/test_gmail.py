import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def test_gmail_smtp():
    try:
        # Gmail SMTP configuration
        smtp_server = "smtp.gmail.com"
        port = 465  # For SSL
        sender_email = "thoeunsoklin1209@gmail.com"
        password = "spnplsdjkujvysa"  # Your app password

        # Create message
        msg = MIMEMultipart()
        msg['From'] = sender_email
        msg['To'] = "thoeunsoklin1209@gmail.com"
        msg['Subject'] = "Test Email from CluboraX"

        body = "This is a test email to verify Gmail SMTP is working."
        msg.attach(MIMEText(body, 'plain'))

        # Create SMTP session
        print("Connecting to Gmail SMTP...")
        server = smtplib.SMTP_SSL(smtp_server, port)
        
        print("Logging in with credentials...")
        server.login(sender_email, password)
        
        print("Sending email...")
        text = msg.as_string()
        server.sendmail(sender_email, "thoeunsoklin1209@gmail.com", text)
        
        print("Email sent successfully!")
        server.quit()
        
    except Exception as e:
        print(f"Error: {e}")
        return False
    
    return True

if __name__ == "__main__":
    test_gmail_smtp()
