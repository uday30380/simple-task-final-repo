# Email Automation Setup Guide

To enable automatic emails for Task Creation, Completion, and Deadlines, you need to configure your **EmailJS** account. The code logic is already implemented, but it needs your unique keys to work.

## 1. Create an EmailJS Account
1.  Go to [EmailJS.com](https://www.emailjs.com/) and sign up for a free account.
2.  Once logged in, go to the **Email Services** tab and add a new service (e.g., Gmail).
3.  Copy the **Service ID** (e.g., `service_xxxxxx`).

## 2. Create an Email Template
1.  Go to the **Email Templates** tab and create a new template.
2.  Use the following variables in your template design:
    -   `{{to_name}}`: User's name
    -   `{{message}}`: The main notification text
    -   `{{task_status}}`: Status (e.g., 'Created', 'Completed On Time', 'Overdue')
    -   `{{task_deadline}}`: Due date of the task
3.  Save the template and copy the **Template ID** (e.g., `template_xxxxxx`).

## 3. Get Your Public Key
1.  Go to the **Account** page (click your avatar).
2.  Copy your **Public Key** (e.g., `user_xxxxxx` or a long string).

## 4. Update the Code
Open the file `c:/Users/Vempa/Downloads/simpletasks final/utils/emailService.ts` and replace the placeholders:

```typescript
// c:/Users/Vempa/Downloads/simpletasks final/utils/emailService.ts

const SERVICE_ID = 'YOUR_SERVICE_ID';   // Paste Service ID here
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // Paste Template ID here
const PUBLIC_KEY = 'YOUR_PUBLIC_KEY';   // Paste Public Key here
```

## How It Works
-   **Task Created**: Automatically triggers when you add a task.
-   **Task Completed**: Automatically triggers when you check a task as done.
-   **Deadline**: The app checks every minute for overdue tasks. If one is found, it sends an email automatically.
