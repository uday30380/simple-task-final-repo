# EmailJS Template Content - Enhanced Version

Here is a more professional and complete version of the email template. It includes a branded header, a clear status card, and helpful footer links.

**Copy and paste the code below into your EmailJS Template Content:**

```html
<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
    
    <!-- Header -->
    <div style="background-color: #6366f1; padding: 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">Simple Tasks</h1>
        <p style="color: #e0e7ff; margin: 5px 0 0; font-size: 14px;">Productivity & Task Management</p>
    </div>

    <!-- Body -->
    <div style="padding: 30px; color: #374151;">
        <p style="font-size: 16px; margin-top: 0;">Hello <strong>{{to_name}}</strong>,</p>
        
        <p style="font-size: 16px; line-height: 1.6;">Use this notification to stay updated on your task progress and deadlines. Here is the latest update regarding your activity:</p>

        <!-- Main Dynamic Message -->
        <div style="background-color: #eff6ff; border-left: 4px solid #6366f1; padding: 20px; margin: 25px 0; border-radius: 4px;">
            <p style="font-size: 18px; font-weight: 600; color: #1f2937; margin: 0;">{{message}}</p>
        </div>

        <!-- Task Details Card -->
        <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Current Status:</td>
                    <td style="padding: 8px 0; font-weight: 600; color: #059669; text-align: right;">{{task_status}}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">Due Date:</td>
                    <td style="padding: 8px 0; border-top: 1px solid #e5e7eb; font-weight: 600; color: #374151; text-align: right;">{{task_deadline}}</td>
                </tr>
            </table>
        </div>

        <p style="font-size: 15px; line-height: 1.6; color: #4b5563;">
            Remember, consistent action is the key to achieving your goals. Keep up the momentum!
        </p>

        <!-- Call to Action Button -->
        <div style="text-align: center; margin: 35px 0;">
            <a href="https://vuk-tm-8294.web.app/" style="background-color: #6366f1; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; transition: background-color 0.2s;">
                View Task Dashboard
            </a>
        </div>
    </div>

    <!-- Footer -->
    <div style="background-color: #f3f4f6; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
        <p style="font-size: 12px; color: #6b7280; margin: 0 0 10px;">
            You created this account on Simple Tasks. If you have any questions, feel free to reply to this email.
        </p>
        <p style="font-size: 12px; color: #9ca3af; margin: 0;">
            &copy; 2026 Simple Tasks (Uday Kiran Vempati). All rights reserved.
        </p>
    </div>
</div>
```
