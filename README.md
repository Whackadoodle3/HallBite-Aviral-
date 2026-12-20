# HallBite
This is the link for the website : "https://hallbite-aviral.netlify.app"
A client-side hostel mess portal (built with SNVH mess dishes) that lets students check the menu, rate dishes, vote in polls, and share feedback—along with an admin dashboard for managing items, polls, and feedback.

Everything runs in the browser using HTML, CSS, JavaScript, and `localStorage`, so no backend setup is required.

## Features

### Student Portal (`index.html`)
- **Home:** Today's specials, top-rated dish highlight, and active poll preview
- **Mess Menu:** Search and filter dishes easily
- **Food-O-Meter:** Rate mess dishes and view ratings
- **Community:** Vote in polls and submit feedback

### Admin Dashboard (`admin.html`)
- **Stats Overview:** Quick summary of menu items, ratings, polls, and feedback
- **Menu Management:** Add, edit, and delete dishes (CRUD)
- **Feedback Tracking:** View and update feedback statuses
- **Polls:** Create new polls for students

## Project Structure

```text
hallbite-mess-portal/
├── index.html      # Student Portal page
├── script.js       # Student Portal logic (menu, ratings, polls, feedback)
├── data.js         # Initial mess menu and sample data
├── style.css       # Shared styles for both views
├── admin.html      # Admin Dashboard page
└── admin.js        # Admin Dashboard logic (stats, CRUD, status updates)
```

## Running Locally

1. Clone this repository:
   ```bash
   git clone [https://github.com/YOUR-USERNAME/hallbite-mess-portal.git](https://github.com/YOUR-USERNAME/hallbite-mess-portal.git)
   cd hallbite-mess-portal
   ```
2. Open `index.html` directly in your browser (or use the **Live Server** extension in VS Code).
3. Open `admin.html` in the browser to access the Admin Dashboard.

## Deployment

This project is deployed as a static site on **Netlify** directly from GitHub:
- **Build command:** *(none)*
- **Publish directory:** `.` (root)

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`

## Note on Data Storage

Since HallBite uses `localStorage`, any changes you make (new dishes, ratings, votes, feedback) are saved locally in your own browser and won't sync across different devices or users.
